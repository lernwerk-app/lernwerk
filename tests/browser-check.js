/* Browser-Test (optional, braucht Playwright):
   1. Server starten:   python3 -m http.server 8765
   2. Test starten:     node tests/browser-check.js
   Ohne Server:         BASE=file:///pfad/zu/lernwerk/app.html node tests/browser-check.js
                        (dann wird der Offline-Test übersprungen)
   Klickt sich einmal durch alle Bereiche und meldet Fehler. */
const { chromium } = require('playwright');
const URL = process.env.BASE || 'http://localhost:8765/app.html';
const OUT = process.argv[2] || '.'; // Ordner für Screenshots

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 900, height: 900 } });
  const p = await ctx.newPage();
  const errors = [];
  const external = []; // Anfragen an fremde Server (sollte leer bleiben: Datenschutz)
  p.on('console', m => m.type() === 'error' && errors.push(m.text()));
  p.on('pageerror', e => errors.push(e.message));
  p.on('request', r => { if (!r.url().startsWith(URL)) external.push(r.url()); });
  p.on('dialog', d => d.accept());
  const shot = name => p.screenshot({ path: `${OUT}/${name}.png`, fullPage: true });

  await p.goto(URL);
  await shot('1-heute');
  // Einführung beim ersten Start: sichtbar, Fokus darin, „Überspringen“ schließt sie für immer
  console.log('Einführung:', await p.locator('.intro').isVisible(), '| Fokus:', await p.evaluate(() => document.activeElement.id));
  await p.click('#introSkip');

  // Karten anlegen, eine davon mit HTML-Code (darf nicht ausgeführt werden)
  await p.click('#tab-cards');
  const words = [['Hund', 'dog'], ['Katze', 'cat'], ['Haus', 'house'], ['<img src=x onerror=alert(1)>', 'xss'], ['Baum', 'tree']];
  for (const [q, a] of words) {
    await p.fill('#cardQ', q);
    await p.fill('input[name=a]', a);
    await p.fill('input[name=deck]', 'Englisch');
    await p.keyboard.press('Enter');
  }
  console.log('Karten:', await p.locator('ul.list li').count(), '| eingeschleuste <img>:', await p.locator('main img').count());
  console.log('Fokus nach Hinzufügen:', await p.evaluate(() => document.activeElement.id));

  // Lernen
  await p.click('[data-a=startStudy]');
  await p.click('#showBtn'); await p.click('[data-r=again]');
  await p.click('#showBtn'); await p.click('[data-r=good]');
  await shot('2-lernen');
  await p.click('[data-a=stopStudy]');

  // Quiz
  await p.click('#tab-quiz'); await p.click('[data-a=startQuiz]');
  for (let i = 0; i < 5; i++) { await p.click('.options button >> nth=0'); await p.click('#nextQ'); }
  console.log('Quiz:', await p.locator('main .q').innerText());

  // Notiz, Prüfung, Aufgabe
  await p.click('#tab-notes'); await p.click('[data-a=addNote]:not([data-v])');
  await p.fill('[data-i=noteT]', 'Bio'); await p.fill('[data-i=noteX]', 'Zelle');
  await p.click('#tab-exam');
  await p.fill('input[name=t]', 'Englisch-Arbeit'); await p.fill('input[name=d]', '2026-12-16');
  await p.selectOption('select[name=deck]', 'Englisch'); await p.click('form button');
  console.log('Prüfung:', (await p.locator('main ul.list').innerText()).replace(/\n/g, ' | '));
  await p.click('#tab-plan');
  await p.fill('input[name=t]', 'Mathe HA'); await p.fill('input[name=d]', '2026-12-01'); await p.click('form button');
  console.log('Aufgabe:', (await p.locator('main ul.list').innerText()).replace(/\n/g, ' | '));
  await p.click('[data-c=toggleTask]');

  // Tastatur in der Tab-Leiste
  await p.focus('#tab-plan'); await p.keyboard.press('ArrowRight');
  console.log('Nach Pfeil rechts:', await p.evaluate(() => document.activeElement.id));
  await shot('3-fortschritt');

  // Beispiel-Stapel, Suche, Bearbeiten, Bild
  await p.click('#tab-cards');
  await p.selectOption('#sampleSel', '2'); // Hauptstädte
  await p.click('[data-a=addSample]');
  await p.click('[data-a=addSample]'); // zweimal → keine Doppelten
  console.log('Karten nach Beispiel-Stapel (2x):', await p.evaluate(() => JSON.parse(localStorage.lernapp).cards.length));
  await p.fill('#cardSearch', 'paris');
  console.log('Suche "paris":', await p.locator('#cardList li').count(), 'Treffer, Fokus:', await p.evaluate(() => document.activeElement.id));
  await p.fill('#cardSearch', '');
  await p.selectOption('#deckFilter', 'Englisch');
  console.log('Filter Englisch:', await p.locator('#cardList li').count());
  await p.click('[data-a=editCard] >> nth=0');
  await p.fill('#editQ', 'Hund (bearbeitet)');
  // 1×1-Pixel-PNG als Bild hochladen
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
  await p.setInputFiles('form.edit input[type=file]', { name: 'bild.png', mimeType: 'image/png', buffer: png });
  await p.click('form.edit button:not([type=button])');
  await p.waitForSelector('#cardList .thumb');
  console.log('Bearbeitet:', await p.locator('#cardList .item-title >> nth=0').innerText(), '| Bild gespeichert:',
    await p.evaluate(() => JSON.parse(localStorage.lernapp).cards.some(c => c.img.startsWith('data:image/jpeg'))));
  await p.selectOption('#deckFilter', '');

  // Kalender
  await p.click('#tab-cal');
  console.log('Kalender-Tage:', await p.locator('.day').count(), '| Monat:', await p.locator('.cal-head h2').innerText());
  await p.click('[data-a=calMove][data-step="1"]');
  console.log('Nächster Monat:', await p.locator('.cal-head h2').innerText());
  await p.click('[data-a=calToday]');
  await p.fill('#calTaskInput', 'Kalender-Aufgabe'); await p.keyboard.press('Enter');
  console.log('Aufgabe im Kalender angelegt:', await p.evaluate(() => JSON.parse(localStorage.lernapp).tasks.some(x => x.t === 'Kalender-Aufgabe' && x.d === today())));
  console.log('Punkte heute:', await p.locator('.day.today .marks i').count());
  await shot('6-kalender');

  // Cornell-Notiz: Fragen → Karten ohne Antwort, die nicht gelernt werden
  await p.click('#tab-notes');
  await p.click('[data-a=addNote][data-v=cornell]');
  await p.fill('#firstNote', 'Bio Zelle');
  await p.fill('[data-i=noteCue] >> nth=0', 'Was ist ein Zellkern?\nWas machen Ribosomen?');
  await p.fill('[data-i=noteBody] >> nth=0', 'Zellkern enthält DNA');
  await p.fill('[data-i=noteSum] >> nth=0', 'Zelle = kleinste Einheit');
  await p.click('[data-a=cueToCards] >> nth=0');
  await p.click('[data-a=cueToCards] >> nth=0'); // zweimal → keine Doppelten
  await shot('9-cornell');
  const st = await p.evaluate(() => ({
    neu: S.cards.filter(c => c.deck === 'Bio Zelle').length,
    ohneAntwortFaellig: dueCards(S.cards, today()).some(c => c.a === ''),
    notiz: JSON.parse(localStorage.lernapp).notes[0]
  }));
  console.log('Cornell-Karten:', st.neu, '| ohne Antwort im Lernstapel:', st.ohneAntwortFaellig, '| Notiz gespeichert:', st.notiz.type, st.notiz.sum);
  await p.click('#tab-cards');
  console.log('Hinweis Karten:', await p.locator('main .feedback.bad').innerText());

  // Epoche anlegen (Stapel "Englisch"), dann: Heute-Karte, Kalender-Band, Lernreihenfolge
  await p.click('#tab-plan');
  await p.fill('form[data-f=addEpoch] input[name=name]', 'Englisch: Vokabeln');
  await p.selectOption('form[data-f=addEpoch] select[name=deck]', 'Englisch');
  await p.click('form[data-f=addEpoch] button');
  await p.click('#tab-today');
  console.log('Epoche auf Heute:', (await p.locator('.epoch-now').innerText()).replace(/\n/g, ' | '));
  await p.click('#tab-cal');
  console.log('Epochen-Tage im Kalender:', await p.locator('.day.ep').count());
  await p.evaluate(() => { S.cards.forEach(c => { c.due = today(); }); save(); }); // alle Karten fällig machen
  await p.click('#tab-cards'); await p.click('[data-a=startStudy]');
  console.log('Erste Lernkarte aus Stapel:', await p.locator('.study-top .chip').innerText());
  await p.click('[data-a=stopStudy]');
  await shot('8-epoche');

  // Erklär-Modus (Feynman): Kernpunkte an einer Karte, 1 von 3 abgehakt → Fach 0
  await p.click('#tab-cards');
  await p.fill('#cardQ', 'Was ist Photosynthese?'); await p.fill('input[name=a]', 'Licht → Zucker');
  await p.fill('input[name=deck]', 'Bio');
  await p.click('#cardMore summary');
  await p.fill('form[data-f=addCard] textarea[name=points]', 'Licht\nCO2 und Wasser\nZucker und Sauerstoff');
  await p.click('form[data-f=addCard] button:not([type=button])');
  await p.click('[data-a=explStart]');
  console.log('Fokus im Erklärfeld:', await p.evaluate(() => document.activeElement.id));
  await p.fill('#explText', 'Pflanzen machen aus Licht Energie');
  await p.click('[data-a=explReveal]');
  console.log('Kernpunkte zum Abhaken:', await p.locator('[data-c=tickPoint]').count(), '| Text bleibt:', await p.inputValue('#explText'));
  await p.check('#point-0');
  await p.click('[data-a=explFinish]');
  console.log('Ergebnis:', await p.locator('main .feedback').innerText());
  await shot('10-erklaeren');
  await p.click('#explBack');
  const ex = await p.evaluate(() => JSON.parse(localStorage.lernapp).cards.find(c => c.q === 'Was ist Photosynthese?'));
  console.log('Karte gespeichert: expl', ex.expl, '| box', ex.box, '| Punkte', ex.points.length, '| Anzeige:', await p.locator('#cardList').innerText().then(x => x.includes('Zuletzt erklärt: 33 %')));

  // Fokus: 90 Minuten, Fach, Abbrechen zählt
  await p.click('#tab-focus');
  await p.selectOption('#focusMin', '90');
  await p.fill('#focusSubject', 'Mathe'); await p.press('#focusSubject', 'Tab');
  console.log('Uhr bei 90 min:', await p.locator('#clock').innerText());
  await p.evaluate(() => { timer.left = 90 * 60 - 125; }); // so tun, als wären 2 Minuten vergangen
  await p.click('[data-a=timerReset]');
  console.log('Fach-Minuten:', await p.evaluate(() => JSON.stringify(JSON.parse(localStorage.lernapp).log[today()].s)));
  await shot('7-fokus');

  // Fokusmodus: nur Timer sichtbar, Esc beendet
  await p.click('#zenBtn');
  console.log('Fokusmodus: Seitenleiste sichtbar', await p.locator('.side').isVisible(), '| Uhr sichtbar', await p.locator('#clock').isVisible());
  await p.keyboard.press('Escape');
  console.log('Nach Esc: Seitenleiste sichtbar', await p.locator('.side').isVisible());

  // Mindmap: anlegen, Idee hinzufügen (automatisch verbunden), ziehen, Text wird escaped
  await p.click('#tab-map'); await p.click('#mapNewBtn');
  await p.fill('#nodeText', 'Zelle <i>x</i>');
  await p.click('#nodeAddBtn'); await p.fill('#nodeText', 'Zellkern');
  const node = await p.locator('g[data-node] >> nth=0').boundingBox();
  await p.mouse.move(node.x + 20, node.y + 10); await p.mouse.down(); await p.mouse.move(node.x - 100, node.y + 60, { steps: 5 }); await p.mouse.up();
  const mp = await p.evaluate(() => JSON.parse(localStorage.lernapp).maps[0]);
  console.log('Mindmap:', mp.nodes.length, 'Ideen,', mp.links.length, 'Verbindung | verschoben:', mp.nodes[0].x !== 500, '| eingeschleuste <i>:', await p.locator('#mapSvg i').count());
  await shot('11-mindmap');

  // Hefte: Heft + Konspekt anlegen, Strich zeichnen, Text schreiben, nach dem Schließen in IndexedDB
  await p.click('#tab-hefte');
  await p.fill('#heftName', 'Biologie'); await p.keyboard.press('Enter');
  await p.click('.heft >> nth=0');
  await p.fill('#konTitle', 'Zelle'); await p.click('form[data-f=addKon] button');
  await p.waitForSelector('canvas.ink-page');
  const pg = await p.locator('canvas.ink-page >> nth=0').boundingBox();
  await p.mouse.move(pg.x + 80, pg.y + 120); await p.mouse.down(); await p.mouse.move(pg.x + 300, pg.y + 160, { steps: 10 }); await p.mouse.up();
  await p.click('#tool-text'); await p.mouse.click(pg.x + 80, pg.y + 250); await p.waitForSelector('#inkTextBox');
  await p.keyboard.type('<b>Zellkern</b>'); await p.mouse.click(pg.x + 300, pg.y + 400);
  await shot('12-heft');
  await p.click('#tool-pen'); await p.click('#inkBack'); await p.waitForTimeout(400);
  const doc = await p.evaluate(async () => (await inkDB.get('ink', S.konspekte[0].id)).items.map(i => i.t + (i.text ? ':' + i.text : '')));
  console.log('Heft gespeichert:', doc.join(', '), '| eingeschleuste <b>:', await p.locator('main b').count());

  // Gerät wechseln: QR-Code erscheint, Listen „wird übertragen / nicht übertragen“
  await p.click('#syncBtn'); await p.waitForSelector('.qr-frame svg');
  const sync = await p.evaluate(() => ({ codes: syncCodes.urls.length, link: syncCodes.urls[0].slice(0, 50) }));
  console.log('Gerät wechseln:', sync.codes, 'Code(s) | Link:', sync.link + '…', '|', await p.locator('.tl.no h3').innerText());
  await shot('13-geraet');
  // Link auf demselben Gerät öffnen → Empfangsansicht
  const url = await p.evaluate(() => syncCodes.urls.map(u => u.replace(APP_URL, location.href.split('#')[0])));
  await p.click('#syncBack');
  if (url.length === 1) {
    await p.goto(url[0]); await p.waitForSelector('#recvApply');
    console.log('Empfang:', await p.locator('main h1').innerText()); await p.click('[data-a=syncDiscard] >> nth=-1');
  }

  // Name und Sprache
  await p.click('details.settings summary'); await p.fill('#nameInput', 'Mila'); await p.press('#nameInput', 'Tab');
  await p.click('#tab-today'); console.log('Überschrift:', await p.locator('h1').innerText());
  await p.selectOption('#langSel', 'fr');
  console.log('Französisch:', await p.locator('h1').innerText(), '|', await p.locator('#tab-today').innerText());
  await p.selectOption('#langSel', 'de');
  await p.click('#themeBtn'); await shot('4-dunkel');

  // Daten bleiben nach Neuladen erhalten
  await p.reload();
  console.log('Notiz nach Neuladen:', await p.evaluate(() => JSON.parse(localStorage.lernapp).notes.find(n => n.t === 'Bio').x));

  // Offline: Service Worker muss die App ausliefern (nur über http möglich)
  if (URL.startsWith('http')) {
  await p.evaluate(() => navigator.serviceWorker.ready);
  await p.reload(); await ctx.setOffline(true); await p.reload();
  console.log('Offline:', await p.locator('h1').innerText(), '| Schrift geladen:', await p.evaluate(() => document.fonts.check('700 16px Syne')));
  await ctx.setOffline(false);
  }

  // Handy-Ansicht
  const m = await browser.newPage({ viewport: { width: 390, height: 800 } });
  await m.goto(URL);
  await m.screenshot({ path: `${OUT}/5-handy.png` });

  console.log('Fehler:', errors.length ? errors : 'keine');
  console.log('Externe Anfragen:', external.length ? external : 'keine');
  await browser.close();
})();
