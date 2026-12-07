/* =====================================================================
   LernWerk – qr.js
   QR-Code-Erzeuger ohne fremde Bibliothek (nach dem QR-Standard ISO/IEC 18004).
   Wird für „Gerät wechseln“ gebraucht: Die Daten stecken in einem Link,
   den die normale Kamera-App des anderen Geräts einscannt.

   Ablauf:  Text → Bytes → Datenbits → Fehlerkorrektur (Reed-Solomon)
            → Muster in ein Raster setzen → beste Maske wählen → fertig.
   Ergebnis: qrMatrix(text) liefert ein Raster aus true (schwarz) / false (weiß).
   ===================================================================== */

// Fehlerkorrektur-Stufen: L = 7 %, M = 15 % der Daten dürfen beschädigt sein.
// Am Bildschirm reicht L (dann passen mehr Daten in einen Code).
const QR_ECL = {
  L: { bits: 1, // Wert für die Formatinformation
    ecc: [0, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
    blocks: [0, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25] },
  M: { bits: 0,
    ecc: [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28],
    blocks: [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49] }
};

// Wie viele Module (Kästchen) einer Version sind für Daten frei?
function qrRawModules(ver) {
  let n = (16 * ver + 128) * ver + 64;
  if (ver >= 2) {
    const align = Math.floor(ver / 7) + 2;
    n -= (25 * align - 10) * align - 55;
    if (ver >= 7) n -= 36;
  }
  return n;
}
// Anzahl Daten-Bytes (ohne Fehlerkorrektur)
function qrDataBytes(ver, ecl) {
  return Math.floor(qrRawModules(ver) / 8) - QR_ECL[ecl].ecc[ver] * QR_ECL[ecl].blocks[ver];
}
// Kleinste Version (1–40), in die die Bytes passen; -1 = zu lang
function qrVersionFor(byteLen, ecl) {
  for (let v = 1; v <= 40; v++) {
    const bits = 4 + (v < 10 ? 8 : 16) + byteLen * 8; // Modus + Länge + Daten
    if (bits <= qrDataBytes(v, ecl) * 8) return v;
  }
  return -1;
}

/* ----- Rechnen im Galois-Feld GF(256) für Reed-Solomon ----- */
function gfMul(x, y) {
  let z = 0;
  for (let i = 7; i >= 0; i--) {
    z = (z << 1) ^ ((z >>> 7) * 0x11D);
    z ^= ((y >>> i) & 1) * x;
  }
  return z;
}
function rsDivisor(degree) {
  const result = new Array(degree).fill(0);
  result[degree - 1] = 1;
  let root = 1;
  for (let i = 0; i < degree; i++) {
    for (let j = 0; j < degree; j++) {
      result[j] = gfMul(result[j], root);
      if (j + 1 < degree) result[j] ^= result[j + 1];
    }
    root = gfMul(root, 0x02);
  }
  return result;
}
function rsRemainder(data, divisor) {
  const result = new Array(divisor.length).fill(0);
  for (const b of data) {
    const factor = b ^ result.shift();
    result.push(0);
    divisor.forEach((coef, i) => { result[i] ^= gfMul(coef, factor); });
  }
  return result;
}

// Daten in Blöcke teilen, Fehlerkorrektur anhängen, Blöcke verschränken
function qrCodewords(data, ver, ecl) {
  const numBlocks = QR_ECL[ecl].blocks[ver];
  const eccLen = QR_ECL[ecl].ecc[ver];
  const raw = Math.floor(qrRawModules(ver) / 8);
  const numShort = numBlocks - (raw % numBlocks);
  const shortLen = Math.floor(raw / numBlocks);
  const divisor = rsDivisor(eccLen);
  const blocks = [];
  for (let i = 0, k = 0; i < numBlocks; i++) {
    const dat = data.slice(k, k + shortLen - eccLen + (i < numShort ? 0 : 1));
    k += dat.length;
    const ecc = rsRemainder(dat, divisor);
    if (i < numShort) dat.push(0); // Platzhalter, damit alle Blöcke gleich lang sind
    blocks.push(dat.concat(ecc));
  }
  const result = [];
  for (let i = 0; i < blocks[0].length; i++) {
    blocks.forEach((block, j) => { if (i !== shortLen - eccLen || j >= numShort) result.push(block[i]); });
  }
  return result;
}

// Positionen der kleinen Ausrichtungs-Quadrate
function qrAlignPositions(ver) {
  if (ver === 1) return [];
  const num = Math.floor(ver / 7) + 2;
  const step = Math.floor((ver * 8 + num * 3 + 5) / (num * 4 - 4)) * 2;
  const result = [6];
  for (let pos = ver * 4 + 10; result.length < num; pos -= step) result.splice(1, 0, pos);
  return result;
}

// Ist das Modul (x, y) bei dieser Maske umzudrehen?
function qrMaskBit(mask, x, y) {
  switch (mask) {
    case 0: return (x + y) % 2 === 0;
    case 1: return y % 2 === 0;
    case 2: return x % 3 === 0;
    case 3: return (x + y) % 3 === 0;
    case 4: return (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0;
    case 5: return (x * y) % 2 + (x * y) % 3 === 0;
    case 6: return ((x * y) % 2 + (x * y) % 3) % 2 === 0;
    default: return ((x + y) % 2 + (x * y) % 3) % 2 === 0;
  }
}

// Strafpunkte: je weniger, desto leichter liest die Kamera den Code
function qrPenalty(m) {
  const size = m.length;
  let score = 0;
  const lines = [];
  for (let y = 0; y < size; y++) lines.push(m[y].map(Number).join(''));
  for (let x = 0; x < size; x++) lines.push(m.map(row => Number(row[x])).join(''));
  for (const line of lines) {
    // Regel 1: 5 oder mehr gleiche nebeneinander
    for (const run of line.match(/0{5,}|1{5,}/g) || []) score += 3 + run.length - 5;
    // Regel 3: Muster, die wie ein Ortungsquadrat aussehen
    score += 40 * ((line.match(/(?=00001011101)/g) || []).length + (line.match(/(?=10111010000)/g) || []).length);
  }
  // Regel 2: 2×2-Blöcke gleicher Farbe
  for (let y = 0; y < size - 1; y++) {
    for (let x = 0; x < size - 1; x++) {
      const c = m[y][x];
      if (c === m[y][x + 1] && c === m[y + 1][x] && c === m[y + 1][x + 1]) score += 3;
    }
  }
  // Regel 4: ungefähr halb schwarz, halb weiß
  const dark = m.reduce((s, row) => s + row.filter(Boolean).length, 0);
  const total = size * size;
  score += (Math.ceil(Math.abs(dark * 20 - total * 10) / total) - 1) * 10;
  return score;
}

/* ----- Hauptfunktion ----- */
function qrMatrix(text, ecl = 'L') {
  const bytes = Array.from(new TextEncoder().encode(text));
  const ver = qrVersionFor(bytes.length, ecl);
  if (ver < 0) throw new Error('Text zu lang für einen QR-Code');
  const size = ver * 4 + 17;

  // 1. Bitfolge: Modus "Bytes" (0100), Länge, Daten, Abschluss, Füllbytes
  const bits = [];
  const put = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
  put(4, 4);
  put(bytes.length, ver < 10 ? 8 : 16);
  bytes.forEach(b => put(b, 8));
  const capacity = qrDataBytes(ver, ecl) * 8;
  put(0, Math.min(4, capacity - bits.length));
  put(0, (8 - (bits.length % 8)) % 8);
  for (let pad = 0xEC; bits.length < capacity; pad ^= 0xEC ^ 0x11) put(pad, 8);
  const data = [];
  for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(''), 2));

  // 2. Raster mit festen Mustern (Ortung, Takt, Ausrichtung, Version)
  const m = Array.from({ length: size }, () => new Array(size).fill(false));
  const fixed = Array.from({ length: size }, () => new Array(size).fill(false));
  const set = (x, y, dark) => { m[y][x] = dark; fixed[y][x] = true; };
  for (let i = 0; i < size; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  for (const [cx, cy] of [[3, 3], [size - 4, 3], [3, size - 4]]) { // drei große Ortungsquadrate
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.max(Math.abs(dx), Math.abs(dy));
        const x = cx + dx;
        const y = cy + dy;
        if (x >= 0 && x < size && y >= 0 && y < size) set(x, y, d !== 2 && d !== 4);
      }
    }
  }
  const al = qrAlignPositions(ver);
  al.forEach((ay, i) => al.forEach((ax, j) => {
    const last = al.length - 1;
    if ((i === 0 && j === 0) || (i === 0 && j === last) || (i === last && j === 0)) return;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(ax + dx, ay + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
  }));
  const drawFormat = mask => {
    const val = (QR_ECL[ecl].bits << 3) | mask;
    let rem = val;
    for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
    const f = ((val << 10) | rem) ^ 0x5412;
    const bit = i => ((f >>> i) & 1) === 1;
    for (let i = 0; i <= 5; i++) set(8, i, bit(i));
    set(8, 7, bit(6)); set(8, 8, bit(7)); set(7, 8, bit(8));
    for (let i = 9; i < 15; i++) set(14 - i, 8, bit(i));
    for (let i = 0; i < 8; i++) set(size - 1 - i, 8, bit(i));
    for (let i = 8; i < 15; i++) set(8, size - 15 + i, bit(i));
    set(8, size - 8, true); // immer schwarz
  };
  drawFormat(0); // Platz reservieren
  if (ver >= 7) {
    let rem = ver;
    for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1F25);
    const v = (ver << 12) | rem;
    for (let i = 0; i < 18; i++) {
      const dark = ((v >>> i) & 1) === 1;
      const a = size - 11 + (i % 3);
      const b = Math.floor(i / 3);
      set(a, b, dark); set(b, a, dark);
    }
  }

  // 3. Daten im Zickzack von unten rechts eintragen
  const words = qrCodewords(data, ver, ecl);
  let n = 0;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5; // Taktlinie überspringen
    for (let vert = 0; vert < size; vert++) {
      for (let j = 0; j < 2; j++) {
        const x = right - j;
        const y = ((right + 1) & 2) === 0 ? size - 1 - vert : vert;
        if (!fixed[y][x] && n < words.length * 8) {
          m[y][x] = ((words[n >>> 3] >>> (7 - (n & 7))) & 1) === 1;
          n++;
        }
      }
    }
  }

  // 4. Alle 8 Masken ausprobieren, die mit den wenigsten Strafpunkten nehmen
  const applyMask = mask => {
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!fixed[y][x] && qrMaskBit(mask, x, y)) m[y][x] = !m[y][x];
  };
  let best = 0;
  let bestScore = Infinity;
  for (let mask = 0; mask < 8; mask++) {
    applyMask(mask);
    drawFormat(mask);
    const score = qrPenalty(m);
    if (score < bestScore) { best = mask; bestScore = score; }
    applyMask(mask); // wieder rückgängig (zweimal umdrehen = wie vorher)
  }
  applyMask(best);
  drawFormat(best);
  return m;
}

// Raster als SVG (scharf in jeder Größe). quiet = weißer Rand in Modulen (Standard: 4)
function qrSvg(matrix, quiet = 4) {
  const size = matrix.length + quiet * 2;
  let path = '';
  matrix.forEach((row, y) => row.forEach((dark, x) => { if (dark) path += `M${x + quiet} ${y + quiet}h1v1h-1z`; }));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges">
    <rect width="${size}" height="${size}" fill="#fff"/><path d="${path}" fill="#1C1B1A"/></svg>`;
}

// Passende Fehlerkorrektur bis zu einer Höchst-Version: M, wenn es passt, sonst L; passt nichts → null
function qrFitEcl(text, maxVer = 40) {
  const len = new TextEncoder().encode(text).length;
  for (const ecl of ['M', 'L']) { const v = qrVersionFor(len, ecl); if (v > 0 && v <= maxVer) return ecl; }
  return null;
}

if (typeof module !== 'undefined') {
  module.exports = { qrFitEcl, qrMatrix, qrSvg, qrVersionFor, qrDataBytes, gfMul, rsRemainder, rsDivisor };
}
