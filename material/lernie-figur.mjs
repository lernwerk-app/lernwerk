// Lernie als SVG-Teile (Koordinaten 0–120, nach video/lernie.svg) mit wechselnden Augen und Mund.
// Gemeinsam genutzt von make_sticker.mjs und make_merch.mjs.
const RED = '#E2001A', INK = '#1C1B1A';
export function lernie({ augen = 'auf', mund = 'lachen', extra = '' } = {}) {
  const auge = (cx, art) => {
    if (art === 'zu') return `<path d="M${cx - 7} 62 q7 6 14 0" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    if (art === 'zwinker') return `<path d="M${cx - 7} 63 q7 -6 14 0" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    if (art === 'stern') { const p = []; for (let j = 0; j < 10; j++) { const a = -Math.PI / 2 + j * Math.PI / 5, r = j % 2 ? 3.6 : 8.5; p.push((cx + r * Math.cos(a)).toFixed(2) + ',' + (61.7 + r * Math.sin(a)).toFixed(2)); } return `<polygon points="${p.join(' ')}" fill="#FFEC00" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`; }
    const dy = art === 'hoch' ? -3 : 1, dx = art === 'hoch' ? 1.5 : 1;
    return `<circle cx="${cx}" cy="61.72" r="8" fill="#fff" stroke="${INK}" stroke-width="2"/><circle cx="${cx + dx}" cy="${61.72 + dy}" r="4" fill="${INK}"/><circle cx="${cx + dx + 2}" cy="${58.72 + dy}" r="1.44" fill="#fff"/>`;
  };
  const [l, r] = Array.isArray(augen) ? augen : [augen, augen];
  const muender = {
    lachen: `<path d="M52 81.52 q8 9 16 0" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    gross: `<path d="M49 79 q11 15 22 0 z" fill="${INK}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M54 85.5 q6 4 12 0" stroke="#FF8FA0" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    o: `<ellipse cx="60" cy="83" rx="4" ry="5" fill="${INK}"/>`,
    schief: `<path d="M52 83 q8 -3 16 -2" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`
  };
  return `<path d="M60 34 v-12" stroke="#9E0012" stroke-width="3" stroke-linecap="round"/><circle cx="60" cy="19" r="5" fill="#FFEC00" stroke="#9E0012" stroke-width="2"/>
    <ellipse cx="41" cy="102" rx="10" ry="5" fill="#9E0012"/><ellipse cx="79" cy="102" rx="10" ry="5" fill="#9E0012"/>
    <rect x="22" y="34" width="76" height="66" rx="24" fill="${RED}" stroke="#9E0012" stroke-width="3"/>
    <circle cx="36" cy="78.5" r="4" fill="#FF8FA0" opacity=".8"/><circle cx="84" cy="78.5" r="4" fill="#FF8FA0" opacity=".8"/>
    ${auge(44, l)}${auge(76, r)}${muender[mund]}${extra}`;
}
