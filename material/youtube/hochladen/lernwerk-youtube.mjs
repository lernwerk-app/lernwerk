// LernWerk → YouTube: trägt für alle Erklärvideos Titel, Beschreibung, Tags, Vorschaubild, Playlist,
// Veröffentlichungstermin und (auf Wunsch) Untertitel ein – über die offizielle YouTube-Data-API.
// Läuft nur auf dem eigenen Computer (Node.js 18 oder neuer), ohne Zusatzpakete.
// Wird von material/make_youtube.mjs nach material/youtube/hochladen/lernwerk-youtube.mjs kopiert.
//
// Benötigt im selben Ordner:  daten.json (vom Generator), client_secret*.json (aus der Google Cloud Console)
// Legt an:                    token.json (Anmeldung, geheim halten!), stand.json (was schon erledigt ist)
//
// Aufruf:
//   node lernwerk-youtube.mjs --probe                 nur anzeigen, was passieren würde (ohne Internet, ohne Anmeldung)
//   node lernwerk-youtube.mjs                         Videos, die schon in YouTube Studio hochgeladen sind, ausfüllen
//   node lernwerk-youtube.mjs --start 2027-01-10 --uhrzeit 16:00    erster Sonntag und Uhrzeit des Wochenplans
//   node lernwerk-youtube.mjs --untertitel            zusätzlich Untertitel DE/EN/FR hochladen (verbraucht viel Kontingent)
//   node lernwerk-youtube.mjs --hochladen <ordner>    fehlende Videos selbst hochladen (Ordner mit prozent-1.mp4 …)
//
// Wichtig: Videos, die über eine nicht geprüfte API hochgeladen werden, sperrt YouTube als „privat“.
// Darum ist der empfohlene Weg: Videos in YouTube Studio hineinziehen (geht schnell) – dieses Programm füllt den Rest aus.
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'fs';
import { createServer } from 'http';
import { spawn } from 'child_process';
import { createHash, randomBytes } from 'crypto';
import path from 'path';
import { fileURLToPath } from 'url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const API = process.env.LW_YT_API || 'https://www.googleapis.com';
const AUTH = process.env.LW_YT_AUTH || 'https://accounts.google.com/o/oauth2/v2/auth';
const TOKEN = process.env.LW_YT_TOKEN || 'https://oauth2.googleapis.com/token';
const SCOPES = 'https://www.googleapis.com/auth/youtube.force-ssl https://www.googleapis.com/auth/youtube.upload';

// ---------- Argumente ----------
const argv = process.argv.slice(2);
const opt = n => argv.includes('--' + n);
const val = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : d; };
const naechsterSonntag = () => { const d = new Date(); d.setDate(d.getDate() + ((7 - d.getDay()) % 7 || 7)); return d.toISOString().slice(0, 10); };
const UPLOAD_DIR = val('hochladen', null);

function fail(msg) { console.error('\n✖ ' + msg + '\n'); process.exit(1); }
const daten = JSON.parse(readFileSync(path.join(DIR, 'daten.json'), 'utf8'));
const STAND_FILE = path.join(DIR, 'stand.json');
const stand = existsSync(STAND_FILE) ? JSON.parse(readFileSync(STAND_FILE, 'utf8')) : { videos: {}, playlists: {} };
const speichern = () => writeFileSync(STAND_FILE, JSON.stringify(stand, null, 1));
// Startdatum und Uhrzeit merken, damit spätere Läufe denselben Wochenplan benutzen
const START = val('start', stand.start || naechsterSonntag()), UHR = val('uhrzeit', stand.uhrzeit || '16:00');
if (!/^\d{4}-\d{2}-\d{2}$/.test(START) || !/^\d{1,2}:\d{2}$/.test(UHR)) fail('--start ГГГГ-ММ-ДД и --uhrzeit ЧЧ:ММ, например --start 2027-01-10 --uhrzeit 16:00');

// Termin in deutscher Zeit (Sommer-/Winterzeit richtig) → ISO-Zeit in UTC
function berlin(datum, uhr, plusMin) {
  const [y, m, d] = datum.split('-').map(Number), [h, mi] = uhr.split(':').map(Number);
  const guess = Date.UTC(y, m - 1, d, h, mi + plusMin);
  const off = new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Berlin', timeZoneName: 'longOffset' }).formatToParts(new Date(guess)).find(p => p.type === 'timeZoneName').value;
  const mm = off.match(/([+-])(\d{2}):?(\d{2})?/);
  const minuten = mm ? (mm[1] === '-' ? -1 : 1) * (+mm[2] * 60 + +(mm[3] || 0)) : 0;
  return new Date(guess - minuten * 60000);
}
const termin = v => { const d = new Date(START + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + (v.woche - 1) * 7); return berlin(d.toISOString().slice(0, 10), UHR, v.teil - 1); };
const zeigeZeit = d => d.toLocaleString('de-DE', { timeZone: 'Europe/Berlin', weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const videos = [...daten.videos].sort((a, b) => a.woche - b.woche || a.teil - b.teil);

// ---------- Probelauf ----------
if (opt('probe')) {
  console.log(`\nПРОБНЫЙ ЗАПУСК — ничего не отправляется.\nВидео: ${videos.length}, плейлистов: ${daten.playlists.length}. Первая публикация: ${zeigeZeit(termin(videos[0]))}\n`);
  for (const v of videos) console.log(`${(stand.videos[v.name]?.fertig ? '✓' : ' ')} нед.${String(v.woche).padStart(2)}  ${zeigeZeit(termin(v))}  ${v.name.padEnd(16)} ${v.titel}`);
  const cs = readdirSync(DIR).find(f => /^client_secret.*\.json$/.test(f));
  console.log(`\nclient_secret: ${cs ? 'найден (' + cs + ')' : 'НЕ найден — см. инструкцию, шаг «Ключ Google»'}`);
  if (UPLOAD_DIR) { const fehlt = videos.filter(v => !existsSync(path.join(UPLOAD_DIR, v.name + '.mp4'))); console.log(`Папка с видео: ${fehlt.length ? 'нет ' + fehlt.length + ' файлов, например ' + fehlt[0].name + '.mp4' : 'все ' + videos.length + ' файлов на месте'}`); }
  process.exit(0);
}

// ---------- Anmeldung (OAuth für Desktop-Apps, Rückleitung an 127.0.0.1) ----------
const csFile = readdirSync(DIR).find(f => /^client_secret.*\.json$/.test(f));
if (!csFile) fail('Нет файла client_secret….json в этой папке. Скачай его в Google Cloud (см. инструкцию) и положи сюда.');
const cs = JSON.parse(readFileSync(path.join(DIR, csFile), 'utf8')).installed;
if (!cs?.client_id) fail(`${csFile}: это не ключ типа «Desktop-App». Создай клиент OAuth с типом «Desktop-App».`);
const TOKEN_FILE = path.join(DIR, 'token.json');
let token = existsSync(TOKEN_FILE) ? JSON.parse(readFileSync(TOKEN_FILE, 'utf8')) : null;

async function tokenHolen(body) {
  const r = await fetch(TOKEN, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ client_id: cs.client_id, client_secret: cs.client_secret, ...body }) });
  const j = await r.json();
  if (!r.ok) throw new Error('Вход не удался: ' + (j.error_description || j.error || r.status));
  token = { ...token, ...j, ablauf: Date.now() + (j.expires_in - 60) * 1000 };
  writeFileSync(TOKEN_FILE, JSON.stringify(token));
}
function browserOeffnen(url) {
  const [cmd, args] = process.platform === 'win32' ? ['cmd', ['/c', 'start', '""', url.replace(/&/g, '^&')]] : [process.platform === 'darwin' ? 'open' : 'xdg-open', [url]];
  try { const c = spawn(cmd, args, { stdio: 'ignore', detached: true }); c.on('error', () => {}); c.unref(); } catch { /* Link steht ja auch im Fenster */ }
}
async function anmelden() {
  const verifier = randomBytes(32).toString('base64url');
  const challenge = createHash('sha256').update(verifier).digest('base64url');
  const state = randomBytes(12).toString('hex');
  const { code, redirect } = await new Promise((resolve, reject) => {
    const srv = createServer((req, res) => {
      const u = new URL(req.url, 'http://127.0.0.1');
      if (u.pathname !== '/') { res.writeHead(404); return res.end(); }
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      const ok = u.searchParams.get('code') && u.searchParams.get('state') === state;
      res.end(`<meta charset="utf-8"><body style="font:18px system-ui;padding:40px">${ok ? '✅ Готово! Закрой эту вкладку и вернись в чёрное окно.' : '✖ Вход отменён. Закрой вкладку и запусти программу ещё раз.'}</body>`);
      srv.close();
      ok ? resolve({ code: u.searchParams.get('code'), redirect }) : reject(new Error('Вход отменён: ' + (u.searchParams.get('error') || 'неверный ответ')));
    });
    let redirect;
    srv.listen(0, '127.0.0.1', () => {
      redirect = `http://127.0.0.1:${srv.address().port}`;
      const url = `${AUTH}?` + new URLSearchParams({ client_id: cs.client_id, redirect_uri: redirect, response_type: 'code', scope: SCOPES, access_type: 'offline', prompt: 'consent', code_challenge: challenge, code_challenge_method: 'S256', state });
      console.log('\nОткрывается браузер для входа в Google. Если не открылся — скопируй ссылку в браузер:\n' + url + '\n');
      console.log('Войди в аккаунт с каналом LernWerk. Если Google пишет «Google hat diese App nicht überprüft» →');
      console.log('«Erweitert» → «Zu … wechseln (unsicher)» — это твоё собственное приложение, так и должно быть.\n');
      browserOeffnen(url);
    });
  });
  await tokenHolen({ code, code_verifier: verifier, redirect_uri: redirect, grant_type: 'authorization_code' });
}
async function zugang() {
  if (token?.access_token && token.ablauf > Date.now()) return token.access_token;
  if (token?.refresh_token) { try { await tokenHolen({ refresh_token: token.refresh_token, grant_type: 'refresh_token' }); return token.access_token; } catch { token = null; } }
  await anmelden();
  return token.access_token;
}

// ---------- API-Aufrufe ----------
class Kontingent extends Error {}
async function yt(method, pfad, { query = {}, json, body, headers = {}, upload } = {}) {
  for (let versuch = 0; ; versuch++) {
    const url = `${API}${upload ? '/upload' : ''}/youtube/v3/${pfad}?` + new URLSearchParams(query);
    const h = { Authorization: 'Bearer ' + await zugang(), ...headers };
    if (json) h['Content-Type'] = 'application/json';
    const r = await fetch(url, { method, headers: h, body: json ? JSON.stringify(json) : body });
    if (r.status === 401 && versuch === 0) { token.ablauf = 0; continue; }
    if ((r.status >= 500 || r.status === 429) && versuch < 3) { await new Promise(s => setTimeout(s, 3000 * (versuch + 1))); continue; }
    const text = await r.text();
    const j = text ? (() => { try { return JSON.parse(text); } catch { return { raw: text }; } })() : {};
    if (!r.ok) {
      const grund = j.error?.errors?.[0]?.reason || j.error?.status || '';
      if (/quotaExceeded|dailyLimitExceeded|rateLimitExceeded/.test(grund)) throw new Kontingent();
      throw new Error(`${method} ${pfad}: ${r.status} ${grund} ${j.error?.message || ''}`.trim());
    }
    return Object.assign(j, { _headers: r.headers });
  }
}
async function alle(pfad, query) {
  const out = []; let pageToken;
  do { const j = await yt('GET', pfad, { query: { ...query, maxResults: 50, ...(pageToken ? { pageToken } : {}) } }); out.push(...(j.items || [])); pageToken = j.nextPageToken; } while (pageToken);
  return out;
}

// ---------- Ablauf ----------
const log = s => console.log(s);
let erledigt = 0, fehler = [];
try {
  log(`\nLernWerk → YouTube. Первая публикация: ${zeigeZeit(termin(videos[0]))}, затем по курсу в неделю.`);
  stand.start = START; stand.uhrzeit = UHR; speichern();
  const kanal = (await yt('GET', 'channels', { query: { part: 'snippet,contentDetails', mine: 'true' } })).items?.[0];
  if (!kanal) fail('У этого аккаунта Google нет канала YouTube. Сначала создай канал на youtube.com.');
  log(`Канал: ${kanal.snippet.title}`);

  // Vorhandene Videos finden: Titel = Dateiname (so benennt YouTube Studio neue Uploads) oder schon fertiger Titel
  const uploads = await alle('playlistItems', { part: 'snippet', playlistId: kanal.contentDetails.relatedPlaylists.uploads });
  const nachTitel = new Map(uploads.map(i => [i.snippet.title.trim().toLowerCase(), i.snippet.resourceId.videoId]));
  for (const v of videos) {
    const s = stand.videos[v.name] ||= {};
    s.id ||= nachTitel.get(v.name) || nachTitel.get(v.name + '.mp4') || nachTitel.get(v.titel.toLowerCase());
  }
  speichern();

  // Fehlende Videos selbst hochladen (nur mit --hochladen)
  const nichtImOrdner = [];
  if (UPLOAD_DIR) for (const v of videos) {
    const s = stand.videos[v.name]; if (s.id) continue;
    const f = path.join(UPLOAD_DIR, v.name + '.mp4');
    if (!existsSync(f)) { nichtImOrdner.push(v.name); continue; }
    const buf = readFileSync(f);
    log(`  ↑ загружаю ${v.name}.mp4 (${(buf.length / 1e6).toFixed(0)} МБ) …`);
    const start = await yt('POST', 'videos', { upload: true, query: { uploadType: 'resumable', part: 'snippet,status' },
      json: { snippet: { title: v.name, categoryId: '27' }, status: { privacyStatus: 'private', selfDeclaredMadeForKids: false } },
      headers: { 'X-Upload-Content-Type': 'video/mp4', 'X-Upload-Content-Length': String(buf.length) } });
    const ziel = start._headers.get('location'); if (!ziel) throw new Error('YouTube не дал адрес для загрузки');
    const r = await fetch(ziel, { method: 'PUT', headers: { Authorization: 'Bearer ' + await zugang(), 'Content-Type': 'video/mp4' }, body: buf });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.id) throw new Error(`Загрузка ${v.name}: ${r.status} ${j.error?.message || ''}`);
    s.id = j.id; speichern();
  }

  if (nichtImOrdner.length) log(`В папке ${UPLOAD_DIR} нет ${nichtImOrdner.length} файлов, например ${nichtImOrdner[0]}.mp4`);
  const fehlen = videos.filter(v => !stand.videos[v.name].id);
  log(`Найдено на канале: ${videos.length - fehlen.length} из ${videos.length} видео.` + (fehlen.length ? ` Ещё не загружены: ${fehlen.slice(0, 6).map(v => v.name).join(', ')}${fehlen.length > 6 ? ' …' : ''}` : ''));

  // Playlists: vorhandene übernehmen, fehlende anlegen (nur für Kurse, deren Videos da sind)
  const vorhandenePl = await alle('playlists', { part: 'snippet', mine: 'true' });
  for (const p of vorhandenePl) stand.playlists[p.snippet.title] ||= p.id;
  for (const p of daten.playlists) {
    if (stand.playlists[p.titel] || !videos.some(v => v.playlist === p.titel && stand.videos[v.name].id)) continue;
    const j = await yt('POST', 'playlists', { query: { part: 'snippet,status' }, json: { snippet: { title: p.titel, description: p.beschreibung, defaultLanguage: 'de' }, status: { privacyStatus: 'public' } } });
    stand.playlists[p.titel] = j.id; speichern(); log(`  + плейлист «${p.titel}»`);
  }

  for (const v of videos) {
    const s = stand.videos[v.name]; if (!s.id || (s.fertig && (!opt('untertitel') || s.ut_fr))) continue;
    try {
      if (!s.text) {
        const zeit = termin(v), spaeter = zeit > new Date(Date.now() + 15 * 60000);
        await yt('PUT', 'videos', { query: { part: 'snippet,status' }, json: { id: s.id,
          snippet: { title: v.titel, description: v.beschreibung, tags: v.tags, categoryId: '27', defaultLanguage: 'de', defaultAudioLanguage: 'de' },
          status: { privacyStatus: spaeter ? 'private' : 'public', ...(spaeter ? { publishAt: zeit.toISOString() } : {}), selfDeclaredMadeForKids: false, embeddable: true } } });
        s.text = spaeter ? zeit.toISOString() : 'sofort'; speichern();
      }
      if (!s.bild) {
        await yt('POST', 'thumbnails/set', { upload: true, query: { videoId: s.id, uploadType: 'media' }, headers: { 'Content-Type': 'image/jpeg' }, body: readFileSync(path.join(DIR, '..', 'thumbnails', v.name + '.jpg')) });
        s.bild = true; speichern();
      }
      if (!s.liste) {
        await yt('POST', 'playlistItems', { query: { part: 'snippet' }, json: { snippet: { playlistId: stand.playlists[v.playlist], resourceId: { kind: 'youtube#video', videoId: s.id } } } });
        s.liste = true; speichern();
      }
      if (opt('untertitel')) for (const [lang, name] of [['de', 'Deutsch'], ['en', 'English'], ['fr', 'Français']]) {
        if (s['ut_' + lang]) continue;
        const r = await fetch(`${daten.site}/kurse/videos/${v.name}.${lang}.vtt`); if (!r.ok) throw new Error(`субтитры ${lang} не скачались (${r.status})`);
        const vtt = Buffer.from(await r.arrayBuffer()), b = 'lw' + randomBytes(8).toString('hex');
        const body = Buffer.concat([Buffer.from(`--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify({ snippet: { videoId: s.id, language: lang, name, isDraft: false } })}\r\n--${b}\r\nContent-Type: text/vtt\r\n\r\n`), vtt, Buffer.from(`\r\n--${b}--\r\n`)]);
        await yt('POST', 'captions', { upload: true, query: { part: 'snippet', uploadType: 'multipart' }, headers: { 'Content-Type': `multipart/related; boundary=${b}` }, body });
        s['ut_' + lang] = true; speichern();
      }
      s.fertig = true; speichern();
      erledigt++; log(`  ✓ ${v.name.padEnd(16)} ${s.text === 'sofort' ? 'опубликовано сразу' : 'выйдет ' + zeigeZeit(new Date(s.text))}`);
    } catch (e) {
      if (e instanceof Kontingent) throw e;
      fehler.push(v.name); log(`  ✖ ${v.name}: ${e.message}`);
    }
  }
  const offen = videos.filter(v => !stand.videos[v.name].fertig).length;
  log(`\nГотово: ${erledigt} видео в этот раз. Всего готово ${videos.length - offen} из ${videos.length}.` + (fehler.length ? `\nОшибки: ${fehler.join(', ')} — запусти программу ещё раз.` : '') + (offen && !fehler.length ? '\nОстальные ещё не загружены в YouTube Studio: загрузи их и запусти программу снова.' : ''));
} catch (e) {
  speichern();
  if (e instanceof Kontingent) {
    const fertig = videos.filter(v => stand.videos[v.name]?.fertig).length;
    console.log(`\n⏸ Дневной лимит YouTube исчерпан (готово ${fertig} из ${videos.length}). Это нормально.\nЗапусти программу завтра после 9:00 — она продолжит с того же места.`);
    process.exit(0);
  }
  fail(e.message);
}
