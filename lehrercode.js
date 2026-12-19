/* LernWerk – Lehrkraft-Code
   Der Bereich für Lehrkräfte (Material, Aufsichtscode, Projektor, Ergebnisse sammeln) wird mit einem
   persönlichen Code freigeschaltet. Den Code erstellt der Betreiber von LernWerk mit einem geheimen
   Schlüssel (der nicht in diesem Projekt liegt) und gibt ihn an die Lehrkraft weiter.

   Aufbau:  LWL1.<Daten>.<Unterschrift>   (beides Base64url)
   Daten:   „id|Name|gültig bis (JJJJ-MM-TT)“
   Unterschrift: ECDSA P-256 mit SHA-256 über die Daten. Hier steht nur der öffentliche Schlüssel – mit ihm
   kann man eine Unterschrift prüfen, aber keine neue machen.
   Ehrlich: Ohne Server ist das kein absoluter Schutz (wer den Quelltext auf seinem Gerät ändert, kommt
   trotzdem hinein). Aber einen gültigen Code für jemand anderen kann ohne den geheimen Schlüssel niemand bauen.
   Alles bleibt auf dem Gerät: Der Code wird nur lokal geprüft und gespeichert (Schlüssel 'lernwerk-lehrkraft'). */
const LK_PUBLIC = { kty: 'EC', crv: 'P-256', x: '8eL3xObiNXCVTNTLXK6hVIlcaA-KXz2hs-4nUTxlkAE', y: 'R30Is6eObPhsCAvBAQ1t69IlR3qWCy2N0qZi0X9akK4' };
const LK_KEY = 'lernwerk-lehrkraft';
// Zurückgezogene Codes (ihre id) – hier eintragen und neu veröffentlichen, dann gelten sie nicht mehr
const LK_GESPERRT = [];

function lkB64(s) { // Base64url → Bytes
  const b = atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4));
  return Uint8Array.from(b, c => c.charCodeAt(0));
}
// Code aus einem eingefügten Text oder Link holen (Leerzeichen und Zeilenumbrüche aus E-Mails stören nicht)
// Die Unterschrift hat immer genau 86 Zeichen (64 Bytes) – so stört auch Text direkt danach nicht.
function lkExtract(text) {
  const m = /LWL1\.([A-Za-z0-9_\s-]+?)\.((?:[A-Za-z0-9_-]\s*){86})/.exec(String(text || ''));
  return m ? `LWL1.${m[1].replace(/\s+/g, '')}.${m[2].replace(/\s+/g, '')}` : '';
}
// Prüfen: { ok: true, id, name, bis } oder { ok: false, grund: 'format' | 'unterschrift' | 'abgelaufen' | 'gesperrt' }
async function lkCheck(text, heute, pub = LK_PUBLIC) { // pub: nur für die Tests anders
  const code = lkExtract(text);
  if (!code || code.length > 600) return { ok: false, grund: 'format' };
  const [, daten, sig] = code.split('.');
  let roh, teile;
  try {
    roh = lkB64(daten);
    teile = new TextDecoder().decode(roh).split('|');
  } catch (e) { return { ok: false, grund: 'format' }; }
  if (teile.length !== 3 || !/^\d{4}-\d{2}-\d{2}$/.test(teile[2]) || !teile[1].trim()) return { ok: false, grund: 'format' };
  try {
    const subtle = (typeof crypto !== 'undefined' && crypto.subtle) || null;
    if (!subtle) return { ok: false, grund: 'format' };
    const key = await subtle.importKey('jwk', pub, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
    const gut = await subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, key, lkB64(sig), roh);
    if (!gut) return { ok: false, grund: 'unterschrift' };
  } catch (e) { return { ok: false, grund: 'unterschrift' }; }
  const [id, name, bis] = teile;
  if (LK_GESPERRT.includes(id)) return { ok: false, grund: 'gesperrt' };
  const d = heute || new Date().toISOString().slice(0, 10);
  if (bis < d) return { ok: false, grund: 'abgelaufen', name, bis };
  return { ok: true, id, name: name.slice(0, 60), bis, code };
}
function lkStored() { try { return localStorage.getItem(LK_KEY) || ''; } catch (e) { return ''; } }
function lkSave(code) { try { localStorage.setItem(LK_KEY, code); return true; } catch (e) { return false; } }
function lkForget() { try { localStorage.removeItem(LK_KEY); } catch (e) { /* egal */ } }
// Gespeicherten Code prüfen (beim Start einer Seite)
function lkCurrent() { const c = lkStored(); return c ? lkCheck(c) : Promise.resolve({ ok: false, grund: 'leer' }); }

if (typeof module !== 'undefined') module.exports = { lkCheck, lkExtract, LK_PUBLIC, LK_GESPERRT };
