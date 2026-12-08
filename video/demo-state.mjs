// Erfundene Demo-Daten für das Werbevideo (keine echten Namen).
// "heute" ist fest: das Video soll bei jedem Lauf gleich aussehen.
export const TODAY = '2026-03-16'; // ein Montag
export const NOW = '2026-03-16T16:20:00+01:00';

function addDays(iso, n) {
  const d = new Date(iso + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

// [Frage, Antwort, Box, fällig in n Tagen]
const FR = [
  ['bonjour', 'guten Tag', 1, 0], ['merci', 'danke', 2, 0], ["l'école", 'die Schule', 0, 0],
  ['le livre', 'das Buch', 1, 0], ['la fenêtre', 'das Fenster', 0, 0], ['au revoir', 'auf Wiedersehen', 3, 2],
  ['le chat', 'die Katze', 4, 6], ['la maison', 'das Haus', 5, 12], ["s'il te plaît", 'bitte', 2, 1],
  ['le pain', 'das Brot', 3, 3], ['la pomme', 'der Apfel', 1, 1], ['demain', 'morgen', 2, 2],
  ["aujourd'hui", 'heute', 4, 5], ['le cahier', 'das Heft', 3, 4]
];
const BIO = [
  ['Zellkern', 'enthält die Erbinformation (DNA)', 1, 0], ['Mitochondrium', 'Kraftwerk der Zelle', 0, 0],
  ['Zellmembran', 'grenzt die Zelle ab und regelt den Stoffaustausch', 2, 0], ['Chloroplast', 'Ort der Fotosynthese', 0, 0],
  ['Zellwand', 'gibt Pflanzenzellen Halt', 3, 2], ['Vakuole', 'Speicher für Wasser und Stoffe', 2, 3],
  ['Ribosom', 'baut Eiweiße auf', 4, 7], ['Zellplasma', 'Grundsubstanz im Inneren der Zelle', 5, 14],
  ['Endoplasmatisches Retikulum', 'Transportnetz der Zelle', 1, 1], ['Golgi-Apparat', 'verpackt und verschickt Stoffe', 3, 4]
];

export function demoState() {
  const mk = (deck, rows, p) => rows.map(([q, a, box, due], i) => ({ id: p + i, deck, q, a, box, due: addDays(TODAY, due) }));
  const log = {};
  // die letzten 6 Tage (mit heute) aktiv → Serie 6; heute schon 4 von 10 Karten
  [[-5, 14, 25], [-4, 9, 15], [-3, 18, 30], [-2, 11, 20], [-1, 16, 25], [0, 4, 15]]
    .forEach(([n, c, m]) => { log[addDays(TODAY, n)] = { c, m, s: m ? { 'Französisch A1': m } : {} }; });
  log[addDays(TODAY, -8)] = { c: 6, m: 0 };
  return {
    v: 9, lang: 'de', name: '', goal: 10, theme: 'light', big: false, focusMin: 25, focusSubject: 'Französisch A1',
    cards: [...mk('Französisch A1', FR, 'fr'), ...mk('Biologie: Zelle', BIO, 'bio')],
    tasks: [
      { id: 't1', t: 'Vokabeln Lektion 3 wiederholen', d: addDays(TODAY, 0), done: false, xp: false },
      { id: 't2', t: 'Referat Zellbiologie vorbereiten', d: addDays(TODAY, 1), done: false, xp: false },
      { id: 't3', t: 'Epochenheft Botanik ergänzen', d: addDays(TODAY, 4), done: false, xp: false },
      { id: 't4', t: 'Lesetagebuch Kapitel 5', d: addDays(TODAY, 8), done: false, xp: false }
    ],
    notes: [
      { id: 'n1', type: 'free', t: 'Französisch: Begrüßung', x: 'bonjour = guten Tag\nsalut = hallo (unter Freunden)\nau revoir = auf Wiedersehen' },
      { id: 'n2', type: 'cornell', t: 'Die Zelle', cue: 'Was steuert die Zelle?\nWo entsteht Energie?', body: 'Der Zellkern enthält die DNA und steuert alle Vorgänge.\nMitochondrien liefern Energie.', sum: 'Jede Zelle hat Bausteine mit festen Aufgaben.',
        points: ['Zellkern enthält die DNA', 'Mitochondrien liefern Energie', 'Membran regelt den Stoffaustausch'] }
    ],
    exams: [
      { id: 'e1', t: 'Französisch-Test', d: addDays(TODAY, 6), deck: 'Französisch A1' },
      { id: 'e2', t: 'Biologie-Arbeit: Zelle', d: addDays(TODAY, 14), deck: 'Biologie: Zelle' }
    ],
    epochen: [{ id: 'ep1', name: 'Botanik-Epoche', from: addDays(TODAY, -7), to: addDays(TODAY, 11), deck: 'Biologie: Zelle' }],
    maps: [{
      id: 'm1', title: 'Die Zelle',
      nodes: [
        { id: 'a', x: 500, y: 320, text: 'Zelle', color: 'red' },
        { id: 'b', x: 230, y: 160, text: 'Zellkern', color: 'blue' },
        { id: 'c', x: 770, y: 160, text: 'Mitochondrien', color: 'green' },
        { id: 'd', x: 230, y: 480, text: 'Zellmembran', color: 'peach' },
        { id: 'e', x: 770, y: 480, text: 'Chloroplasten', color: 'yellow' }
      ],
      links: [{ from: 'a', to: 'b' }, { from: 'a', to: 'c' }, { from: 'a', to: 'd' }, { from: 'a', to: 'e' }]
    }],
    hefte: [{ id: 'h1', name: 'Biologie', color: 'green' }, { id: 'h2', name: 'Französisch', color: 'blue' }, { id: 'h3', name: 'Geschichte', color: 'peach' }],
    konspekte: [{ id: 'k1', heft: 'h1', title: 'Aufbau der Pflanzenzelle', paper: 'grid', pages: 1, updated: TODAY }],
    log,
    pet: { name: 'Funki', kind: 0, xp: 150, on: true }, snd: false, rec: { 'Französisch A1': 9 },
    fx: { amb: 'off', vol: 0.4 }, xpLog: {}, fun: { goal: '', ms: '' },
    // Noten (w: 2 = schriftlich, zählt doppelt)
    grades: [
      ['Französisch', 2, 2], ['Französisch', 2.75, 2], ['Französisch', 2, 1],
      ['Biologie', 1.25, 2], ['Biologie', 2, 1],
      ['Mathe', 3, 2], ['Mathe', 3.5, 2], ['Mathe', 2, 1]
    ].map(([sub, n, w], i) => ({ id: 'g' + i, sub, n, w }))
  };
}
