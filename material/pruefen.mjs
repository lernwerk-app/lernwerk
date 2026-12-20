// Prüft LernWerk automatisch und schreibt die Ergebnisse nach material/build/pruefung.json.
// Daraus baut make_material.mjs den Qualitätsbericht.
// Aufruf: node material/pruefen.mjs   (braucht Playwright mit Chromium und: npm i -D axe-core)
import { createRequire } from 'module';
import { execFileSync } from 'child_process';
import { readFileSync, writeFileSync, mkdirSync, statSync } from 'fs';
import { gzipSync } from 'zlib';
import { fileURLToPath, pathToFileURL } from 'url';
import path from 'path';
import { demoState, NOW } from '../video/demo-state.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const AXE = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'material/build');
mkdirSync(OUT, { recursive: true });
const APP = pathToFileURL(path.join(ROOT, 'app.html')).href;
const r = { date: new Date().toISOString().slice(0, 10) };

// 1. Automatische Tests (npm test)
{
  let out = '';
  try { out = execFileSync('npm', ['test', '--silent'], { cwd: ROOT, encoding: 'utf8' }); } catch (e) { out = e.stdout || ''; }
  const num = k => Number((new RegExp('^# ' + k + ' (\\d+)', 'm').exec(out) || [])[1] || 0);
  r.tests = { pass: num('pass'), fail: num('fail'), suites: readFileSync(path.join(ROOT, 'package.json'), 'utf8').includes('tests/*.test.js') ? 'tests/*.test.js' : '' };
}

// 2. Größe der App-Dateien
const FILES = ['app.html', 'index.html', 'logic.js', 'qr.js', 'hefte.js', 'samples.js', 'sw.js', 'manifest.webmanifest', 'fonts/syne-700.woff2'];
r.size = FILES.map(f => { const b = readFileSync(path.join(ROOT, f)); return { f, kb: b.length / 1024, gz: gzipSync(b).length / 1024 }; });

// 3. Browser: Barrierefreiheit (axe-core, WCAG 2.2 A/AA), Ladezeit, Netz, Speicher
const state = demoState();
state.grades = [{ id: 'g1', sub: 'Mathe', n: 2, w: 2 }, { id: 'g2', sub: 'Mathe', n: 2.75, w: 1 }, { id: 'g3', sub: 'Französisch', n: 1.75, w: 2 }];
state.cards.push({ id: 'cz1', deck: 'Erdkunde', q: 'Die Hauptstadt von Frankreich ist {{Paris}}.', a: 'Paris', box: 0, due: state.cards[0].due, img: '', points: [], expl: null });
const VIEWS = ['today', 'cards', 'quiz', 'notes', 'hefte', 'map', 'exam', 'plan', 'cal', 'prog', 'focus'];
const browser = await chromium.launch();
r.a11y = { runs: 0, views: [], violations: {} };
r.targets = { small: [], min: { Handy: 44, Computer: 24 } };
r.net = { external: [] };
// Handy = Touch (Ziel 44 px), Computer = Maus (WCAG 2.2 AA 2.5.8: mind. 24 px)
for (const [w, h, label, touch, MIN] of [[1280, 860, 'Computer', false, 24], [390, 844, 'Handy', true, 44]]) {
  for (const theme of ['light', 'dark']) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: theme, hasTouch: touch, isMobile: touch });
    const page = await ctx.newPage();
    page.on('request', q => { if (!q.url().startsWith('file:') && !q.url().startsWith('data:')) r.net.external.push(q.url()); });
    await page.clock.install({ time: new Date(NOW) });
    await page.addInitScript(s => { if (!sessionStorage.getItem('x')) { localStorage.clear(); localStorage.setItem('lernapp', s); localStorage.setItem('lernwerk-intro', '1'); sessionStorage.setItem('x', '1'); } }, JSON.stringify(state));
    await page.goto(APP);
    const audit = async name => {
      await page.addScriptTag({ content: AXE });
      const res = await page.evaluate(async () => {
        const out = await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } });
        return out.violations.map(v => ({ id: v.id, impact: v.impact, help: v.help, n: v.nodes.length, where: v.nodes.slice(0, 3).map(x => x.target.join(' ')) }));
      });
      r.a11y.runs++;
      if (!r.a11y.views.includes(name)) r.a11y.views.push(name);
      for (const v of res) {
        const k = v.id;
        r.a11y.violations[k] = r.a11y.violations[k] || { ...v, n: 0, in: [] };
        r.a11y.violations[k].n += v.n;
        r.a11y.violations[k].in.push(`${name} (${label}, ${theme === 'dark' ? 'dunkel' : 'hell'})`);
      }
      // Tipp-Ziele: sichtbare Knöpfe/Felder kleiner als MIN × MIN px (Text-Links im Fließtext zählen nicht)
      const small = await page.evaluate(MIN => [...document.querySelectorAll('button, [role=tab], select, input:not([type=hidden]), summary, label.btn')]
        .filter(e => { const b = e.getBoundingClientRect(); const cs = getComputedStyle(e); return b.width > 0 && b.height > 0 && cs.visibility !== 'hidden' && (b.width < MIN || b.height < MIN) && !(e.type === 'radio' || e.type === 'checkbox' || e.type === 'file'); })
        .map(e => (e.className ? '.' + String(e.className).split(' ')[0] : e.tagName.toLowerCase()) + ' ' + Math.round(e.getBoundingClientRect().width) + '×' + Math.round(e.getBoundingClientRect().height)), MIN);
      for (const s of small) r.targets.small.push(`${name} · ${label}: ${s}`);
    };
    for (const v of VIEWS) { await page.click('#tab-' + v); await page.clock.runFor(300); await audit(v); }
    await page.click('#searchBtn'); await page.fill('#gsInput', 'zelle'); await audit('Suche');
    await page.keyboard.press('Escape');
    await page.click('#tab-today'); await page.evaluate(() => { introStep = 0; render(); }); await audit('Einführung');
    await ctx.close();
  }
}
// Ladezeit (gedrosselte CPU wie ein einfaches Handy, 4× langsamer)
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await page.addInitScript(s => { localStorage.setItem('lernapp', s); localStorage.setItem('lernwerk-intro', '1'); }, JSON.stringify(state));
  const times = [];
  for (let i = 0; i < 5; i++) {
    await page.goto(APP);
    times.push(await page.evaluate(() => {
      const n = performance.getEntriesByType('navigation')[0];
      const fcp = performance.getEntriesByName('first-contentful-paint')[0];
      return { dcl: n.domContentLoadedEventEnd, load: n.loadEventEnd, fcp: fcp ? fcp.startTime : null };
    }));
  }
  const med = k => times.map(t => t[k]).sort((a, b) => a - b)[2];
  r.speed = { dcl: med('dcl'), load: med('load'), fcp: med('fcp'), cpu: 4 };
  r.storage = await page.evaluate(() => ({ cookies: document.cookie.length, keys: Object.keys(localStorage) }));
  await ctx.close();
}
// Offline: Seite über eine nachgebildete Adresse laden (Playwright liefert die Dateien von der Festplatte,
// kein Server nötig), Service Worker abwarten, Netz abschalten, neu laden.
{
  const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.jpg': 'image/jpeg', '.css': 'text/css', '.pdf': 'application/pdf', '.vtt': 'text/vtt' };
  const BASE = 'http://localhost:8799/';
  const ctx = await browser.newContext({ serviceWorkers: 'allow' });
  await ctx.route(BASE + '**', q => {
    // Ordner-Adressen (kurse/, lehrer/ …) liefern wie GitHub Pages ihre index.html
    let f = decodeURIComponent(new URL(q.request().url()).pathname.replace(/^\//, '')) || 'app.html';
    if (f.endsWith('/')) f += 'index.html';
    const file = path.join(ROOT, f);
    let body = null;
    try { if (file.startsWith(ROOT)) body = readFileSync(file); } catch (e) { /* fehlt */ }
    return body ? q.fulfill({ status: 200, body, contentType: TYPES[path.extname(f)] || 'application/octet-stream' }) : q.fulfill({ status: 404, body: '' });
  });
  const page = await ctx.newPage();
  await page.goto(BASE);
  await page.evaluate(() => Promise.race([navigator.serviceWorker.ready, new Promise((_, nein) => setTimeout(() => nein(new Error('Service Worker nicht bereit')), 60000))]));
  await page.reload();
  await page.waitForTimeout(800);
  const tabs = await page.locator('.tab').count();
  const cache = await page.evaluate(async () => (await caches.keys()).join(', '));
  await ctx.setOffline(true);
  await ctx.unroute(BASE + '**');
  let ok = false;
  try { await page.reload(); ok = (await page.locator('.tab').count()) === tabs && tabs > 0; } catch (e) { ok = false; }
  r.offline = { ok, cache };
  await ctx.close();
}
await browser.close();
// Installierbar? (Manifest)
const mf = JSON.parse(readFileSync(path.join(ROOT, 'manifest.webmanifest'), 'utf8'));
r.manifest = { name: mf.name, display: mf.display, icons: (mf.icons || []).map(i => i.sizes), start: mf.start_url };
// Inhalt der App-Datei: keine fremden Adressen für Skripte, Schriften, Stile?
const html = readFileSync(path.join(ROOT, 'app.html'), 'utf8');
r.net.srcExternal = [...html.matchAll(/(?:src|href)=["'](https?:\/\/[^"']+)/g)].map(m => m[1]).filter(u => !u.includes('lernwerk-app.github.io') && !u.includes('lernwerk-fwspf.de'));
r.net.fetchCalls = (html.match(/\bfetch\(|XMLHttpRequest|sendBeacon|new WebSocket/g) || []).length;
writeFileSync(path.join(OUT, 'pruefung.json'), JSON.stringify(r, null, 2));
console.log(JSON.stringify({ tests: r.tests, a11yRuns: r.a11y.runs, violations: Object.values(r.a11y.violations).map(v => [v.id, v.impact, v.n, v.in.length]), small: r.targets.small.length, speed: r.speed, external: r.net.external.length, srcExternal: r.net.srcExternal, fetch: r.net.fetchCalls, storage: r.storage }, null, 1));
