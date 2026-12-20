// Fakten für alle Materialien – direkt aus dem Code der App gelesen, nie von Hand eingetragen.
// Wenn sich die App ändert (neuer Kurs, neue Sprache, anderer Knopf-Text), stimmen die Materialien
// nach „npm run material“ automatisch wieder. tests/material.test.js meldet, wenn das fällig ist.
import { createRequire } from 'module';
import { readFileSync, readdirSync } from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';

const require = createRequire(import.meta.url);
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => readFileSync(path.join(ROOT, f), 'utf8');

// Texte der Oberfläche (deutsch) aus app.html: das Objekt „const T = { de: …, en: …, fr: … }“
export function uiTexte() {
  const s = read('app.html');
  // Objekt-Literal ab Position i lesen (Klammern zählen)
  const obj = i => { let d = 0, j = i; for (; j < s.length; j++) { if (s[j] === '{') d++; if (s[j] === '}' && !--d) break; } return Function('return ' + s.slice(i, j + 1))(); };
  const de = obj(s.indexOf('const T = {') + 10).de;
  // Später im Code ergänzte Texte: „Object.assign(T.de, { … })“ (in derselben Reihenfolge wie in der App)
  for (let i = s.indexOf('Object.assign(T.de, {'); i >= 0; i = s.indexOf('Object.assign(T.de, {', i + 1)) Object.assign(de, obj(i + 20));
  return de;
}

// Deutsche Namen der Sprachen (die App zeigt sie in der eigenen Sprache: „Українська“ …)
const SPRACHE_DE = { de: 'Deutsch', en: 'Englisch', fr: 'Französisch', uk: 'Ukrainisch', ru: 'Russisch', tr: 'Türkisch', ar: 'Arabisch' };
const MONATE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];

export function fakten() {
  const { KURSE } = require(path.join(ROOT, 'kurse.js'));
  const { UI_LANGS } = require(path.join(ROOT, 'lang.js'));
  const { FORMELN, EL_SYM } = require(path.join(ROOT, 'wissen.js'));
  const { INTERVALS } = require(path.join(ROOT, 'logic.js'));
  const ui = uiTexte();
  const sprachen = UI_LANGS.map(l => SPRACHE_DE[l.id] || l.name);
  const heute = new Date();
  return {
    kurse: KURSE.length,
    lektionen: KURSE.reduce((s, k) => s + k.lessons.length, 0),
    videos: readdirSync(path.join(ROOT, 'kurse/videos')).filter(f => f.endsWith('.mp4')).length,
    kursNamen: KURSE.map(k => k.title.de),
    faecher: [...new Set(KURSE.map(k => k.fach.de))],
    sprachen,
    sprachenText: sprachen.slice(0, -1).join(', ') + ' und ' + sprachen[sprachen.length - 1],
    // Lernkartei: Fach 1 … 5 mit den Tagen bis zur nächsten Wiederholung (wie in der App)
    faecherKartei: INTERVALS.slice(1).map((d, i) => [String(i + 1), d === 1 ? '1 Tag' : d + ' Tage']),
    formeln: FORMELN.length,
    elemente: EL_SYM.filter(Boolean).length,
    version: (/APP_VERSION = '(\d+)'/.exec(read('app.html')) || [])[1] || '',
    // Knopf- und Tab-Namen, die in Anleitungen vorkommen
    ui: { heute: ui.tab_today, karten: ui.tab_cards, ueben: ui.tab_quiz, kurse: ui.tab_kurse, notizen: ui.tab_notes, hefte: ui.tab_hefte,
      planer: ui.tab_plan, fokus: ui.tab_focus, hinzufuegen: ui.add, lernen: ui.study, jetztLernen: ui.learnNow,
      einstellungen: ui.settings, backup: ui.exportJ, geraet: ui.sync },
    stand: MONATE[heute.getMonth()] + ' ' + heute.getFullYear()
  };
}

// Was die Materialien benutzen – ohne Stand-Datum und Version (die ändern sich bei jeder Veröffentlichung,
// stehen aber nur im Qualitätsbericht als „geprüft am …“). Ändert sich etwas davon, sind die Materialien veraltet.
export function fingerabdruck(f = fakten()) {
  const { stand, version, ...rest } = f;
  return rest;
}
