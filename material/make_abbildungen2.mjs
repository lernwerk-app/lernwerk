// Zusätzliche Abbildungen für die schriftliche Arbeit: Lernie, Gerät wechseln, Ladeanzeige auf dem Handy.
// Start: Server im Projektordner auf Port 8765, dann  node material/make_abbildungen2.mjs
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
import { demoState, NOW } from '../video/demo-state.mjs';
const BASE = 'http://localhost:8765/';
const OUT = new URL('./build/abb/', import.meta.url).pathname;
const browser = await chromium.launch();
const state = demoState();
state.pet.name = 'Lernie';

async function ctxPage(w, h, scale) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: scale, serviceWorkers: 'block' });
  const page = await ctx.newPage();
  await page.clock.install({ time: new Date(NOW) });
  await page.addInitScript(s => {
    if (!sessionStorage.getItem('demo')) {
      localStorage.clear(); localStorage.setItem('lernapp', s); localStorage.setItem('lernwerk-intro', '1');
      sessionStorage.setItem('demo', '1');
    }
    document.addEventListener('DOMContentLoaded', () => {
      const st = document.createElement('style');
      st.textContent = '*,*::before,*::after{animation:none!important;transition:none!important}::-webkit-scrollbar{display:none}html{scrollbar-width:none}.toast{display:none!important}';
      document.head.appendChild(st);
    });
  }, JSON.stringify(state));
  return { ctx, page };
}

if (!process.env.NUR29) {
// 27: Lernie im Bereich „Fortschritt“, 28: Gerät wechseln per QR-Code
{
  const { ctx, page } = await ctxPage(1280, 800, 2);
  await page.route(u => !u.href.startsWith(BASE), r => r.abort());
  await page.goto(BASE); await page.evaluate(() => document.fonts.ready);
  // Wachstumsstufen nebeneinander, gezeichnet mit petSvg() aus der App
  await page.evaluate(() => {
    const box = document.createElement('div'); box.id = 'stufen';
    box.style.cssText = 'position:fixed;inset:0;z-index:9999;background:#fff;display:flex;align-items:center;justify-content:center;gap:40px;font:600 20px system-ui';
    box.innerHTML = [[1, 'Baby (ab Level 1)'], [3, 'Teen (ab Level 3)'], [6, 'Pro (ab Level 6)'], [10, 'Legend (ab Level 10)']]
      .map(([l, n]) => `<div style="text-align:center">${petSvg(0, l, 'happy', 200, n)}<div style="margin-top:8px">${n}</div></div>`).join('');
    document.body.appendChild(box);
  });
  await page.waitForTimeout(300); await page.screenshot({ path: OUT + '27-lernie.png', clip: { x: 0, y: 220, width: 1280, height: 360 } }); console.log('ok 27');
  await page.evaluate(() => document.getElementById('stufen').remove());
  await page.click('#syncBtn'); await page.waitForTimeout(1500);
  await page.evaluate(() => scrollTo(0, 0)); await page.screenshot({ path: OUT + '28-geraet-wechseln.png' }); console.log('ok 28');
  await ctx.close();
}
}
// 29: Ladeanzeige bei sehr langsamem Internet (Skripte kommen nicht an), nach 12 Sekunden mit „Neu laden“
{
  const { ctx, page } = await ctxPage(390, 844, 3);
  await page.route(u => !u.href.startsWith(BASE), r => r.abort());
  await page.route(/\.js(\?|$)/, () => {}); // Antwort bleibt aus
  await page.goto(BASE, { waitUntil: 'commit' }); await page.waitForSelector('#boot');
  await page.clock.runFor(13000); await page.waitForTimeout(500);
  await page.screenshot({ path: OUT + '29-handy-laden.png' }); console.log('ok 29');
  await ctx.close();
}
await browser.close();
