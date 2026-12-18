/* =====================================================================
   LernWerk – seiten/seite.js
   Gemeinsamer Rahmen der eigenen Seiten: Formeln, Labor, Lerntipps und
   Material für Lehrkräfte. Kopfleiste, Navigation, Sprache (DE/EN/FR),
   Fußzeile, Klicks. Nichts wird ins Internet geschickt.

   Benutzung in einer Seite:
     seite({ id: 'formeln', T: { de: {...}, en: {...}, fr: {...} }, view() { return '…'; },
             A: { aktion(el) {…} }, C: { feld(el) {…} }, I: { suche(el) {…} } });
   data-a="…" → A (Klick), data-c="…" → C (change), data-i="…" → I (input, Fokus bleibt).
   ===================================================================== */

const SKEY = 'lernwerk-seiten'; // eigener Speicher: nur die Sprache
const SEITE_T = {
  de: {
    toApp: 'Zur App', lang: 'Sprache', skip: 'Zum Inhalt springen', navLabel: 'Bereiche',
    nKurse: 'Kurse', nFormeln: 'Formeln', nLabor: 'Labor', nTipps: 'Lerntipps', nLehrer: 'Für Lehrkräfte',
    privacy: 'Alles läuft auf diesem Gerät. Kein Konto, keine Werbung, kein Tracking.', impressum: 'Impressum', datenschutz: 'Datenschutzerklärung',
    print: 'Drucken / als PDF speichern'
  },
  en: {
    toApp: 'Open the app', lang: 'Language', skip: 'Skip to content', navLabel: 'Sections',
    nKurse: 'Courses', nFormeln: 'Formulas', nLabor: 'Lab', nTipps: 'Study tips', nLehrer: 'For teachers',
    privacy: 'Everything runs on this device. No account, no ads, no tracking.', impressum: 'Legal notice (German)', datenschutz: 'Privacy policy (German)',
    print: 'Print / save as PDF'
  },
  fr: {
    toApp: 'Ouvrir l’appli', lang: 'Langue', skip: 'Aller au contenu', navLabel: 'Rubriques',
    nKurse: 'Cours', nFormeln: 'Formules', nLabor: 'Labo', nTipps: 'Conseils', nLehrer: 'Enseignants',
    privacy: 'Tout fonctionne sur cet appareil. Pas de compte, pas de pub, pas de suivi.', impressum: 'Mentions légales (en allemand)', datenschutz: 'Confidentialité (en allemand)',
    print: 'Imprimer / enregistrer en PDF'
  }
};
const SEITE_ICONS = {
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>', left: '<path d="M15 6l-6 6 6 6"/>', check: '<path d="M5 12l5 5 9-10"/>',
  kurse: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5M22 9v6"/>',
  formel: '<path d="M4 6h7M7.5 2.5v7M14 5l5 5M19 5l-5 5M4 17h7M14 15h6M14 19h6"/>',
  labor: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4A2 2 0 0 0 19 18l-5-9V3"/><path d="M7.5 14h9"/>',
  tipp: '<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/>',
  lehrer: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M7 20h10M12 16v4M7 9h6M7 12h4"/>',
  printer: '<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>', lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  sheet: '<path d="M6 2h9l4 4v16H6z"/><path d="M14 2v5h5M9 12h7M9 16h5"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  qr: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h4v-3"/>',
  play: '<path d="M8 5v14l11-7z"/>', reset: '<path d="M4 12a8 8 0 1 0 2.3-5.7M4 4v5h5"/>', app: '<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/>'
};
const SEITEN = [ // Navigation: Ziel relativ zu einer Seite im Unterordner
  ['kurse', '../kurse/', 'kurse', 'nKurse'], ['formeln', '../formeln/', 'formel', 'nFormeln'], ['labor', '../labor/', 'labor', 'nLabor'],
  ['tipps', '../tipps/', 'tipp', 'nTipps'], ['lehrer', '../lehrer/', 'lehrer', 'nLehrer']
];

function esc(s) {
  return String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
}
function icon(name) {
  return '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (SEITE_ICONS[name] || '') + '</svg>';
}
// Sprache: eigene Wahl, sonst die der App (nur lesen), sonst Deutsch
function seiteLang() {
  try { const s = JSON.parse(localStorage.getItem(SKEY)); if (s && ['de', 'en', 'fr'].includes(s.lang)) return s.lang; } catch (e) { /* egal */ }
  try { const a = JSON.parse(localStorage.getItem('lernapp')); if (a && ['de', 'en', 'fr'].includes(a.lang)) return a.lang; } catch (e) { /* egal */ }
  return 'de';
}
let LANG = seiteLang();
let PAGE = null;     // die Seite, die seite() bekommen hat
let pendingFocus = null;
function t(key, vars = {}) {
  let s = (PAGE.T[LANG] && PAGE.T[LANG][key]) || SEITE_T[LANG][key] || PAGE.T.de[key] || SEITE_T.de[key] || key;
  for (const k in vars) s = s.split('{' + k + '}').join(vars[k]);
  return s;
}
// Zahl in der Schreibweise der Sprache (Komma im Deutschen und Französischen)
function num(x, d = 2) { return Number(x).toLocaleString(LANG, { maximumFractionDigits: d }); }

function shell(content) {
  const nav = SEITEN.map(([id, href, ic, key]) =>
    `<a href="${href}" ${id === PAGE.id ? 'aria-current="page"' : ''}>${icon(ic)} ${t(key)}</a>`).join('');
  return `<a class="skip btn" href="#main">${t('skip')}</a>
  <header class="top"><div class="top-in">
    <a class="brand" href="../"><span class="logo" aria-hidden="true">L</span><span><span class="brand-name">LernWerk</span><br><span class="brand-sub">${t('brandSub')}</span></span></a>
    <label class="sr" for="langSel">${t('lang')}</label>
    <select id="langSel" data-c="lang">${[['de', 'Deutsch'], ['en', 'English'], ['fr', 'Français']].map(([v, n]) => `<option value="${v}" ${v === LANG ? 'selected' : ''}>${n}</option>`).join('')}</select>
    <a class="btn ghost toapp" href="../app.html">${icon('app')} <span>${t('toApp')}</span></a>
  </div><nav class="snav" aria-label="${t('navLabel')}">${nav}</nav></header>
  <main id="main">${content}</main>
  <footer><p class="privacy">${icon('lock')}<span>${t('privacy')} · <a href="../impressum.html">${t('impressum')}</a> · <a href="../datenschutz.html">${t('datenschutz')}</a></span></p></footer>`;
}
function render() {
  document.documentElement.lang = LANG;
  document.title = t('docTitle');
  document.getElementById('app').innerHTML = shell(PAGE.view());
  const cur = document.querySelector('.snav [aria-current]'); // aktive Seite in der Leiste sichtbar machen (Handy)
  if (cur) cur.parentNode.scrollLeft = cur.offsetLeft - 20;
  if (pendingFocus) {
    const el = document.getElementById(pendingFocus);
    pendingFocus = null;
    if (el) el.focus({ preventScroll: true });
  }
}
function focusAfter(id) { pendingFocus = id; }
function announce(msg) { const l = document.getElementById('live'); if (l) { l.textContent = ''; setTimeout(() => { l.textContent = msg; }, 50); } }
// Drucken: Inhalt in #pr legen, nur diesen drucken
function printHtml(html) {
  document.getElementById('pr').innerHTML = html;
  document.body.classList.add('printing');
  setTimeout(() => { window.print(); }, 50);
}
window.addEventListener('afterprint', () => { document.body.classList.remove('printing'); document.getElementById('pr').innerHTML = ''; });

function seite(page) {
  PAGE = page;
  const C0 = {
    lang(el) {
      LANG = ['de', 'en', 'fr'].includes(el.value) ? el.value : 'de';
      try { localStorage.setItem(SKEY, JSON.stringify({ lang: LANG })); } catch (e) { /* egal */ }
      focusAfter('langSel');
    }
  };
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-a]');
    if (!el || !page.A || !page.A[el.dataset.a]) return;
    e.preventDefault();
    if (page.A[el.dataset.a](el, e) !== false) render();
  });
  document.addEventListener('change', e => {
    const el = e.target.closest('[data-c]');
    if (!el) return;
    const fn = el.dataset.c === 'lang' ? C0.lang : page.C && page.C[el.dataset.c];
    if (fn && fn(el) !== false) render();
  });
  document.addEventListener('input', e => {
    const el = e.target.closest('[data-i]');
    if (el && page.I && page.I[el.dataset.i]) page.I[el.dataset.i](el); // die Seite zeichnet selbst nur den nötigen Teil neu
  });
  render();
}
