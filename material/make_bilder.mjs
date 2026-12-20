// Bildschirmfotos für die Website und die Dokumentation – immer aus der aktuellen App, mit erfundenen Demo-Daten:
//   start/heute.jpg, start/karten.jpg, start/kurse.jpg   (Startseite lernwerk-fwspf.de)
//   docs/readme/heute.jpg                                 (README)
//   docs/screenshots/*.png                                (Dokumentation)
// Die Versionsnummer unten in der App wird ausgeblendet, damit die Bilder bei einer neuen Version nicht veralten.
// Kein Server nötig: die Dateien werden direkt geöffnet, Anfragen ins Netz werden blockiert.
// Aufruf: node material/make_bilder.mjs
import { createRequire } from 'module';
import { mkdirSync } from 'fs';
import { pathToFileURL } from 'url';
import path from 'path';
import { demoState, NOW } from '../video/demo-state.mjs';
import { ROOT } from './fakten.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const url = f => pathToFileURL(path.join(ROOT, f)).href;
const KURSE_DEMO = JSON.stringify({ lang: 'de', kurse: { prozent: { l: [0, 1, 2, 3], best: 90, cert: null }, zelle: { l: [0, 1], best: 0, cert: null } } });
const HIDE = '*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}' +
  '::-webkit-scrollbar{display:none}html{scrollbar-width:none}.toast{display:none!important}footer .privacy{visibility:hidden!important}';

const browser = await chromium.launch();
async function shoot(file, { w, h, scale = 1, theme = 'light' }, steps) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: scale, colorScheme: theme });
  const page = await ctx.newPage();
  await page.route(/^(?!file:|data:)/, r => r.abort()); // nichts aus dem Netz
  await page.clock.install({ time: new Date(NOW) });
  await page.addInitScript(([s, k, css]) => {
    if (!sessionStorage.getItem('demo')) {
      localStorage.clear(); localStorage.setItem('lernapp', s); localStorage.setItem('lernwerk-intro', '1'); localStorage.setItem('lernwerk-kurse', k);
      sessionStorage.setItem('demo', '1');
    }
    document.addEventListener('DOMContentLoaded', () => { const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); });
  }, [JSON.stringify({ ...demoState(), theme: 'auto' }), KURSE_DEMO, HIDE]);
  await page.goto(url(file));
  await page.evaluate(() => document.fonts.ready);
  for (const [out, fn, opt = {}] of steps) {
    await fn(page);
    await page.clock.runFor(400);
    const dest = path.join(ROOT, out);
    mkdirSync(path.dirname(dest), { recursive: true });
    await page.screenshot(out.endsWith('.jpg') ? { path: dest, type: 'jpeg', quality: 82, ...opt } : { path: dest, ...opt });
    console.log('fertig:', out);
  }
  await ctx.close();
}
const top = p => p.evaluate(() => window.scrollTo(0, 0));

// Website: Startseite „Heute“ und Karten lernen (dunkles Design, wie die gewählte Startseite)
await shoot('app.html', { w: 1280, h: 800, scale: 1.25, theme: 'dark' }, [['start/heute.jpg', async () => {}]]);
await shoot('app.html', { w: 960, h: 600, scale: 1.25, theme: 'dark' }, [
  ['start/karten.jpg', async p => { await p.click('#tab-cards'); await p.click('[data-a=startStudy]'); await p.click('#showBtn'); await top(p); }]]);
await shoot('kurse/index.html', { w: 960, h: 600, scale: 1.25 }, [['start/kurse.jpg', async () => {}]]);
// README
await shoot('app.html', { w: 1280, h: 800, theme: 'dark' }, [['docs/readme/heute.jpg', async () => {}]]);
// Dokumentation
await shoot('app.html', { w: 1280, h: 800 }, [
  ['docs/screenshots/desk-today.png', async () => {}],
  ['docs/screenshots/desk-study.png', async p => { await p.click('#tab-cards'); await p.click('[data-a=startStudy]'); await p.click('#showBtn'); }],
  ['docs/screenshots/desk-quiz.png', async p => { await p.click('[data-a=stopStudy]'); await p.click('#tab-quiz'); await top(p); }],
  ['docs/screenshots/desk-plan.png', async p => { await p.click('#tab-plan'); await top(p); }],
  ['docs/screenshots/desk-prog.png', async p => { await p.click('#tab-prog'); await top(p); }],
  ['docs/screenshots/desk-focus.png', async p => { await p.click('#tab-focus'); await top(p); }]]);
await shoot('app.html', { w: 1280, h: 800, theme: 'dark' }, [['docs/screenshots/desk-dark.png', async () => {}]]);
await shoot('app.html', { w: 390, h: 844, scale: 1, theme: 'dark' }, [['docs/screenshots/mob-today.png', async () => {}, { fullPage: true }]]);
await browser.close();
