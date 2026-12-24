// Gemeinsame Bausteine für die Social-Media-Beiträge (make_post3.mjs, make_posts.mjs):
// Stil der App (Schriften, Farben, Pillen, Knöpfe), Lernie, App-Bilder im Handy-Format und
// machVideo(): Hochformat-Video aus Szenen mit Sprecher (Piper „Thorsten“, lokal), Untertiteln und selbst erzeugter Musik.
// Alles lokal, nichts aus dem Netz.
import { createRequire } from 'module';
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'fs';
import { execFileSync } from 'child_process';
import { pathToFileURL } from 'url';
import path from 'path';
import { ROOT } from './fakten.mjs';
import { lernie } from './lernie-figur.mjs';
import { demoState, NOW } from '../video/demo-state.mjs';

const require = createRequire(import.meta.url);
export const { chromium } = require('playwright');
const b64 = f => readFileSync(path.join(ROOT, 'fonts', f)).toString('base64');
export const RED = '#E2001A', INK = '#1C1B1A', BG = '#F5F4F2', MUTED = '#6B6966', LINE = '#E7E4E0';
export const SHOP = 'lernwerk-merch.myspreadshop.de', SITE = 'lernwerk-fwspf.de';
export const CSS = `@font-face { font-family: 'Syne'; src: url(data:font/woff2;base64,${b64('syne-700.woff2')}) format('woff2'); font-weight: 700; }
  @font-face { font-family: 'Inter'; src: url(data:font/woff2;base64,${b64('inter-semibold.woff2')}) format('woff2'); font-weight: 600; }
  * { margin: 0; padding: 0; box-sizing: border-box; } body { overflow: hidden; color: ${INK}; font-family: 'Inter'; font-weight: 600; }
  .syne { font-family: 'Syne'; font-weight: 700; } .muted { color: ${MUTED}; } b.r { color: ${RED}; }
  .pill { display: inline-flex; align-items: center; gap: .55em; border-radius: 99px; padding: .45em 1em; border: 2px solid; }
  .pill::before { content: ''; width: .45em; height: .45em; border-radius: 50%; background: currentColor; }
  .card { background: #fff; border: 2px solid ${LINE}; border-radius: 36px; box-shadow: 0 2px 4px rgba(28,27,26,.05), 0 18px 50px rgba(28,27,26,.07); }
  .btn { display: inline-flex; align-items: center; gap: .6em; background: ${RED}; color: #fff; border-radius: 99px; padding: .6em 1.3em; box-shadow: 0 10px 30px rgba(226,0,26,.3); }
  .btn::before { content: ''; border-left: .62em solid #fff; border-top: .38em solid transparent; border-bottom: .38em solid transparent; }`;
export const PILLE = { red: 'background:#FCE3E6;color:#D10018;border-color:#F5B5BE', blue: 'background:#E5EEF8;color:#33689E;border-color:#BCD3EC',
  green: 'background:#E2EFE5;color:#2E6A3E;border-color:#B5D6BE', yellow: 'background:#FFF7A3;color:#7A6C00;border-color:#E8D800',
  peach: 'background:#FDE6DA;color:#9C4520;border-color:#F3B897', weiss: 'color:#fff;border-color:rgba(255,255,255,.6);background:rgba(255,255,255,.12)' };
export const pille = (t, farbe, size = 32) => `<span class="pill" style="font-size:${size}px;${PILLE[farbe]}">${t}</span>`;
export const LOGO = (s, bg = RED, fg = '#fff') => `<svg viewBox="0 0 512 512" width="${s}" height="${s}"><rect width="512" height="512" rx="96" fill="${bg}"/><path d="M176 112h64v232h120v56H176z" fill="${fg}"/></svg>`;
export const fig = (o, s) => `<svg viewBox="2 2 116 116" width="${s}" height="${s}">${lernie(o)}</svg>`;
export const BIRNE = `<g transform="translate(82 22)"><circle r="6.5" fill="#FFEC00" stroke="${INK}" stroke-width="1.6"/><rect x="-3" y="6" width="6" height="4" rx="1" fill="${INK}"/><path d="M-12 -4h-4M12 -4h4M0 -12v-4M-9 -11l-3-3M9 -11l3-3" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/></g>`;
export const FRAGE = `<text x="93" y="36" font-family="Syne" font-weight="700" font-size="22" fill="${INK}">?</text>`;
export const mot = n => 'data:image/png;base64,' + readFileSync(path.join(ROOT, 'material/merch/motive', n + '.png')).toString('base64');

// Karussell-Rahmen 4:5 mit Fußzeile
export const SL = (inner, n, von, bg = BG) => `<div style="width:1080px;height:1350px;background:${bg};position:relative;overflow:hidden">${inner}
  <div style="position:absolute;left:80px;right:80px;bottom:56px;display:flex;justify-content:space-between;align-items:center">
  <div style="display:flex;align-items:center;gap:14px;font:700 34px 'Syne'">${LOGO(50)}LernWerk</div><span style="font-size:28px;color:${MUTED}">${n} / ${von}</span></div></div>`;
export const kopf = (p, farbe, titel, sub, size = 84) => `<div style="position:absolute;left:80px;right:80px;top:80px">${pille(p, farbe, 30)}
  <div class="syne" style="font-size:${size}px;line-height:1.04;margin-top:28px">${titel}</div>${sub ? `<div style="font-size:38px;line-height:1.35;color:${MUTED};margin-top:20px">${sub}</div>` : ''}</div>`;
export const rot = inner => `<div style="width:1080px;height:1350px;background:${RED};color:#fff;position:relative;overflow:hidden;padding:110px 90px">${inner}</div>`;
export const hoch = (inner, bg = BG) => `<div style="width:1080px;height:1920px;background:${bg};position:relative;overflow:hidden;${bg === RED ? 'color:#fff' : ''}">${inner}</div>`;

export async function bild(browser, file, w, h, body) {
  const p = await browser.newPage({ viewport: { width: w, height: h } });
  await p.route(/^(?!data:|about:)/, r => r.abort());
  await p.setContent(`<!DOCTYPE html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body>${body}</body></html>`);
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: file });
  await p.close();
}

// App-Bild im Handy-Format (Demo-Daten, hell, Versionsnummer ausgeblendet) als data:-URL
const HIDE = '*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}' +
  '::-webkit-scrollbar{display:none}html{scrollbar-width:none}.toast{display:none!important}footer .privacy{visibility:hidden!important}';
export async function handy(browser, file, fn = async () => {}, theme = 'light') {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2.5, colorScheme: theme, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  await page.route(/^(?!file:|data:)/, r => r.abort());
  await page.clock.install({ time: new Date(NOW) });
  const KURSE_DEMO = JSON.stringify({ lang: 'de', kurse: { prozent: { l: [0, 1, 2, 3], best: 90, cert: null }, zelle: { l: [0, 1], best: 0, cert: null } } });
  await page.addInitScript(([st, k, css]) => {
    if (!sessionStorage.getItem('demo')) { localStorage.clear(); localStorage.setItem('lernapp', st); localStorage.setItem('lernwerk-intro', '1'); localStorage.setItem('lernwerk-kurse', k); sessionStorage.setItem('demo', '1'); }
    document.addEventListener('DOMContentLoaded', () => { const e = document.createElement('style'); e.textContent = css; document.head.appendChild(e); });
  }, [JSON.stringify({ ...demoState(), theme }), KURSE_DEMO, HIDE]);
  await page.goto(pathToFileURL(path.join(ROOT, file)).href);
  await page.evaluate(() => document.fonts.ready);
  await fn(page); await page.clock.runFor(400); await page.evaluate(() => window.scrollTo(0, 0));
  const buf = await page.screenshot({ type: 'jpeg', quality: 90 });
  await ctx.close();
  return 'data:image/jpeg;base64,' + buf.toString('base64');
}
export const phone = (img, w = 420) => `<div style="width:${w}px;height:${w * 2.164}px;border-radius:${w / 8}px;overflow:hidden;box-shadow:0 30px 80px rgba(0,0,0,.25),0 0 0 ${w / 35}px #1c1b1a;background:#000">
  <img src="${img}" style="width:100%;height:100%;object-fit:cover;object-position:top;display:block"></div>`;

// ---------- Video ----------
// szenen: [{ html (1080×1920 ohne Untertitel), text (Untertitel), say (gesprochen; Standard = text), min (Mindestdauer s),
//            tick (Sekunden Countdown nach dem Satz), noCap (kein Untertitel), lang ('en' = englische Stimme) }]
const X = 0.35; // Überblendung
const MODEL = path.join(ROOT, 'video/voice/de_DE-thorsten-high.onnx'), MODEL_EN = path.join(ROOT, 'video/voice/en_GB-alba-medium.onnx');
const dauer = f => +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString();
const untertitel = t => `<div style="position:absolute;left:60px;right:60px;top:1500px;display:flex;justify-content:center">
  <div class="card" style="color:${INK};font-size:52px;line-height:1.28;padding:28px 42px;text-align:center;border-radius:30px">${t}</div></div>`;
export async function machVideo(browser, { szenen, out, seed = 1, tmp }) {
  rmSync(tmp, { recursive: true, force: true }); mkdirSync(tmp, { recursive: true });
  // lang: 'en' → englische Stimme (Piper „Alba“), sonst deutsch („Thorsten“)
  const job = szenen.map((s, i) => ({ text: (s.say ?? s.text ?? '').replace(/<[^>]+>/g, ''), file: path.join(tmp, `s${i}.wav`), en: s.lang === 'en' })).filter(j => j.text);
  for (const en of [false, true]) {
    const teil = job.filter(j => j.en === en); if (!teil.length) continue;
    writeFileSync(path.join(tmp, 'tts.json'), JSON.stringify(teil));
    execFileSync('python3', [path.join(ROOT, 'video/tts.py'), en ? MODEL_EN : MODEL, path.join(tmp, 'tts.json')], { stdio: 'ignore' });
  }
  let t = 0; const voice = [], ticks = [], D = [];
  for (const [i, s] of szenen.entries()) {
    const wav = path.join(tmp, `s${i}.wav`), hat = job.some(j => j.file === wav);
    const v = hat ? dauer(wav) : 0, start = t + (i ? X : 0) + .15;
    if (hat) voice.push({ t: start, file: wav });
    let d = Math.max(s.min || 0, v + .75 + (i ? X : 0));
    if (s.tick) { ticks.push([start + v + .25, start + v + .25 + s.tick]); d = Math.max(d, v + .55 + s.tick + (i ? X : 0)); }
    D.push(d); t += d - (i < szenen.length - 1 ? X : 0);
  }
  const LEN = D.reduce((a, b) => a + b, 0) - X * (D.length - 1);
  for (const [i, s] of szenen.entries())
    await bild(browser, path.join(tmp, `v${i}.png`), 1080, 1920, s.html.replace(/<\/div>\s*$/, '') + (s.noCap || !s.text ? '' : untertitel(s.text)) + '</div>');
  writeFileSync(path.join(tmp, 'ton.json'), JSON.stringify({ len: LEN, seed, voice, ticks }));
  execFileSync('python3', [path.join(ROOT, 'material/social_ton.py'), path.join(tmp, 'ton.json'), path.join(tmp, 'ton.wav')], { stdio: 'ignore' });
  const inp = [], fl = [];
  D.forEach((d, i) => {
    inp.push('-loop', '1', '-framerate', '30', '-t', d.toFixed(3), '-i', path.join(tmp, `v${i}.png`));
    const fr = Math.ceil(d * 30);
    fl.push(`[${i}:v]scale=1134:2016,zoompan=z='1+0.05*on/${fr}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1080x1920:fps=30,format=yuv420p[s${i}]`);
  });
  let last = 's0', off = D[0];
  for (let i = 1; i < D.length; i++) { fl.push(`[${last}][s${i}]xfade=transition=slideleft:duration=${X}:offset=${(off - X).toFixed(3)}[x${i}]`); last = `x${i}`; off += D[i] - X; }
  execFileSync('ffmpeg', ['-y', '-v', 'error', ...inp, '-i', path.join(tmp, 'ton.wav'), '-filter_complex', fl.join(';'),
    '-map', `[${last}]`, '-map', `${D.length}:a`, '-t', LEN.toFixed(3), '-c:v', 'libx264', '-crf', '21', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-r', '30',
    '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', out]);
  rmSync(tmp, { recursive: true, force: true });
  return LEN;
}
