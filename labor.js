/* =====================================================================
   LernWerk – labor.js
   Rechnungen für das Labor (Seite /labor/): reine Funktionen ohne Browser.
   Läuft im Browser (normales <script>) und in Node (tests/labor.test.js).
   Vereinfachte Schulmodelle – das steht auch auf der Seite.
   ===================================================================== */

const LAB_G = { erde: 9.81, mond: 1.62, mars: 3.71, jupiter: 24.79 }; // Fallbeschleunigung in m/s²

/* ---------- Säure + Lauge ----------
   Starke Säure (z. B. Salzsäure) im Becherglas, starke Lauge (Natronlauge) aus der Bürette.
   va, vb in mL, ca, cb in mol/L. Ergebnis: pH (bei 25 °C, ideal verdünnt). */
function phMix(va, ca, vb, cb) {
  const nA = (va / 1000) * ca, nB = (vb / 1000) * cb, V = (va + vb) / 1000;
  if (V <= 0) return 7;
  const d = nA - nB;
  if (Math.abs(d) < 1e-12) return 7;
  const ph = d > 0 ? -Math.log10(d / V) : 14 + Math.log10(-d / V);
  return Math.min(14, Math.max(0, ph));
}
// Volumen der Lauge am Äquivalenzpunkt (pH 7) in mL
function phEquiv(va, ca, cb) { return cb > 0 ? va * ca / cb : 0; }
// Farbe des Universalindikators (ungefähr): rot – orange – gelb – grün – blau – violett
const IND = [[0, [214, 40, 40]], [3, [240, 100, 40]], [5, [245, 190, 40]], [6, [200, 210, 60]], [7, [80, 170, 80]],
  [8, [40, 150, 140]], [10, [50, 90, 190]], [12, [90, 60, 170]], [14, [110, 40, 140]]];
function indicatorColor(ph) {
  const p = Math.min(14, Math.max(0, ph));
  for (let i = 1; i < IND.length; i++) {
    const [p0, c0] = IND[i - 1], [p1, c1] = IND[i];
    if (p <= p1) {
      const f = (p - p0) / (p1 - p0);
      return '#' + c0.map((c, j) => Math.round(c + (c1[j] - c) * f).toString(16).padStart(2, '0')).join('');
    }
  }
  return '#6e288c';
}
function phWord(ph) { return ph < 6.5 ? 'sauer' : ph > 7.5 ? 'basisch' : 'neutral'; }

/* ---------- Schräger Wurf (ohne Luftwiderstand) ----------
   v in m/s, winkel in Grad, h0 Abwurfhöhe in m, g in m/s². */
function wurf(v, winkel, h0, g) {
  const a = winkel * Math.PI / 180, vx = v * Math.cos(a), vy = v * Math.sin(a);
  const t = (vy + Math.sqrt(vy * vy + 2 * g * h0)) / g;     // Flugzeit bis zum Boden
  const weite = vx * t, hoehe = h0 + vy * vy / (2 * g);
  const pts = [];
  for (let i = 0; i <= 40; i++) { const s = t * i / 40; pts.push([vx * s, Math.max(0, h0 + vy * s - g * s * s / 2)]); }
  return { t, weite, hoehe, pts };
}

/* ---------- Fadenpendel (kleine Ausschläge) ----------
   T = 2π · √(L / g). Die Masse kommt nicht vor! */
function pendel(L, g) {
  const T = 2 * Math.PI * Math.sqrt(L / g);
  return { T, f: 1 / T };
}

/* ---------- Mendel: Kreuzung mit einem Merkmal ----------
   Eltern als Text 'AA', 'Aa' oder 'aa'. Ergebnis: die 4 Felder des Kreuzungsquadrats,
   Anzahl je Genotyp und je Erscheinungsbild (dominant / rezessiv). */
function punnett(p1, p2) {
  const norm = g => g.split('').sort().join(''); // 'aA' → 'Aa' (Großbuchstabe zuerst)
  const felder = [];
  for (const x of p2) for (const y of p1) felder.push(norm(x + y));
  const geno = { AA: 0, Aa: 0, aa: 0 };
  felder.forEach(f => { geno[f]++; });
  return { felder, geno, dom: geno.AA + geno.Aa, rez: geno.aa };
}

if (typeof module !== 'undefined') {
  module.exports = { LAB_G, phMix, phEquiv, indicatorColor, phWord, wurf, pendel, punnett };
}
