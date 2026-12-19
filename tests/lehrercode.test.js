// Tests für den Lehrkraft-Code (lehrercode.js): mit einem eigenen Test-Schlüssel, nicht dem echten
const test = require('node:test');
const assert = require('node:assert');
const { lkCheck, lkExtract } = require('../lehrercode.js');
const { subtle } = globalThis.crypto;

const b64 = bytes => Buffer.from(bytes).toString('base64url');
async function keys() {
  const k = await subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  const pub = await subtle.exportKey('jwk', k.publicKey);
  return { k, pub: { kty: pub.kty, crv: pub.crv, x: pub.x, y: pub.y } };
}
async function sign(k, text) {
  const data = new TextEncoder().encode(text);
  const sig = await subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, k.privateKey, data);
  return `LWL1.${b64(data)}.${b64(new Uint8Array(sig))}`;
}

test('gültiger Code wird erkannt, auch in Text oder Link', async () => {
  const { k, pub } = await keys();
  const code = await sign(k, 'ab12cd|Frau Schwarz|2027-07-31');
  const r = await lkCheck(code, '2026-12-19', pub);
  assert.equal(r.ok, true); assert.equal(r.name, 'Frau Schwarz'); assert.equal(r.bis, '2027-07-31'); assert.equal(r.id, 'ab12cd');
  // mit Zeilenumbruch aus einer E-Mail und als Link
  const mail = 'Hallo,\nhier: ' + code.slice(0, 40) + '\n' + code.slice(40) + '\nGruß';
  assert.equal((await lkCheck(mail, '2026-12-19', pub)).ok, true);
  assert.equal(lkExtract('https://lernwerk-fwspf.de/lehrer/#code=' + code), code);
  // Umlaute im Namen
  const c2 = await sign(k, 'x1|Herr Müller-Größ|2027-01-01');
  assert.equal((await lkCheck(c2, '2026-12-19', pub)).name, 'Herr Müller-Größ');
});

test('geänderte, fremde, abgelaufene und kaputte Codes gelten nicht', async () => {
  const { k, pub } = await keys();
  const other = await keys();
  const code = await sign(k, 'ab12cd|Frau Schwarz|2027-07-31');
  // Name im Code ändern → Unterschrift passt nicht mehr
  const [, , sig] = code.split('.');
  const fake = `LWL1.${b64(new TextEncoder().encode('ab12cd|Max Schüler|2027-07-31'))}.${sig}`;
  assert.deepEqual(await lkCheck(fake, '2026-12-19', pub), { ok: false, grund: 'unterschrift' });
  // mit einem anderen Schlüssel unterschrieben
  assert.equal((await lkCheck(await sign(other.k, 'q|Max|2099-01-01'), '2026-12-19', pub)).grund, 'unterschrift');
  // abgelaufen
  assert.equal((await lkCheck(code, '2027-08-01', pub)).grund, 'abgelaufen');
  assert.equal((await lkCheck(code, '2027-07-31', pub)).ok, true); // am letzten Tag noch gültig
  // Unsinn
  for (const x of ['', 'hallo', 'LWL1.abc', 'LWL1.!!.??', 'LWL1.' + 'a'.repeat(700) + '.b'])
    assert.equal((await lkCheck(x, '2026-12-19', pub)).ok, false, x);
  assert.equal((await lkCheck(await sign(k, 'nur|zwei'), '2026-12-19', pub)).grund, 'format');
  // echter öffentlicher Schlüssel: Test-Code gilt dort nicht
  assert.equal((await lkCheck(code, '2026-12-19')).ok, false);
});
