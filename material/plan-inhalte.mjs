// Handgeschriebene Inhalte für den Posting-Plan (make_plan.mjs).
// Lektionen und Quizfragen kommen automatisch aus kurse.js, Lerntipps zum Teil aus tipps/index.html.
// Nur Funktionen nennen, die es in der App wirklich gibt.

// Weitere Lerntipps (Aufbau wie TIPPS in tipps/index.html; tab = Bild aus der App)
export const TIPPS_EXTRA = [
  { id: 'eselsbruecke', tab: 'cards', app: 'Karteikarten',
    t: 'Eselsbrücken bauen',
    w: 'Ein lustiger Satz oder ein Bild im Kopf macht trockene Fakten greifbar. Je verrückter, desto besser bleibt es hängen.',
    h: ['Planeten: „Mein Vater erklärt mir jeden Sonntag unseren Nachthimmel.“', 'Anfangsbuchstaben zu einem Satz verbinden.', 'Selbst ausgedachte Sätze merkst du dir am besten.'],
    say: ['Zum Beispiel die Planeten: Mein Vater erklärt mir jeden Sonntag unseren Nachthimmel.', 'Verbinde die Anfangsbuchstaben zu einem Satz.', 'Sätze, die du dir selbst ausdenkst, merkst du dir am besten.'] },
  { id: 'anfangen', tab: 'focus', app: 'Fokus-Timer',
    t: 'Die 5-Minuten-Regel',
    w: 'Das Schwerste ist oft der Anfang. Nimm dir nur 5 Minuten vor – meistens machst du danach von selbst weiter.',
    h: ['Sag dir: Ich mache nur 5 Minuten.', 'Mit der leichtesten Aufgabe anfangen.', 'Nach 5 Minuten darfst du aufhören – meistens willst du gar nicht.'] },
  { id: 'fehlerheft', tab: 'hefte', app: 'Hefte',
    t: 'Ein Fehler-Heft führen',
    w: 'Fehler zeigen genau, was du noch nicht kannst. Wer sie sammelt und wiederholt, macht sie in der Arbeit nicht noch einmal.',
    h: ['Falsche Aufgabe abschreiben – mit richtiger Lösung.', 'Dazuschreiben, warum es falsch war.', 'Vor der nächsten Arbeit das Fehler-Heft durchgehen.'] },
  { id: 'lernzettel', tab: 'notes', app: 'Notizen',
    t: 'Lernzettel auf einer Seite',
    w: 'Alles Wichtige auf eine Seite zu bringen zwingt dich zu entscheiden, was wirklich zählt. Schon das Schreiben ist Lernen.',
    h: ['Nur Stichworte, Formeln und kleine Skizzen.', 'Farben für Wichtiges – aber sparsam.', 'Am Ende: Zettel umdrehen und aus dem Kopf aufsagen.'] },
  { id: 'lernplatz', tab: 'plan', app: 'Planer',
    t: 'Ein fester Lernplatz',
    w: 'Wenn du immer am gleichen, aufgeräumten Platz lernst, kommt dein Kopf schneller in den Lern-Modus.',
    h: ['Tisch frei räumen – nur, was du brauchst.', 'Gutes Licht und etwas zu trinken.', 'Das Bett ist zum Schlafen, nicht zum Lernen.'] },
];
// Bild aus der App für die Tipps aus tipps/index.html
export const TIPP_TAB = { abfragen: 'cards', mischen: 'quiz', schlaf: 'exam', erklaeren: 'notes', bilder: 'map', planen: 'cal', mythos: 'kurse' };
export const TIPP_AUSWAHL = ['abfragen', 'mischen', 'schlaf', 'erklaeren', 'bilder', 'planen', 'mythos']; // pomodoro, handy, verteilen gab es schon (Beiträge 4 und 6)

// Funktionen der App
export const FEATURES = [
  { id: 'pruefung', shot: 'exam', titel: 'Nie wieder: „Morgen ist die Arbeit?!“', hook: 'Kennst du das? Morgen ist die Arbeit – und du merkst es erst heute Abend.',
    s1: ['Prüfung eintragen', 'Datum und Stapel wählen – LernWerk zählt die Tage runter.', 'Trag deine Prüfung ein: Datum und Karten-Stapel wählen. LernWerk zählt die Tage runter.'],
    s2: ['Und dann?', ['📅 Countdown bis zur Prüfung', '📋 Jeden Tag ein paar Karten', '📝 Probeprüfung vorher'], 'Du bekommst einen Countdown, jeden Tag ein paar Karten und kannst vorher eine Probeprüfung machen.'],
    frage: 'Wann ist deine nächste Arbeit? 😬' },
  { id: 'kalender', shot: 'cal', titel: 'Alles auf einen Blick', hook: 'Prüfungen, Hausaufgaben und Lerntage – alles in einem Kalender.',
    s1: ['Der Kalender', 'Prüfungen, Aufgaben, fällige Karten und Lerntage im Überblick.', 'Im Kalender siehst du Prüfungen, Aufgaben, fällige Karten und deine Lerntage.'],
    s2: ['Die Farben', ['🔴 Prüfungen', '🟠 Offene Aufgaben', '🟣 Fällige Karten', '🟢 Gelernt'], 'Jede Farbe zeigt dir sofort, was ansteht.'],
    frage: 'Planer oder Chaos – was bist du? 😅' },
  { id: 'mindmap', shot: 'map', titel: 'Mindmaps in der Lern-App', hook: 'Zu viel Stoff im Kopf? Mach eine Mindmap.',
    s1: ['Mindmap', 'Ideen sammeln und verbinden.', 'In der Mindmap sammelst du Ideen und verbindest sie.'],
    s2: ['Darum hilft das', ['🧠 Zusammenhänge sehen', '🖼️ Als PNG oder SVG speichern', '🔁 Vor der Arbeit wiederholen'], 'Du siehst Zusammenhänge und kannst die Mindmap als Bild speichern.'],
    frage: 'Mindmap oder Liste – wie lernst du lieber?' },
  { id: 'hefte', shot: 'hefte', titel: 'Hefte – wie auf Papier', hook: 'Ein Heft für jedes Fach – direkt im Handy.',
    s1: ['Hefte', 'Für jedes Fach ein Heft – schreiben und zeichnen wie auf Papier.', 'Für jedes Fach ein Heft. Du kannst schreiben und zeichnen wie auf Papier.'],
    s2: ['Gut zu wissen', ['✏️ Schreiben und zeichnen', '📚 Ein Heft pro Fach', '🔒 Bleibt auf deinem Gerät'], 'Und alles bleibt auf deinem Gerät.'],
    frage: 'Papier oder digital – was nutzt du?' },
  { id: 'formeln', shot: 'formeln/index.html', titel: 'Alle Formeln der 9. Klasse', hook: 'Formel vergessen? Hier sind alle Formeln der neunten Klasse.',
    s1: ['Formelsammlung', 'Mathe, Physik und Chemie – jede Formel mit Erklärung und Beispiel.', 'Mathe, Physik und Chemie: jede Formel mit Erklärung und Beispiel.'],
    s2: ['Was du damit machst', ['🔎 Formel suchen', '📐 Erklärung und Beispiel', '🖨️ Lernzettel drucken'], 'Du kannst suchen und dir einen Lernzettel ausdrucken.'],
    frage: 'Welche Formel vergisst du immer? 😅' },
  { id: 'periodensystem', shot: 'pse', titel: 'Das Periodensystem in der Tasche', hook: 'Alle hundertachtzehn Elemente – immer dabei.',
    s1: ['Periodensystem', 'Alle 118 Elemente – im Bereich „Wissen“.', 'Im Bereich Wissen findest du das ganze Periodensystem.'],
    s2: ['Passt dazu', ['⚛️ Kurs: Atombau und Periodensystem', '🧪 Kurs: Säuren, Laugen und pH-Wert', '⚗️ Labor zum Ausprobieren'], 'Dazu passen die Kurse Atombau und Säuren und Laugen.'],
    frage: 'Welches Element bist du? Ich wäre Natrium – reagiere schnell 😄' },
  { id: 'labor', shot: 'labor/index.html', titel: 'Experimente ohne Explosion', hook: 'Experimente machen – ganz ohne Explosion.',
    s1: ['Virtuelles Labor', 'Regler bewegen, beobachten, eine Vermutung prüfen.', 'Im virtuellen Labor bewegst du Regler, beobachtest und prüfst deine Vermutung.'],
    s2: ['Vier Versuche', ['⚗️ Säure + Lauge', '🏀 Schräger Wurf', '🪀 Fadenpendel', '🌱 Mendels Erbsen'], 'Es gibt vier Versuche: Säure und Lauge, schräger Wurf, Fadenpendel und Mendels Erbsen.'],
    frage: 'Welchen Versuch sollen wir als Nächstes einbauen?' },
  { id: 'kurse', shot: 'kurse/index.html', titel: '21 Kurse mit Zertifikat', hook: 'Einundzwanzig Kurse für die Schule – mit Zertifikat am Ende.',
    s1: ['Kurse', 'Ein Schulthema Schritt für Schritt – kurz und verständlich.', 'Jeder Kurs erklärt ein Schulthema Schritt für Schritt.'],
    s2: ['In jedem Kurs', ['🎬 Erklärvideos', '✅ Mini-Test nach jeder Lektion', '🏅 Abschlusstest mit Zertifikat'], 'Mit Erklärvideos, Mini-Tests und einem Zertifikat am Ende.'],
    frage: 'Welcher Kurs fehlt dir noch?' },
];

// Saisonale Beiträge (feste Termine)
export const SAISON = [
  { datum: '2027-01-11', id: 'neustart', pill: 'Neustart', titel: 'Zurück in der Schule?', sub: 'So startest du entspannt.', hook: 'Die Ferien sind vorbei. So startest du entspannt.', shot: 'plan',
    seiten: [['Schritt für Schritt', 'green', ['📅 Termine der nächsten Wochen eintragen', '🗂️ Alte Themen kurz wiederholen', '⏱️ Jeden Tag 15 Minuten statt alles am Wochenende'], 'Trag deine Termine ein, wiederhole alte Themen kurz und lern lieber jeden Tag fünfzehn Minuten als alles am Wochenende.']],
    frage: 'Wie viele Tage bis zu deiner ersten Arbeit? 😬', tags: '#schulstart #neustart' },
  { datum: '2027-01-29', id: 'halbjahr', pill: 'Halbzeit', titel: 'Halbjahr geschafft!', sub: '3 Fragen fürs zweite Halbjahr.', hook: 'Halbjahr geschafft! Drei Fragen, bevor das zweite losgeht.', shot: 'prog',
    seiten: [['Frag dich', 'yellow', ['✅ Was lief gut? Weitermachen!', '🔁 Welches Fach war schwer? Früher anfangen.', '🎯 Ein Ziel aufschreiben – nur eins.'], 'Was lief gut? Mach weiter so. Welches Fach war schwer? Fang dort früher an. Und schreib dir ein Ziel auf.']],
    frage: 'Dein Ziel fürs 2. Halbjahr? 🎯', tags: '#halbjahr #zeugnis' },
  { datum: '2027-02-08', id: 'fasching', pill: 'Fasching', titel: 'Kostüme aus dem Unterricht 🎭', sub: 'Lernen und feiern.', hook: 'Noch kein Kostüm? Hier kommen Ideen aus dem Unterricht.',
    seiten: [['Ideen', 'peach', ['🎩 Napoleon – Hut und Hand in der Jacke', '🔋 Mitochondrium – das Kraftwerk der Zelle', '⚛️ Atom – Kern innen, Elektronen außen', '🌋 Vulkan – Plattengrenze inklusive'], 'Napoleon, ein Mitochondrium, ein Atom oder ein Vulkan – mit Plattengrenze.']],
    frage: 'Welches Kostüm nimmst du? Oder hast du eine bessere Idee? 👇', tags: '#fasching #karneval #kostüm' },
  { datum: '2027-02-12', id: 'valentin', pill: 'Valentinstag', titel: 'Lern-Date? Duell!', sub: 'Gleiche Fragen – wer gewinnt?', hook: 'Valentinstag-Idee: ein Quiz-Duell mit deinen Freunden.', shot: 'duell',
    seiten: [['So geht das Duell', 'red', ['1️⃣ Du spielst zuerst', '2️⃣ Dein Gegenüber scannt den QR-Code', '3️⃣ Gleiche Fragen – wer hat mehr?'], 'Du spielst zuerst. Dann scannt dein Gegenüber den QR-Code und spielt dieselben Fragen.']],
    frage: 'Markier die Person, die du im Duell schlagen willst 😏', tags: '#valentinstag #quiz #duell' },
  { datum: '2027-03-26', id: 'ostern', pill: 'Osterferien', titel: 'Ferien – aber 15 Minuten?', sub: 'So vergisst du nichts.', hook: 'Osterferien! Mit fünfzehn Minuten am Tag vergisst du nichts.', shot: 'today',
    seiten: [['Ferien-Plan', 'yellow', ['🥚 Morgens 15 Minuten Karten', '☀️ Danach: Ferien!', '📅 Letzter Ferientag: Woche planen'], 'Morgens fünfzehn Minuten Karten – danach ist Ferien. Und am letzten Tag planst du die erste Schulwoche.']],
    frage: 'Was machst du in den Ferien? 🐣', tags: '#osterferien #ferien' },
  { datum: '2027-04-26', id: 'pruefungszeit', pill: 'Prüfungszeit', titel: 'Prüfung in 2 Wochen?', sub: 'Dein Plan bis zum Tag X.', hook: 'Prüfung in zwei Wochen? Das ist dein Plan.', shot: 'exam',
    seiten: [['Dein Plan', 'red', ['Tag 14–8: Themen auflisten und verteilen', 'Tag 7–3: jeden Tag abfragen statt lesen', 'Tag 2: Probeprüfung', 'Tag 1: kurz wiederholen, früh schlafen'], 'Erst die Themen verteilen, dann jeden Tag abfragen. Zwei Tage vorher eine Probeprüfung. Am Tag davor nur kurz wiederholen und früh schlafen.', true]],
    frage: 'Welche Prüfung steht bei dir an? Viel Erfolg! 🍀', tags: '#prüfung #abschlussprüfung #prüfungsvorbereitung' },
];

// Merch (feste Termine)
export const MERCH = [
  { datum: '2027-02-17', id: 'lernie', motiv: 'lernie', produkt: 'shirt', farbe: '#ffffff', titel: 'Lernie zum Anziehen', hook: 'Lernie gibt es jetzt auch als Shirt.', frage: 'Welche Farbe würdest du nehmen?' },
  { datum: '2027-03-17', id: 'pruefungsmodus', motiv: 'pruefungsmodus-an-dunkel', produkt: 'hoodie', farbe: '#1c1b1a', titel: 'Prüfungsmodus: an', hook: 'Für die Prüfungszeit: der Prüfungsmodus-Hoodie.', frage: 'Wann ist bei dir Prüfungsmodus? 😤' },
  { datum: '2027-05-12', id: 'tasse', motiv: 'klick-und-kapiert-hell', produkt: 'tasse', titel: 'Klick & kapiert – als Tasse', hook: 'Für lange Lernabende: die Klick-und-kapiert-Tasse.', frage: 'Kakao oder Tee beim Lernen? ☕' },
];

// Aussprache-Korrekturen für den Sprecher (Kurs-ID → Lektion → Text)
export const SAY = {
  tenses: ['Das Simple Past. Für Abgeschlossenes mit bestimmtem Zeitpunkt. Regelmäßige Verben bekommen e d. Verneinung mit didn’t und Grundform.',
    'Das Present Perfect. Vergangenheit mit Bezug zur Gegenwart. Gebildet mit have oder has und der dritten Form.',
    'Welche Zeitform passt? Ist ein Zeitpunkt genannt, nimm Simple Past. Zählt das Ergebnis, nimm Present Perfect.'],
  binaer: ['Zahlen mit zwei Ziffern. Ein Bit ist eine Null oder eine Eins. Acht Bit sind ein Byte. Ein Byte hat zweihundertsechsundfünfzig Werte.',
    'Von binär nach dezimal. Die Stellenwerte sind eins, zwei, vier, acht, sechzehn und so weiter. Addiere die Werte mit einer Eins.',
    'Von dezimal nach binär. Teile immer durch zwei und notiere den Rest. Dann liest du die Reste von unten nach oben.'],
  gleichungen: [, 'Umformen in zwei Schritten. Erst plus und minus rechnen, dann mal und geteilt. Schreib jede Umformung dazu. Zum Beispiel: drei x minus vier gleich elf, also drei x gleich fünfzehn, also x gleich fünf.'],
  revolution: ['Frankreich vor 1789. Der König herrschte allein. Es gab drei Stände: Klerus, Adel und den Dritten Stand. Der Dritte Stand zahlte fast alle Steuern.',
    'Die Revolution beginnt. Im Juni die Nationalversammlung, am vierzehnten Juli der Sturm auf die Bastille, im August die Menschenrechte.',
    'Republik, Terror und Napoleon. Frankreich wird Republik, dann kommt die Schreckensherrschaft. Am Ende übernimmt Napoleon die Macht.'],
  prozent: ['Was ist ein Prozent? Ein Prozent ist ein Hundertstel. Der Grundwert ist das Ganze, also hundert Prozent. Die Hälfte sind fünfzig Prozent.'],
};
