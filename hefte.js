/* =====================================================================
   LernWerk – hefte.js
   Handschriftliche Hefte: jede Seite ist wie ein Blatt Papier, auf dem man
   mit Stift, Marker, Radierer, Text, Emojis und Fotos arbeitet.

   Aufbau:
   1. Reine Funktionen (ohne Browser, werden in tests/hefte.test.js geprüft)
   2. Speicher: IndexedDB (Platz für viele Seiten und Fotos)
   3. Zeichnen einer Seite auf ein <canvas>

   Datenformat eines Elements auf einer Seite (Koordinaten: Seite = 1000 × 1414,
   also DIN-A4-Verhältnis; pg = Seitennummer ab 0):
     { t: 'stroke', pg, color, w, hl (Marker?), pts: [[x, y, druck], …] }
     { t: 'text',   pg, x, y, text, color, size, w, h }
     { t: 'emoji',  pg, x, y, ch, size }
     { t: 'img',    pg, x, y, w, h, blob }   (blob = Schlüssel des Fotos in IndexedDB)
   ===================================================================== */
const PAGE_W = 1000;
const PAGE_H = 1414;

/* ---------- 1. Reine Funktionen ---------- */

// Rechteck um ein Element (für Auswahl und Radierer)
function itemBox(it) {
  if (it.t === 'stroke') {
    const xs = it.pts.map(p => p[0]);
    const ys = it.pts.map(p => p[1]);
    const pad = it.w / 2;
    const x = Math.min(...xs) - pad;
    const y = Math.min(...ys) - pad;
    return { x, y, w: Math.max(...xs) + pad - x, h: Math.max(...ys) + pad - y };
  }
  if (it.t === 'text') {
    // w/h werden beim Schreiben im Browser gemessen; sonst grob schätzen
    const lines = it.text.split('\n');
    return { x: it.x, y: it.y,
      w: it.w || Math.max(...lines.map(l => l.length)) * it.size * 0.55,
      h: it.h || lines.length * it.size * 1.25 };
  }
  if (it.t === 'emoji') return { x: it.x, y: it.y, w: it.size * 1.2, h: it.size * 1.2 };
  return { x: it.x, y: it.y, w: it.w, h: it.h }; // Foto
}

// Abstand eines Punktes zu einer Strecke a–b
function distToSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const len = dx * dx + dy * dy;
  const k = len ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len)) : 0;
  return Math.hypot(px - (ax + k * dx), py - (ay + k * dy));
}

// Liegt der Punkt (mit Toleranz r) auf dem Element?
function hitItem(it, x, y, r = 0) {
  if (it.t === 'stroke') {
    const pts = it.pts;
    if (pts.length === 1) return Math.hypot(x - pts[0][0], y - pts[0][1]) <= r + it.w / 2;
    for (let i = 1; i < pts.length; i++) {
      if (distToSegment(x, y, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]) <= r + it.w / 2) return true;
    }
    return false;
  }
  const b = itemBox(it);
  return x >= b.x - r && x <= b.x + b.w + r && y >= b.y - r && y <= b.y + b.h + r;
}

// Oberstes Element an einer Stelle (zuletzt gezeichnet = oben) → Index oder -1
function topItemAt(items, pg, x, y, r = 8) {
  for (let i = items.length - 1; i >= 0; i--) {
    if (items[i].pg === pg && hitItem(items[i], x, y, r)) return i;
  }
  return -1;
}

// Radierer: entfernt Striche, Texte und Emojis an der Stelle.
// Fotos bleiben (die löscht man über „Auswählen“, damit sie nicht aus Versehen verschwinden).
function eraseAt(items, pg, x, y, r) {
  return items.filter(it => it.pg !== pg || it.t === 'img' || !hitItem(it, x, y, r));
}

// Element verschieben (gibt ein neues Element zurück)
function moveItem(it, dx, dy) {
  if (it.t === 'stroke') return { ...it, pts: it.pts.map(([x, y, p]) => [x + dx, y + dy, p]) };
  return { ...it, x: it.x + dx, y: it.y + dy };
}

// Element vergrößern/verkleinern (f = Faktor), Mitte bleibt an ihrem Platz
function scaleItem(it, f) {
  const b = itemBox(it);
  const cx = b.x + b.w / 2;
  const cy = b.y + b.h / 2;
  if (it.t === 'stroke') {
    return { ...it, w: it.w * f, pts: it.pts.map(([x, y, p]) => [cx + (x - cx) * f, cy + (y - cy) * f, p]) };
  }
  const nx = cx - (b.w * f) / 2;
  const ny = cy - (b.h * f) / 2;
  if (it.t === 'text') return { ...it, x: nx, y: ny, size: it.size * f, w: b.w * f, h: b.h * f };
  if (it.t === 'emoji') return { ...it, x: nx, y: ny, size: it.size * f };
  return { ...it, x: nx, y: ny, w: it.w * f, h: it.h * f };
}

// Letzte Seite entfernen: alle Elemente dieser Seite fallen weg
function dropPage(items, pg) { return items.filter(it => it.pg !== pg); }

// Welche Fotos werden noch benutzt? (Rest kann aus dem Speicher gelöscht werden)
function usedBlobs(items) { return new Set(items.filter(it => it.t === 'img').map(it => it.blob)); }

// Nur in Node (Tests) exportieren
if (typeof module !== 'undefined') {
  module.exports = { PAGE_W, PAGE_H, itemBox, distToSegment, hitItem, topItemAt, eraseAt, moveItem, scaleItem, dropPage, usedBlobs };
}

/* ---------- 2. Speicher: IndexedDB ----------
   localStorage fasst nur ca. 5 MB – zu wenig für Fotos und viele Seiten.
   IndexedDB liegt ebenfalls nur im Browser auf diesem Gerät, fasst aber viel mehr.
   Zwei Bereiche ("Stores"):  ink   = Inhalt eines Konspekts { items }
                              blobs = Fotos (als Blob), Schlüssel "konspektId:fotoId" */
const inkDB = {
  conn: null,
  open() {
    if (!this.conn) {
      this.conn = new Promise((resolve, reject) => {
        if (typeof indexedDB === 'undefined') { reject(new Error('no IndexedDB')); return; }
        const req = indexedDB.open('lernwerk', 1);
        req.onupgradeneeded = () => {
          req.result.createObjectStore('ink');
          req.result.createObjectStore('blobs');
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
    }
    return this.conn;
  },
  // Eine Anfrage ausführen und auf das Ergebnis warten
  async run(store, mode, fn) {
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(store, mode);
      const req = fn(tx.objectStore(store));
      tx.oncomplete = () => resolve(req && req.result);
      tx.onerror = () => reject(tx.error);
    });
  },
  get(store, key) { return this.run(store, 'readonly', s => s.get(key)); },
  put(store, key, value) { return this.run(store, 'readwrite', s => s.put(value, key)); },
  del(store, key) { return this.run(store, 'readwrite', s => s.delete(key)); },
  keys(store) { return this.run(store, 'readonly', s => s.getAllKeys()); },
  // Alle Fotos eines Konspekts löschen (Schlüssel beginnen mit "id:")
  async delBlobsOf(docId, keep = new Set()) {
    const keys = await this.keys('blobs');
    for (const k of keys) if (k.startsWith(docId + ':') && !keep.has(k)) await this.del('blobs', k);
  }
};

/* ---------- 3. Zeichnen ---------- */

// Geladene Fotos (Blob-Schlüssel → <img>), damit sie nicht jedes Mal neu geladen werden
const inkImages = new Map();

// Hintergrund wie im Schulheft
function drawPaper(ctx, paper) {
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, PAGE_W, PAGE_H);
  ctx.lineWidth = 1.2;
  if (paper === 'grid') { // kariert
    ctx.strokeStyle = '#D5E0EC';
    ctx.beginPath();
    for (let x = 40; x < PAGE_W; x += 40) { ctx.moveTo(x, 0); ctx.lineTo(x, PAGE_H); }
    for (let y = 40; y < PAGE_H; y += 40) { ctx.moveTo(0, y); ctx.lineTo(PAGE_W, y); }
    ctx.stroke();
  } else if (paper === 'lines') { // liniert mit rotem Rand
    ctx.strokeStyle = '#C7D4E3';
    ctx.beginPath();
    for (let y = 120; y < PAGE_H - 40; y += 52) { ctx.moveTo(0, y); ctx.lineTo(PAGE_W, y); }
    ctx.stroke();
    ctx.strokeStyle = '#F2AEB7';
    ctx.beginPath(); ctx.moveTo(90, 0); ctx.lineTo(90, PAGE_H); ctx.stroke();
  }
}

// Ein Strich: Stift mit wechselnder Dicke (Druck), Marker durchsichtig und gleichmäßig
function drawStroke(ctx, it) {
  const pts = it.pts;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = it.color;
  if (it.hl) {
    ctx.globalAlpha = 0.38;
    ctx.globalCompositeOperation = 'multiply'; // Text darunter bleibt lesbar
    ctx.lineWidth = it.w;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    if (pts.length === 1) ctx.lineTo(pts[0][0] + 0.1, pts[0][1]);
    // geglättet: Kurven durch die Mittelpunkte
    for (let i = 1; i < pts.length - 1; i++) {
      const mx = (pts[i][0] + pts[i + 1][0]) / 2;
      const my = (pts[i][1] + pts[i + 1][1]) / 2;
      ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
    }
    if (pts.length > 1) ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
    ctx.stroke();
  } else {
    if (pts.length === 1) { // nur ein Punkt
      ctx.fillStyle = it.color;
      ctx.beginPath(); ctx.arc(pts[0][0], pts[0][1], it.w * (0.4 + pts[0][2]) / 2, 0, Math.PI * 2); ctx.fill();
    }
    for (let i = 1; i < pts.length; i++) {
      ctx.lineWidth = it.w * (0.4 + (pts[i - 1][2] + pts[i][2]) / 2); // mehr Druck = dicker
      ctx.beginPath();
      ctx.moveTo(pts[i - 1][0], pts[i - 1][1]);
      ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.stroke();
    }
  }
  ctx.restore();
}

const EMOJI_FONT = '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
const TEXT_FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif';

function drawItem(ctx, it, onImageLoad) {
  if (it.t === 'stroke') { drawStroke(ctx, it); return; }
  ctx.save();
  ctx.textBaseline = 'top';
  if (it.t === 'text') {
    ctx.fillStyle = it.color;
    ctx.font = `500 ${it.size}px ${TEXT_FONT}`;
    it.text.split('\n').forEach((line, i) => ctx.fillText(line, it.x, it.y + i * it.size * 1.25));
  } else if (it.t === 'emoji') {
    ctx.font = `${it.size}px ${EMOJI_FONT}`;
    ctx.fillText(it.ch, it.x, it.y + it.size * 0.1);
  } else if (it.t === 'img') {
    const img = inkImages.get(it.blob);
    if (img && img.complete && img.naturalWidth) ctx.drawImage(img, it.x, it.y, it.w, it.h);
    else { // noch nicht geladen → grauer Platzhalter, später neu zeichnen
      ctx.fillStyle = '#EEECE9';
      ctx.fillRect(it.x, it.y, it.w, it.h);
      if (!img) loadInkImage(it.blob, onImageLoad);
    }
  }
  ctx.restore();
}

// Foto aus IndexedDB holen und als <img> bereitstellen
function loadInkImage(key, done) {
  const img = new Image();
  inkImages.set(key, img);
  img.onload = () => done && done();
  inkDB.get('blobs', key).then(blob => { if (blob) img.src = URL.createObjectURL(blob); });
}

// Breite und Höhe eines Textes messen (für Auswahlrahmen)
const measureCtx = typeof document !== 'undefined' ? document.createElement('canvas').getContext('2d') : null;
function measureText(text, size) {
  measureCtx.font = `500 ${size}px ${TEXT_FONT}`;
  const lines = text.split('\n');
  return { w: Math.max(...lines.map(l => measureCtx.measureText(l).width), 10), h: lines.length * size * 1.25 };
}

// Ganze Seite zeichnen: Papier, Elemente dieser Seite, ggf. Auswahlrahmen
function drawPage(canvas, items, pg, paper, selected, onImageLoad) {
  const ctx = canvas.getContext('2d');
  const s = canvas.width / PAGE_W;
  ctx.setTransform(s, 0, 0, s, 0, 0);
  drawPaper(ctx, paper);
  items.forEach(it => { if (it.pg === pg) drawItem(ctx, it, onImageLoad); });
  if (selected && selected.pg === pg) {
    const b = itemBox(selected);
    ctx.save();
    ctx.strokeStyle = '#E2001A';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([10, 7]);
    ctx.strokeRect(b.x - 8, b.y - 8, b.w + 16, b.h + 16);
    ctx.restore();
  }
}
