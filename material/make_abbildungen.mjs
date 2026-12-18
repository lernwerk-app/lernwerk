// Abbildungen für die schriftliche Arbeit (aktuelle Version), mit erfundenen Demo-Daten.
// Start: Server im Projektordner auf Port 8765, dann  node material/make_abbildungen.mjs
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
import { demoState, NOW } from '../video/demo-state.mjs';
const BASE = 'http://localhost:8765/';
const OUT = new URL('./build/abb/', import.meta.url).pathname;
const browser = await chromium.launch();
const state = demoState();
state.pet.name = 'Lernie'; // Standardname des Maskottchens
state.cards.push({ id: 'cz1', deck: 'Erdkunde', q: 'Die Hauptstadt von Frankreich ist {{Paris}}.', a: 'Paris', box: 0, due: state.cards[0].due });

async function shoot(url, w, h, scale, steps, extra = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: scale });
  const page = await ctx.newPage();
  await page.route(u => !u.href.startsWith(BASE), r => r.abort()); // nichts aus dem Netz
  await page.clock.install({ time: new Date(NOW) });
  await page.addInitScript(([s, k]) => {
    if (!sessionStorage.getItem('demo')) {
      localStorage.clear(); localStorage.setItem('lernapp', s); localStorage.setItem('lernwerk-intro', '1');
      if (k) localStorage.setItem('lernwerk-kurse', k);
      sessionStorage.setItem('demo', '1');
    }
    document.addEventListener('DOMContentLoaded', () => {
      const st = document.createElement('style');
      st.textContent = '*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}::-webkit-scrollbar{display:none}html{scrollbar-width:none}.toast{display:none!important}';
      document.head.appendChild(st);
    });
  }, [JSON.stringify({ ...state, ...extra }), extra.kurse ? JSON.stringify({ lang: 'de', name: 'Mila', kurse: extra.kurse }) : '']);
  await page.goto(BASE + url);
  await page.evaluate(() => document.fonts.ready);
  page.setDefaultTimeout(3000);
  for (const [name, fn] of steps) {
    try { await fn(page); } catch (e) { console.log('FEHLER', name, e.message.split('\n')[0]); continue; }
    await page.waitForTimeout(250);
    await page.screenshot({ path: OUT + name + '.png' });
    console.log('ok', name);
  }
  await ctx.close();
}
const top = p => p.evaluate(() => window.scrollTo(0, 0));
const to = (p, sel, off = 90) => p.evaluate(([s, o]) => { const e = document.querySelector(s); window.scrollTo(0, e.getBoundingClientRect().top + scrollY - o); }, [sel, off]);

await shoot('app.html', 1280, 800, 2, [
  ['01-heute', async p => {}],
  ['02-karten-lernen', async p => { await p.click('#tab-cards'); await p.click('[data-a=startStudy]'); await p.click('#showBtn'); }],
  ['03-quiz-duell', async p => { await p.click('[data-a=stopStudy]'); await p.click('#tab-quiz'); }],
  ['04-probepruefung', async p => {
    await p.click('#ueb-pp'); await p.selectOption('#ppMin', '20'); await p.click('#ppStart');
    for (let i = 0; i < 2; i++) { if (await p.$('#pp-opt-1')) await p.click('#pp-opt-1'); else if (await p.$('#pp-tf-yes')) await p.click('#pp-tf-yes'); else await p.fill('#ppType', 'merci'); await p.click('#ppNext'); }
    await top(p);
  }],
  ['05-probepruefung-ergebnis', async p => {
    for (let i = 0; i < 10; i++) { if (await p.$('#pp-opt-0')) await p.click('#pp-opt-0'); else if (await p.$('#pp-tf-yes')) await p.click('#pp-tf-yes'); if (await p.$('#ppNext')) await p.click('#ppNext'); }
    await p.click('#ppSubmit'); await p.click('#ppSubmitYes'); await top(p);
  }],
  ['06-vokabeln', async p => { await p.click('#ueb-vok'); await p.click('#vt-essen'); await p.click('#vkGoMatch'); await p.click('#m-l-0'); await top(p); }],
  ['07-arbeitsblatt', async p => { await p.click('#vkBack'); await p.click('#ueb-ab'); await p.selectOption('#abSrc', 'vok'); await to(p, '.ab-preview', 140); }],
  ['08-formeln', async p => { await p.click('#tab-wissen'); await top(p); }],
  ['09-periodensystem', async p => { await p.click('#wissP'); await p.click('#el-8'); await top(p); }],
  ['10-labor-stromkreis', async p => { await p.click('#wissL'); await p.click('#lm-parallel'); await top(p); }],
  ['11-labor-funktionen', async p => { await p.click('#lk-fn'); await p.click('#lf-quad'); await top(p); }],
  ['12-labor-reaktionen', async p => { await p.click('#lk-chem'); await p.selectOption('#labRx', '2'); await p.click('[data-a=labSol]'); await top(p); }],
  ['13-notizen-cornell', async p => { await p.click('#tab-notes'); await top(p); }],
  ['14-hefte', async p => { await p.click('#tab-hefte'); await top(p); }],
  ['15-mindmap', async p => { await p.click('#tab-map'); await top(p); }],
  ['16-pruefung-noten', async p => { await p.click('#tab-exam'); await top(p); }],
  ['17-kalender', async p => { await p.click('#tab-cal'); await top(p); }],
  ['18-fortschritt-erfolge', async p => { await p.click('#tab-prog'); await to(p, '.badges', 120).catch(() => top(p)); }],
  ['19-fokus', async p => { await p.click('#tab-focus'); await top(p); }],
  ['20-lesen-sehen', async p => { await p.click('#tab-today'); await p.click('details.settings summary'); await to(p, '.a11y-box', 200); }],
  ['21-duell-qr', async p => {
    await p.click('#tab-quiz'); await p.click('#ueb-quiz'); await p.click('#duelStart');
    for (let i = 0; i < 10; i++) { await p.click('#quiz-opt-0'); await p.click('#nextQ'); }
    await top(p);
  }]
]);
// Arabisch (von rechts nach links) und Handy
await shoot('app.html', 1280, 800, 2, [['22-arabisch', async p => {}]], { lang: 'ar' });
await shoot('app.html', 390, 844, 3, [
  ['23-handy-heute', async p => {}],
  ['24-handy-ueben', async p => { await p.click('#tab-quiz'); await p.click('#ueb-vok'); }]
]);
// Kurs-Seite
await shoot('kurse/', 1280, 800, 2, [
  ['25-kurse', async p => {}],
  ['26-kurs-lektion', async p => { await p.click('#kurs-zelle'); await p.locator('a[href*="zelle"], [data-a]').first().waitFor(); const b = await p.$('#lesson-0, [id^=lesson]'); if (b) await b.click(); await top(p); }]
], { kurse: { prozent: { l: [0, 1, 2, 3], best: 90, cert: '2026-03-10' }, zelle: { l: [0], best: 0 } } });
await browser.close();
