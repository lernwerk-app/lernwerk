// Baut alle Materialien neu – Aufruf: npm run material
// Reihenfolge: prüfen → Präsentation/Plakat/Bericht → Druck-Zubehör → Briefe → Bildschirmfotos.
// Vorher wird material/stand.json geschrieben (pruefen.mjs führt npm test aus, dafür muss sie stimmen);
// bricht ein Schritt ab, kommt die alte Datei zurück. tests/material.test.js vergleicht diese Datei
// mit dem aktuellen Stand der App und meldet, wenn die Materialien veraltet sind.
import { execFileSync } from 'child_process';
import { writeFileSync, readFileSync, existsSync, unlinkSync } from 'fs';
import path from 'path';
import { ROOT, fingerabdruck } from './fakten.mjs';

const SCHRITTE = ['pruefen.mjs', 'make_material.mjs', 'make_zubehoer.mjs', 'make_extras.mjs', 'make_sticker.mjs', 'make_merch.mjs', 'make_shopbilder.mjs', 'make_designkarten.mjs', 'make_post3.mjs', 'make_posts.mjs', 'make_extras2.mjs', 'make_visitenkarte.mjs',
  'make_anleitung.mjs', 'make_lernie_bastel.mjs', 'make_briefe.mjs', 'make_bilder.mjs'];
const STAND = path.join(ROOT, 'material/stand.json');
const alt = existsSync(STAND) ? readFileSync(STAND, 'utf8') : null;
writeFileSync(STAND, JSON.stringify(fingerabdruck(), null, 2) + '\n');
try {
  for (const s of SCHRITTE) {
    console.log(`\n=== ${s} ===`);
    execFileSync(process.execPath, [path.join(ROOT, 'material', s)], { cwd: ROOT, stdio: 'inherit' });
  }
  // Briefpapier als Word-Datei (braucht python3 mit python-docx)
  console.log('\n=== make_brief_docx.py ===');
  execFileSync('python3', [path.join(ROOT, 'material/make_brief_docx.py')], { cwd: ROOT, stdio: 'inherit' });
} catch (e) {
  if (alt !== null) writeFileSync(STAND, alt); else unlinkSync(STAND);
  throw e;
}
console.log('\nAlle Materialien neu gebaut, material/stand.json aktualisiert.');
