import { fretMidi, rand, randInt, shuffle } from '../theory.js';
import { audioNow, clickAt, strumAt } from '../audio.js';
import { t, isDe } from '../i18n.js';

// ---- Data. Durations are counted in sixteenth notes (4 = one quarter-note beat in 4/4).
const VALUES = {
  whole: { six: 16, en: 'whole note', de: 'ganze Note', enPl: 'whole notes', dePl: 'ganze Noten', restEn: 'whole rest', restDe: 'ganze Pause', uk: 'semibreve' },
  half: { six: 8, en: 'half note', de: 'halbe Note', enPl: 'half notes', dePl: 'halbe Noten', restEn: 'half rest', restDe: 'halbe Pause', uk: 'minim' },
  quarter: { six: 4, en: 'quarter note', de: 'Viertelnote', enPl: 'quarter notes', dePl: 'Viertelnoten', restEn: 'quarter rest', restDe: 'Viertelpause', uk: 'crotchet' },
  eighth: { six: 2, en: 'eighth note', de: 'Achtelnote', enPl: 'eighth notes', dePl: 'Achtelnoten', restEn: 'eighth rest', restDe: 'Achtelpause', uk: 'quaver' },
  sixteenth: { six: 1, en: 'sixteenth note', de: 'Sechzehntelnote', enPl: 'sixteenth notes', dePl: 'Sechzehntelnoten', restEn: 'sixteenth rest', restDe: 'Sechzehntelpause', uk: 'semiquaver' },
};
const ORDER = ['whole', 'half', 'quarter', 'eighth', 'sixteenth'];
const bySix = six => ORDER.find(k => VALUES[k].six === six);

// A duration in sixteenths -> { key, dot } (dotted = 1.5 × the plain value)
function shapeOf(six) {
  if (bySix(six)) return { key: bySix(six), dot: false };
  const k = bySix((six * 2) / 3);
  return k ? { key: k, dot: true } : null;
}
// Display name of a duration, e.g. 6 -> "dotted quarter note"
function noteName(six, rest = false) {
  const { key, dot } = shapeOf(six);
  const v = VALUES[key];
  const base = rest ? t(v.restEn, v.restDe) : t(v.en, v.de);
  return dot ? t(`dotted ${base}`, `punktierte ${base}`) : base;
}
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
// Beats in 4/4 as text: 6 -> "1½"
function beats(six) {
  const whole = Math.floor(six / 4);
  const frac = ['', '¼', '½', '¾'][six % 4];
  return whole && frac ? `${whole}${frac}` : frac || String(whole);
}
// "beat" or "beats" after beats(six)
const beatWord = six => (six <= 4 ? t('beat', 'Schlag') : t('beats', 'Schläge'));

// Counting syllables per beat for sixteenths. German: „1 e + e“ (spoken „eins e und e“).
const sixteenthSyl = () => t(['', 'e', '+', 'a'], ['', 'e', '+', 'e']);
function countLabels(nBeats, sub) {
  const syl = sub === 4 ? sixteenthSyl() : sub === 2 ? ['', '+'] : [''];
  const out = [];
  for (let b = 1; b <= nBeats; b++) for (let s = 0; s < sub; s++) out.push(s === 0 ? String(b) : syl[s]);
  return out;
}

// Strumming patterns on an eighth-note grid. D = down, U = up, - = ghost strum (hand moves, misses the strings).
const PATTERNS = [
  { id: 'quarters', beats: 4, strokes: 'D-D-D-D-', name: () => t('All downs', 'Nur Abschläge') },
  { id: 'eighths', beats: 4, strokes: 'DUDUDUDU', name: () => t('Eighths', 'Achtel') },
  { id: 'rock', beats: 4, strokes: 'D-DUD-DU', name: () => t('D DU D DU', '↓ ↓↑ ↓ ↓↑') },
  { id: 'folk', beats: 4, strokes: 'D-DU-UDU', name: () => t('D DU UDU', '↓ ↓↑ ↑↓↑') },
  { id: 'waltz', beats: 3, strokes: 'D-DUDU', name: () => t('Waltz (3/4)', 'Walzer (3/4)') },
];
// "D-DU-UDU" -> "D – D U – U D U" (German: arrows)
const strokeText = s => s.split('').map(c => (c === '-' ? '–' : isDe() ? (c === 'D' ? '↓' : '↑') : c)).join(' ');

// Open chords for the strum player: frets low E .. high E, -1 = not played
const STRUM_CHORDS = {
  G: [3, 2, 0, 0, 0, 3],
  C: [-1, 3, 2, 0, 1, 0],
  D: [-1, -1, 0, 2, 3, 2],
  Em: [0, 2, 2, 0, 0, 0],
  Am: [-1, 0, 2, 2, 1, 0],
};
const chordMidis = name => STRUM_CHORDS[name].map((f, s) => (f < 0 ? null : fretMidi(s, f))).filter(m => m !== null);

// ---- SVG drawing (no Unicode music symbols: they do not render on iOS)
const C = 'currentColor';

// Rotated ellipse as a path, so a hole can be cut out with fill-rule evenodd
function ellipsePath(rx, ry, rot) {
  const a = (rot * Math.PI) / 180;
  const x = (rx * Math.cos(a)).toFixed(2);
  const y = (rx * Math.sin(a)).toFixed(2);
  return `M${-x} ${-y}A${rx} ${ry} ${rot} 1 0 ${x} ${y}A${rx} ${ry} ${rot} 1 0 ${-x} ${-y}Z`;
}

/**
 * One note or rest drawn around the origin: notehead centre (0,0), stem up; rests sit on the staff line y = 0.
 * opts: { rest, noStem (beamed), flags = override }
 */
function glyph(six, opts = {}) {
  const { key, dot } = shapeOf(six);
  let g = '';
  if (opts.rest) {
    if (key === 'whole') g += `<rect x="-6" y="0" width="12" height="5" fill="${C}"/>`;
    else if (key === 'half') g += `<rect x="-6" y="-5" width="12" height="5" fill="${C}"/>`;
    else if (key === 'quarter') g += `<path d="M-3 -14L3.5 -6.5C0.5 -4 0.5 -0.5 3.5 3L2.5 4.5C-1 2.5 -4 4.5 -1.5 10C-5.5 7.5 -6 2 -1 1.5L-4.5 -3.5C-1.5 -6 -1 -9 -3 -14Z" fill="${C}"/>`;
    else {
      const balls = key === 'eighth' ? 1 : 2;
      for (let b = 0; b < balls; b++) {
        const dy = b * 7;
        const dx = -b * 2;
        g += `<circle cx="${-2.5 + dx}" cy="${-6 + dy}" r="2.6" fill="${C}"/><path d="M${-2.5 + dx} ${-4 + dy}Q${1.5 + dx} ${-3 + dy} ${5 + dx} ${-8 + dy}" stroke="${C}" stroke-width="1.5" fill="none"/>`;
      }
      g += `<line x1="5" y1="-8" x2="${balls === 1 ? -1 : -3}" y2="${balls === 1 ? 10 : 14}" stroke="${C}" stroke-width="1.5"/>`;
    }
    if (dot) g += `<circle cx="10" cy="-3" r="1.8" fill="${C}"/>`;
    return g;
  }
  if (key === 'whole') {
    g += `<path d="${ellipsePath(7.5, 4.8, 0)}${ellipsePath(3.4, 2.3, 55)}" fill="${C}" fill-rule="evenodd"/>`;
  } else if (key === 'half') {
    g += `<path d="${ellipsePath(6.2, 4.4, -20)}${ellipsePath(4.6, 1.9, -32)}" fill="${C}" fill-rule="evenodd"/>`;
  } else {
    g += `<path d="${ellipsePath(6.2, 4.4, -20)}" fill="${C}"/>`;
  }
  if (key !== 'whole' && !opts.noStem) {
    g += `<line x1="5.5" y1="-1.5" x2="5.5" y2="-30" stroke="${C}" stroke-width="1.4"/>`;
    const flags = key === 'eighth' ? 1 : key === 'sixteenth' ? 2 : 0;
    for (let f = 0; f < flags; f++) {
      const y = -30 + f * 7;
      g += `<path d="M5.5 ${y}C6 ${y + 7} 14 ${y + 10} 12 ${y + 20}C11.5 ${y + 13} 8.5 ${y + 10} 5.5 ${y + 9}Z" fill="${C}"/>`;
    }
  } else if (opts.noStem && key !== 'whole') {
    g += `<line x1="5.5" y1="-1.5" x2="5.5" y2="-30" stroke="${C}" stroke-width="1.4"/>`;
  }
  if (dot) g += `<circle cx="${key === 'whole' ? 13 : 11}" cy="-3" r="1.9" fill="${C}"/>`;
  return g;
}

// Small inline symbol for tables
function symbol(six, rest = false) {
  const line = rest ? `<line x1="2" y1="34" x2="34" y2="34" stroke="${C}" stroke-width="1" opacity=".5"/>` : '';
  return `<svg width="36" height="50" viewBox="0 0 36 50" role="img" aria-label="${noteName(six, rest)}">${line}<g transform="translate(15 ${rest ? 34 : 40})">${glyph(six, { rest })}</g></svg>`;
}

// One glyph centred in a wide box (quiz visual; the quiz scales figures to full width)
function symbolWide(six) {
  return `<svg viewBox="0 0 220 60" role="img" aria-label="${t('Note symbol', 'Notensymbol')}"><g transform="translate(104 46) scale(1.25)">${glyph(six)}</g></svg>`;
}

/**
 * Rhythm on a one-line staff.
 * items: { six, rest?, tie? (to the next note), beam? (group id) } | 'bar' | 'end' | { q: true } (question box)
 */
function rhythmLine(items, { sig = '4/4', minWidth = 0 } = {}) {
  const y = 44;
  let x = sig ? 38 : 12;
  let g = '';
  const heads = [];
  if (sig) {
    const [top, bottom] = sig.split('/');
    g += `<text class="sub" x="18" y="${y - 2}" text-anchor="middle" style="font-size:19px;font-weight:800">${top}</text><text class="sub" x="18" y="${y + 16}" text-anchor="middle" style="font-size:19px;font-weight:800">${bottom}</text>`;
  }
  items.forEach((it, i) => {
    if (it === 'bar' || it === 'end') {
      g += `<line x1="${x + 2}" y1="${y - 14}" x2="${x + 2}" y2="${y + 14}" stroke="${C}" stroke-width="1.4"/>`;
      if (it === 'end') g += `<line x1="${x + 6}" y1="${y - 14}" x2="${x + 6}" y2="${y + 14}" stroke="${C}" stroke-width="3.5"/>`;
      x += 14;
      return;
    }
    if (it.q) {
      g += `<rect x="${x + 1}" y="${y - 17}" width="26" height="34" rx="5" fill="none" stroke="${C}" stroke-width="1.4" stroke-dasharray="4 3"/><text class="sub" x="${x + 14}" y="${y + 1}" text-anchor="middle" dominant-baseline="central" style="font-size:18px;font-weight:800">?</text>`;
      x += 36;
      return;
    }
    const hx = x + 9;
    heads[i] = hx;
    g += `<g transform="translate(${hx} ${y})">${glyph(it.six, { rest: it.rest, noStem: it.beam !== undefined })}</g>`;
    x += 18 + it.six * 4.2 + (shapeOf(it.six).dot ? 6 : 0);
  });
  // ties: arc under the two noteheads
  items.forEach((it, i) => {
    if (!it.tie) return;
    let j = i + 1;
    while (j < items.length && heads[j] === undefined) j++;
    if (heads[j] === undefined) return;
    const a = heads[i] + 2;
    const b = heads[j] - 2;
    g += `<path d="M${a} ${y + 6}Q${(a + b) / 2} ${y + 17} ${b} ${y + 6}Q${(a + b) / 2} ${y + 14} ${a} ${y + 6}Z" fill="${C}" stroke="${C}" stroke-width=".6"/>`;
  });
  // beams: one per eighth level, two for sixteenths
  const groups = {};
  items.forEach((it, i) => it.beam !== undefined && (groups[it.beam] ||= []).push(i));
  Object.values(groups).forEach(ix => {
    const a = heads[ix[0]] + 5.5;
    const b = heads[ix[ix.length - 1]] + 5.5;
    const levels = items[ix[0]].six === 1 ? 2 : 1;
    for (let l = 0; l < levels; l++) g += `<rect x="${a - 0.7}" y="${y - 30 + l * 7}" width="${b - a + 1.4}" height="4.5" fill="${C}"/>`;
  });
  const width = Math.max(x + 10, minWidth);
  g = `<line x1="4" y1="${y}" x2="${x + 6}" y2="${y}" stroke="${C}" stroke-width="1" opacity=".5"/>` + g;
  return `<svg viewBox="0 0 ${width} 66" role="img" aria-label="${t('Rhythm', 'Rhythmus')}">${g}</svg>`;
}

/**
 * Count grid: one box per count, optional stroke arrows above.
 * { nBeats, sub, strokes?, accent? [index], hide? index shown as "?", id? }
 * Boxes carry data-i so playback can highlight them (class "on").
 */
function grid({ nBeats, sub, strokes = null, accent = [], hide = -1, id = '' }) {
  const labels = countLabels(nBeats, sub);
  const n = labels.length;
  const cw = sub === 4 ? 19 : nBeats * sub <= 4 ? 40 : 34;
  const xOf = i => 4 + i * (cw + 2) + Math.floor(i / sub) * (sub > 1 ? 6 : 0);
  const top = strokes ? 32 : 4;
  let g = '';
  labels.forEach((lab, i) => {
    const x = xOf(i);
    const cx = x + cw / 2;
    const beat = i % sub === 0;
    g += `<g class="cell ${accent.includes(i) ? 'amber' : ''}" data-i="${i}"><rect x="${x}" y="${top}" width="${cw}" height="30" rx="5"/><text x="${cx}" y="${top + 15}" text-anchor="middle" dominant-baseline="central" style="font-size:${beat ? 15 : 13}px">${lab}</text></g>`;
    if (!strokes) return;
    if (i === hide) {
      g += `<text class="sub" x="${cx}" y="15" text-anchor="middle" dominant-baseline="central" style="font-size:18px;font-weight:800">?</text>`;
      return;
    }
    const s = strokes[i];
    const down = s === 'D' || (s === '-' && i % 2 === 0);
    const ghost = s === '-';
    const head = down ? `${cx - 5},16 ${cx + 5},16 ${cx},25` : `${cx - 5},12 ${cx + 5},12 ${cx},3`;
    g += `<g opacity="${ghost ? 0.35 : 1}"><line x1="${cx}" y1="${down ? 3 : 25}" x2="${cx}" y2="${down ? 17 : 11}" stroke="${C}" stroke-width="${ghost ? 1.4 : 2.4}" ${ghost ? 'stroke-dasharray="2 2"' : ''}/><polygon points="${head}" fill="${ghost ? 'none' : C}" stroke="${C}" stroke-width="${ghost ? 1.2 : 0}"/></g>`;
  });
  const width = xOf(n - 1) + cw + 4;
  const height = top + 34;
  return `<svg ${id ? `id="${id}"` : ''} viewBox="0 0 ${width} ${height}" role="img" aria-label="${t('Count grid', 'Zählraster')}">${g}</svg>`;
}

const patternGrid = (p, opts = {}) => grid({ nBeats: p.beats, sub: 2, strokes: p.strokes, ...opts });

// Note-value tree: one 4/4 bar split into whole, half, quarter, eighth and sixteenth notes
function valueTree() {
  const left = 36;
  const unit = 20;
  const rowH = 40;
  let g = '';
  ORDER.forEach((k, r) => {
    const n = 2 ** r;
    const w = (16 * unit) / n;
    const y = 8 + r * rowH;
    g += `<g transform="translate(16 ${y + 26}) scale(.8)">${glyph(VALUES[k].six)}</g>`;
    for (let i = 0; i < n; i++) {
      g += `<g class="cell"><rect x="${left + i * w}" y="${y + 6}" width="${w - 2}" height="28" rx="4"/><text x="${left + i * w + (w - 2) / 2}" y="${y + 20}" text-anchor="middle" dominant-baseline="central" style="font-size:12px">${beats(VALUES[k].six)}</text></g>`;
    }
  });
  return `<svg viewBox="0 0 ${left + 16 * unit + 4} ${8 + 5 * rowH}" role="img" aria-label="${t('Note values in one bar of 4/4', 'Notenwerte in einem 4/4-Takt')}">${g}</svg>`;
}

function valueTable() {
  const rows = ORDER.map(k => {
    const v = VALUES[k];
    return `<tr><td>${symbol(v.six)}</td><td>${symbol(v.six, true)}</td><td>${t(cap(v.en), cap(v.de))}<br><span class="muted small">${t(v.restEn, v.restDe)}</span></td><td><strong>${beats(v.six)}</strong></td></tr>`;
  }).join('');
  return `<div class="table-wrap"><table><tr><th>${t('Note', 'Note')}</th><th>${t('Rest', 'Pause')}</th><th>${t('Name', 'Name')}</th><th>${t('Beats in 4/4', 'Schläge im 4/4')}</th></tr>${rows}</table></div>`;
}

function sigTable() {
  const rows = [
    ['4/4', t('4 quarter notes', '4 Viertelnoten'), '1 2 3 4', t('Common time. Most pop and rock songs.', 'Der häufigste Takt. Die meisten Pop- und Rocksongs.')],
    ['3/4', t('3 quarter notes', '3 Viertelnoten'), '1 2 3', t('Waltz time. “Happy Birthday”.', 'Walzertakt. „Happy Birthday“.')],
    ['6/8', t('6 eighth notes', '6 Achtelnoten'), '1 2 3 4 5 6', t('Two groups of three eighths. Felt as 2 beats, on 1 and 4.', 'Zwei Gruppen aus drei Achteln. Gefühlt 2 Schläge, auf 1 und 4.')],
    ['2/2', t('2 half notes', '2 halbe Noten'), '1 2', t('Cut time (alla breve). Same bar length as 4/4, counted in 2.', 'Alla breve. Gleiche Taktlänge wie 4/4, in 2 gezählt.')],
  ];
  return `<div class="table-wrap"><table><tr><th>${t('Time sig.', 'Taktart')}</th><th>${t('One bar', 'Ein Takt')}</th><th>${t('Count', 'Zählen')}</th><th></th></tr>${rows.map(r => `<tr><td><strong>${r[0]}</strong></td><td>${r[1]}</td><td class="mono" style="white-space:nowrap">${r[2]}</td><td class="small">${r[3]}</td></tr>`).join('')}</table></div>`;
}

const q4 = { six: 4 };
const twoBars = () => rhythmLine([q4, q4, q4, q4, 'bar', q4, q4, q4, q4, 'end']);
const eighthsLine = () => rhythmLine([0, 0, 1, 1, 2, 2, 3, 3].map(g => ({ six: 2, beam: g })).concat(['end']));
const sixteenthsLine = () => rhythmLine([0, 0, 0, 0, 1, 1, 1, 1].map(g => ({ six: 1, beam: g })).concat([{ six: 8 }, 'end']));
const dottedLine = () => rhythmLine([{ six: 12 }, q4, 'bar', { six: 6 }, { six: 2 }, { six: 8 }, 'end']);
const tieLine = () => rhythmLine([{ six: 12 }, { six: 4, tie: true }, 'bar', { six: 4 }, { six: 4 }, { six: 8 }, 'end']);

function read() {
  return isDe() ? readDe() : readEn();
}

function readEn() {
  const fig = (svg, cap) => `<figure class="figure">${svg}<figcaption>${cap}</figcaption></figure>`;
  return `
<p><strong>Rhythm</strong> is when notes start and how long they last. On guitar, rhythm is mostly the strumming hand. Steady rhythm with simple chords sounds better than complex chords with shaky timing.</p>

<h2>Beat, tempo and bars</h2>
<ul>
  <li>The <strong>beat</strong> is the steady pulse of the music, the one you tap your foot to.</li>
  <li>The <strong>tempo</strong> is the speed of the beat in <strong>BPM</strong> (beats per minute). 60 BPM = 1 beat per second. 120 BPM = 2 beats per second.</li>
  <li>Beats are grouped into <strong>bars</strong> (also called measures). <strong>Bar lines</strong> separate the bars. A final bar line (thin + thick) marks the end.</li>
</ul>
${fig(twoBars(), 'Two bars of 4/4, four quarter notes each. Count “1 2 3 4 | 1 2 3 4”.')}

<h2>Time signatures</h2>
<p>The two numbers at the start of the music are the <strong>time signature</strong>:</p>
<ul>
  <li><strong>Top number</strong>: how many beats are in one bar.</li>
  <li><strong>Bottom number</strong>: which note value counts as one beat. 4 = quarter note, 2 = half note, 8 = eighth note.</li>
</ul>
<div class="formula">3/4 = 3 beats per bar, each beat a quarter note</div>
${sigTable()}
<div class="tip"><strong>6/8:</strong> the top number counts eighth notes, not the felt beats. The six eighths are grouped 1 2 3 | 4 5 6, so the bar has two main beats of a dotted quarter note each.</div>

<h2>Note values and rests</h2>
<p>A note's shape shows its length: a hollow or filled <strong>head</strong>, a <strong>stem</strong>, and <strong>flags</strong>. Each flag halves the length. Groups of eighth or sixteenth notes are joined by <strong>beams</strong> instead of flags. A <strong>rest</strong> is silence and lasts as long as the note of the same name.</p>
${valueTable()}
<p class="caption">British names: semibreve, minim, crotchet, quaver, semiquaver. The whole rest hangs below the line, the half rest sits on it.</p>
${fig(valueTree(), 'One bar of 4/4 = 1 whole = 2 halves = 4 quarters = 8 eighths = 16 sixteenths. Numbers = beats.')}

<h3>Dotted notes</h3>
<p>A dot after a note adds <strong>half of its value</strong>.</p>
<ul>
  <li>Dotted half note = 2 + 1 = <strong>3 beats</strong></li>
  <li>Dotted quarter note = 1 + ½ = <strong>1½ beats</strong></li>
  <li>Dotted eighth note = ½ + ¼ = <strong>¾ beat</strong></li>
</ul>
${fig(dottedLine(), 'Dotted half + quarter = 4 beats. Dotted quarter + eighth + half = 4 beats.')}

<h3>Ties</h3>
<p>A <strong>tie</strong> is a curved line between two notes of the same pitch. Play the first note and hold it through the second; the second note is not played again. Ties let a note last across a bar line. A similar curve between notes of different pitches is a slur: it means play them smoothly connected.</p>
${fig(tieLine(), 'The quarter note at the end of bar 1 is tied to the first quarter note of bar 2: one note, 2 beats long.')}

<h2>Counting</h2>
<p>Count out loud while you play. The numbers are the beats; the syllables in between split each beat.</p>
<ul>
  <li><strong>Quarter notes</strong>: “1 2 3 4”</li>
  <li><strong>Eighth notes</strong>: “1 + 2 + 3 + 4 +”, said “one and two and”. The <strong>+</strong> is exactly halfway between two beats.</li>
  <li><strong>Sixteenth notes</strong>: “1 e + a 2 e + a …”, said “one ee and uh”.</li>
</ul>
${fig(eighthsLine(), '8 eighth notes, beamed in pairs, one pair per beat.')}
${fig(grid({ nBeats: 4, sub: 2 }), 'Eighths in 4/4: 1 + 2 + 3 + 4 +')}
${fig(sixteenthsLine(), '8 sixteenth notes (two beams) and a half note.')}
${fig(grid({ nBeats: 4, sub: 4 }), 'Sixteenths in 4/4: 1 e + a 2 e + a 3 e + a 4 e + a')}
<p>Eighths in 3/4 are counted “1 + 2 + 3 +”. In 6/8 count “1 2 3 4 5 6” with the weight on 1 and 4.</p>

<h2>Strumming</h2>
<p>The strumming hand moves down and up all the time, like a pendulum, in eighth notes:</p>
<ul>
  <li><strong>Down</strong> (D, ↓) on the numbers: 1 2 3 4</li>
  <li><strong>Up</strong> (U, ↑) on the “+”</li>
</ul>
<p>When a pattern leaves out a strum, the hand still makes the movement but misses the strings. This is a <strong>ghost strum</strong>. The motion never stops, so the timing stays steady and every down strum lands on a beat. In the grids, a grey dashed arrow is a ghost strum.</p>
<div class="tip"><strong>Sixteenth patterns:</strong> the hand moves twice as fast. Down on 1 and +, up on e and a.</div>

<h3>Common patterns in 4/4</h3>
<p><strong>1. All downs</strong> on the beats: D D D D. Start here.</p>
<figure class="figure">${patternGrid(PATTERNS[0])}</figure>
<p><strong>2. Eighths</strong>: D U D U D U D U. Every movement hits the strings.</p>
<figure class="figure">${patternGrid(PATTERNS[1])}</figure>
<p><strong>3. D – D U D – D U</strong>: ghost strums on the + of 1 and the + of 3.</p>
<figure class="figure">${patternGrid(PATTERNS[2])}</figure>
<p><strong>4. D – D U – U D U</strong>: the folk/pop pattern, often written <strong>D D U U D U</strong>. Both names describe the same strokes. Beat 3 is a ghost down strum, so two up strums come in a row.</p>
<figure class="figure">${patternGrid(PATTERNS[3])}</figure>
<div class="tip"><strong>Practice:</strong> Set a metronome to 60–70 BPM. Count out loud and play one pattern on one chord until it is steady. Then change chord on beat 1 of each bar. Raise the tempo by 5 BPM at a time.</div>`;
}

function readDe() {
  const fig = (svg, cap) => `<figure class="figure">${svg}<figcaption>${cap}</figcaption></figure>`;
  return `
<p><strong>Rhythmus</strong> bestimmt, wann Töne beginnen und wie lange sie dauern. Auf der Gitarre kommt der Rhythmus vor allem von der Schlaghand. Einfache Akkorde mit festem Rhythmus klingen besser als schwere Akkorde mit wackligem Timing.</p>

<h2>Grundschlag, Tempo und Takte</h2>
<ul>
  <li>Der <strong>Grundschlag</strong> (Beat) ist der gleichmäßige Puls der Musik, den du mit dem Fuß mitklopfst.</li>
  <li>Das <strong>Tempo</strong> ist die Geschwindigkeit des Grundschlags in <strong>BPM</strong> (Schläge pro Minute). 60 BPM = 1 Schlag pro Sekunde. 120 BPM = 2 Schläge pro Sekunde.</li>
  <li>Schläge werden zu <strong>Takten</strong> zusammengefasst. <strong>Taktstriche</strong> trennen die Takte. Ein Schlussstrich (dünn + dick) markiert das Ende.</li>
</ul>
${fig(twoBars(), 'Zwei Takte im 4/4-Takt mit je vier Viertelnoten. Zähle „1 2 3 4 | 1 2 3 4“.')}

<h2>Taktarten</h2>
<p>Die beiden Zahlen am Anfang der Noten sind die <strong>Taktart</strong>:</p>
<ul>
  <li><strong>Obere Zahl</strong>: wie viele Schläge ein Takt hat.</li>
  <li><strong>Untere Zahl</strong>: welcher Notenwert als ein Schlag zählt. 4 = Viertelnote, 2 = halbe Note, 8 = Achtelnote.</li>
</ul>
<div class="formula">3/4 = 3 Schläge pro Takt, jeder Schlag eine Viertelnote</div>
${sigTable()}
<div class="tip"><strong>6/8:</strong> Die obere Zahl zählt Achtelnoten, nicht die gefühlten Schläge. Die sechs Achtel sind als 1 2 3 | 4 5 6 gruppiert, der Takt hat also zwei Hauptschläge von je einer punktierten Viertelnote.</div>

<h2>Notenwerte und Pausen</h2>
<p>Die Form einer Note zeigt ihre Länge: ein hohler oder gefüllter <strong>Notenkopf</strong>, ein <strong>Notenhals</strong> und <strong>Fähnchen</strong>. Jedes Fähnchen halbiert die Länge. Gruppen von Achtel- oder Sechzehntelnoten werden statt mit Fähnchen mit <strong>Balken</strong> verbunden. Eine <strong>Pause</strong> ist Stille und dauert so lange wie die gleichnamige Note.</p>
${valueTable()}
<p class="caption">Im britischen Englisch heißen sie semibreve, minim, crotchet, quaver und semiquaver. Die ganze Pause hängt unter der Linie, die halbe Pause sitzt darauf.</p>
${fig(valueTree(), 'Ein 4/4-Takt = 1 ganze = 2 halbe = 4 Viertel = 8 Achtel = 16 Sechzehntel. Zahlen = Schläge.')}

<h3>Punktierte Noten</h3>
<p>Ein Punkt hinter einer Note verlängert sie um <strong>die Hälfte ihres Werts</strong>.</p>
<ul>
  <li>Punktierte halbe Note = 2 + 1 = <strong>3 Schläge</strong></li>
  <li>Punktierte Viertelnote = 1 + ½ = <strong>1½ Schläge</strong></li>
  <li>Punktierte Achtelnote = ½ + ¼ = <strong>¾ Schlag</strong></li>
</ul>
${fig(dottedLine(), 'Punktierte halbe + Viertel = 4 Schläge. Punktierte Viertel + Achtel + halbe = 4 Schläge.')}

<h3>Haltebogen</h3>
<p>Ein <strong>Haltebogen</strong> verbindet zwei Noten gleicher Tonhöhe. Spiel die erste Note und halte sie durch die zweite; die zweite wird nicht neu angeschlagen. Mit Haltebögen dauert ein Ton über den Taktstrich hinaus. Ein ähnlicher Bogen zwischen verschiedenen Tönen ist ein Bindebogen: Er bedeutet, die Töne gebunden zu spielen.</p>
${fig(tieLine(), 'Die Viertelnote am Ende von Takt 1 ist mit der ersten Viertelnote von Takt 2 verbunden: ein Ton, 2 Schläge lang.')}

<h2>Zählen</h2>
<p>Zähl beim Spielen laut mit. Die Zahlen sind die Schläge, die Silben dazwischen teilen jeden Schlag.</p>
<ul>
  <li><strong>Viertelnoten</strong>: „1 2 3 4“</li>
  <li><strong>Achtelnoten</strong>: „1 + 2 + 3 + 4 +“, gesprochen „eins und zwei und“. Das <strong>+</strong> liegt genau in der Mitte zwischen zwei Schlägen.</li>
  <li><strong>Sechzehntelnoten</strong>: „1 e + e 2 e + e …“, gesprochen „eins e und e“. Englische Lehrbücher zählen „1 e + a“; beide Zählweisen meinen dieselben Positionen.</li>
</ul>
${fig(eighthsLine(), '8 Achtelnoten, paarweise mit Balken verbunden, ein Paar pro Schlag.')}
${fig(grid({ nBeats: 4, sub: 2 }), 'Achtel im 4/4-Takt: 1 + 2 + 3 + 4 +')}
${fig(sixteenthsLine(), '8 Sechzehntelnoten (zwei Balken) und eine halbe Note.')}
${fig(grid({ nBeats: 4, sub: 4 }), 'Sechzehntel im 4/4-Takt: 1 e + e 2 e + e 3 e + e 4 e + e')}
<p>Achtel im 3/4-Takt zählst du „1 + 2 + 3 +“. Im 6/8-Takt zählst du „1 2 3 4 5 6“, betont auf 1 und 4.</p>

<h2>Schlagmuster</h2>
<p>Die Schlaghand bewegt sich ständig ab und auf, wie ein Pendel, in Achteln:</p>
<ul>
  <li><strong>Abschlag</strong> (↓) auf den Zahlen: 1 2 3 4</li>
  <li><strong>Aufschlag</strong> (↑) auf dem „+“</li>
</ul>
<p>Lässt ein Muster einen Schlag aus, macht die Hand die Bewegung trotzdem, verfehlt aber die Saiten. Das ist ein <strong>Luftschlag</strong>. Die Bewegung hört nie auf, so bleibt das Timing gleichmäßig und jeder Abschlag fällt auf einen Schlag. In den Rastern ist ein grauer gestrichelter Pfeil ein Luftschlag.</p>
<div class="tip"><strong>Sechzehntel-Muster:</strong> Die Hand bewegt sich doppelt so schnell. Abschlag auf 1 und +, Aufschlag auf den beiden e.</div>

<h3>Gängige Muster im 4/4-Takt</h3>
<p><strong>1. Nur Abschläge</strong> auf den Schlägen: ↓ ↓ ↓ ↓. Fang hier an.</p>
<figure class="figure">${patternGrid(PATTERNS[0])}</figure>
<p><strong>2. Achtel</strong>: ↓ ↑ ↓ ↑ ↓ ↑ ↓ ↑. Jede Bewegung trifft die Saiten.</p>
<figure class="figure">${patternGrid(PATTERNS[1])}</figure>
<p><strong>3. ↓ – ↓ ↑ ↓ – ↓ ↑</strong>: Luftschläge auf dem + von 1 und dem + von 3.</p>
<figure class="figure">${patternGrid(PATTERNS[2])}</figure>
<p><strong>4. ↓ – ↓ ↑ – ↑ ↓ ↑</strong>: das Folk/Pop-Muster, oft kurz <strong>↓ ↓↑ ↑↓↑</strong> geschrieben (englisch D D U U D U). Beide Schreibweisen beschreiben dieselben Schläge. Auf Schlag 3 liegt ein Luftschlag abwärts, deshalb folgen zwei Aufschläge direkt aufeinander.</p>
<figure class="figure">${patternGrid(PATTERNS[3])}</figure>
<div class="tip"><strong>Übung:</strong> Stell ein Metronom auf 60–70 BPM. Zähl laut mit und spiel ein Muster auf einem Akkord, bis es gleichmäßig ist. Wechsle dann den Akkord jeweils auf Schlag 1 eines Takts. Erhöhe das Tempo in Schritten von 5 BPM.</div>`;
}

// ---- Playback loop with Web Audio lookahead scheduling.
// A short timer (every `interval` ms) schedules every step that starts within the next `lookahead` seconds
// at an exact AudioContext time. The timer only decides *what* to schedule; the audio clock decides *when* it sounds.
export function createLoop({ now, steps, stepDur, onStep, onShow, alive, lookahead = 0.12, interval = 25, timers = globalThis }) {
  let timer = null;
  let next = 0;
  let i = 0;
  const queue = [];
  function tick() {
    if (!alive()) return stop();
    const t = now();
    // Timer was throttled (e.g. tab in the background): jump ahead instead of a burst of late notes.
    if (next < t - 0.1) next = t + 0.03;
    while (next < t + lookahead) {
      const n = steps();
      if (i >= n) i = 0;
      onStep(i, next);
      queue.push([next, i]);
      next += stepDur();
      i = (i + 1) % n;
    }
    let show = null;
    while (queue.length && queue[0][0] <= t) show = queue.shift()[1];
    if (show !== null) onShow(show);
    timer = timers.setTimeout(tick, interval);
  }
  function stop() {
    if (timer !== null) timers.clearTimeout(timer);
    timer = null;
    queue.length = 0;
    onShow(-1);
  }
  function start() {
    stop();
    const t = now();
    if (t === null) return;
    i = 0;
    next = t + 0.06;
    tick();
  }
  return { start, stop, get running() { return timer !== null; } };
}

function explore(el) {
  let bpm = 80;
  let meter = 4;
  let pat = PATTERNS[3];
  let chord = 'G';
  let click = true;
  let mode = null; // 'metro' | 'strum' | null

  const sub = () => (mode === 'strum' ? 2 : 1);
  const stepsNow = () => (mode === 'strum' ? pat.strokes.length : meter);
  const loop = createLoop({
    now: audioNow,
    steps: stepsNow,
    stepDur: () => 60 / bpm / sub(),
    alive: () => el.isConnected,
    onStep: (i, at) => {
      if (mode === 'metro') return clickAt(at, i === 0);
      const s = pat.strokes;
      if (click && i % 2 === 0) clickAt(at, i === 0);
      if (s[i] === '-') return;
      // strings ring until the next real strum (a real strum cuts the previous one off)
      let k = 1;
      while (k < s.length && s[(i + k) % s.length] === '-') k++;
      const ring = Math.min(1.6, k * (60 / bpm / 2) + 0.06);
      strumAt(chordMidis(chord), at, s[i], { dur: ring, gain: i === 0 ? 0.12 : 0.1 });
    },
    onShow: i => {
      el.querySelectorAll('[data-i].on, [data-i].root').forEach(c => c.classList.remove('on', 'root'));
      if (i < 0 || !mode) return;
      const c = el.querySelector(`#${mode === 'metro' ? 'metgrid' : 'strumgrid'} [data-i="${i}"]`);
      // accented (amber) box lights up red, the others green
      if (c) c.classList.add(c.classList.contains('amber') ? 'root' : 'on');
    },
  });

  const toggle = m => {
    if (mode === m) {
      loop.stop();
      mode = null;
    } else {
      loop.stop();
      mode = m;
      loop.start();
      if (!loop.running) mode = null; // no Web Audio
    }
    render();
  };

  const setBpm = v => {
    bpm = Math.max(50, Math.min(160, v));
    el.querySelector('#bpm').textContent = bpm;
    el.querySelector('#tempo').value = bpm;
  };

  const render = () => {
    el.innerHTML = `
<p class="muted small">${t('Set the tempo, then start the metronome or a strumming pattern. Only one plays at a time.', 'Stell das Tempo ein und starte dann das Metronom oder ein Schlagmuster. Es läuft immer nur eines.')}</p>
<div class="out">
  <div class="control-label">${t('Tempo', 'Tempo')}</div>
  <div class="row" style="align-items:center;justify-content:space-between;margin:4px 0">
    <button class="chip" data-d="-5">−5</button><button class="chip" data-d="-1">−1</button>
    <div style="text-align:center;min-width:72px"><span class="big" id="bpm">${bpm}</span> <span class="muted small">BPM</span></div>
    <button class="chip" data-d="1">+1</button><button class="chip" data-d="5">+5</button>
  </div>
  <input type="range" id="tempo" min="50" max="160" step="1" value="${bpm}" aria-label="${t('Tempo in BPM', 'Tempo in BPM')}" style="width:100%;accent-color:var(--accent)">
</div>

<h3>${t('Metronome', 'Metronom')}</h3>
<div class="control"><div class="control-label">${t('Time signature', 'Taktart')}</div><div class="chips">${[3, 4].map(m => `<button class="chip ${m === meter ? 'active' : ''}" data-meter="${m}">${m}/4</button>`).join('')}</div></div>
<div class="figure" style="max-width:${meter * 60}px;margin:10px auto">${grid({ nBeats: meter, sub: 1, accent: [0], id: 'metgrid' })}</div>
<p class="caption">${t('Beat 1 is accented: higher and louder.', 'Schlag 1 ist betont: höher und lauter.')}</p>
<button class="btn block ${mode === 'metro' ? 'secondary' : ''}" id="metplay">${mode === 'metro' ? t('■ Stop', '■ Stopp') : t('▶ Start metronome', '▶ Metronom starten')}</button>

<h3>${t('Strumming pattern', 'Schlagmuster')}</h3>
<div class="control"><div class="control-label">${t('Pattern', 'Muster')}</div><div class="chips">${PATTERNS.map(p => `<button class="chip ${p === pat ? 'active' : ''}" data-pat="${p.id}">${p.name()}</button>`).join('')}</div></div>
<div class="control"><div class="control-label">${t('Chord', 'Akkord')}</div><div class="chips">${Object.keys(STRUM_CHORDS).map(c => `<button class="chip ${c === chord ? 'active' : ''}" data-chord="${c}">${c}</button>`).join('')}</div></div>
<div class="out"><div class="muted small">${pat.beats}/4</div><div class="big" style="font-size:20px">${strokeText(pat.strokes)}</div></div>
<div class="figure">${patternGrid(pat, { id: 'strumgrid' })}</div>
<p class="caption">${t('↓ down, ↑ up, grey dashed = ghost strum (the hand moves but misses the strings)', '↓ Abschlag, ↑ Aufschlag, grau gestrichelt = Luftschlag (die Hand bewegt sich, trifft aber keine Saite)')}</p>
<div class="seg small" style="margin:10px 0"><button data-click="1" class="${click ? 'active' : ''}">${t('Click on', 'Klick an')}</button><button data-click="0" class="${!click ? 'active' : ''}">${t('Click off', 'Klick aus')}</button></div>
<button class="btn block ${mode === 'strum' ? 'secondary' : ''}" id="strumplay">${mode === 'strum' ? t('■ Stop', '■ Stopp') : t('▶ Play pattern', '▶ Muster abspielen')}</button>`;

    el.querySelectorAll('[data-d]').forEach(b => (b.onclick = () => setBpm(bpm + +b.dataset.d)));
    el.querySelector('#tempo').oninput = e => setBpm(+e.target.value);
    el.querySelectorAll('[data-meter]').forEach(b => (b.onclick = () => { meter = +b.dataset.meter; render(); }));
    el.querySelectorAll('[data-pat]').forEach(b => (b.onclick = () => { pat = PATTERNS.find(p => p.id === b.dataset.pat); render(); }));
    el.querySelectorAll('[data-chord]').forEach(b => (b.onclick = () => { chord = b.dataset.chord; render(); }));
    el.querySelectorAll('[data-click]').forEach(b => (b.onclick = () => { click = b.dataset.click === '1'; render(); }));
    el.querySelector('#metplay').onclick = () => toggle('metro');
    el.querySelector('#strumplay').onclick = () => toggle('strum');
  };
  render();
}

// ---- Questions
const BEAT_STRINGS = [16, 12, 8, 6, 4, 3, 2, 1];

// Answer plus 3 neighbouring values, longest first
function beatOptions(six) {
  const i = BEAT_STRINGS.indexOf(six);
  const lo = Math.max(0, Math.min(i - randInt(1, 2), BEAT_STRINGS.length - 4));
  return BEAT_STRINGS.slice(lo, lo + 4);
}

function qBeats() {
  const kind = rand(['note', 'note', 'dotted', 'dotted', 'rest']);
  const six = kind === 'dotted' ? rand([12, 6, 3]) : rand(ORDER.map(k => VALUES[k].six));
  const rest = kind === 'rest';
  const name = noteName(six, rest);
  let explain;
  if (kind === 'dotted') {
    const plain = (six * 2) / 3;
    explain = t(
      `${cap(noteName(plain))} = ${beats(plain)} ${beatWord(plain)}. The dot adds half of that: ${beats(plain)} + ${beats(plain / 2)} = ${beats(six)} ${beatWord(six)}.`,
      `${cap(noteName(plain))} = ${beats(plain)} ${beatWord(plain)}. Der Punkt addiert die Hälfte davon: ${beats(plain)} + ${beats(plain / 2)} = ${beats(six)} ${beatWord(six)}.`,
    );
  } else {
    explain = t(
      `In 4/4: whole 4, half 2, quarter 1, eighth ½, sixteenth ¼ beat.${rest ? ' A rest lasts as long as the note of the same name.' : ''}`,
      `Im 4/4-Takt: ganze 4, halbe 2, Viertel 1, Achtel ½, Sechzehntel ¼ Schlag.${rest ? ' Eine Pause dauert so lange wie die gleichnamige Note.' : ''}`,
    );
  }
  return {
    kind: 'choice',
    prompt: t(`In 4/4, how many beats does ${/^[aeiou]/i.test(name) ? 'an' : 'a'} <strong>${name}</strong> last?`, `Wie viele Schläge dauert eine <strong>${name}</strong> im 4/4-Takt?`),
    options: beatOptions(six).map(beats),
    answer: beats(six),
    keepOrder: true,
    visual: rest ? undefined : symbolWide(six),
    explain,
  };
}

function qNoteName() {
  const six = rand(ORDER.map(k => VALUES[k].six));
  const pool = shuffle(ORDER.map(k => VALUES[k].six).filter(s => s !== six)).slice(0, 3).concat([six]).sort((a, b) => b - a);
  return {
    kind: 'choice',
    prompt: t('Which note value is this?', 'Welcher Notenwert ist das?'),
    visual: symbolWide(six),
    options: pool.map(s => cap(noteName(s))),
    answer: cap(noteName(six)),
    keepOrder: true,
    cols: 1,
    explain: t(
      'Hollow head without stem = whole. Hollow head with stem = half. Filled head = quarter. Each flag halves the length: 1 flag = eighth, 2 flags = sixteenth.',
      'Hohler Kopf ohne Hals = ganze Note. Hohler Kopf mit Hals = halbe Note. Gefüllter Kopf = Viertelnote. Jedes Fähnchen halbiert die Länge: 1 Fähnchen = Achtel, 2 Fähnchen = Sechzehntel.',
    ),
  };
}

// Time signatures: top, bottom (bottom 2/4/8 = half/quarter/eighth)
const SIGS = [[4, 4], [3, 4], [2, 4], [6, 8], [2, 2], [3, 8]];
const unitKey = b => ({ 2: 'half', 4: 'quarter', 8: 'eighth' })[b];
const plural = (key, n) => {
  const v = VALUES[key];
  return n === 1 ? t(v.en, v.de) : t(v.enPl, v.dePl);
};

function qPerBar() {
  for (;;) {
    const [top, bottom] = rand([[4, 4], [4, 4], [3, 4], [6, 8], [2, 2]]);
    const key = rand(['half', 'quarter', 'eighth', 'sixteenth']);
    const unit = VALUES[unitKey(bottom)].six;
    const barSix = top * unit;
    const val = VALUES[key].six;
    if (barSix % val || barSix / val < 2) continue;
    if (bottom === 8 && key === 'quarter') continue; // 6/8 is felt in dotted quarters, not quarters
    const n = barSix / val;
    const opts = new Set([n]);
    const near = [2, 3, 4, 6, 8, 12, 16, 24, 32].filter(x => x !== n);
    shuffle(near.filter(x => x > n / 3 && x < n * 3)).forEach(x => opts.size < 4 && opts.add(x));
    shuffle(near).forEach(x => opts.size < 4 && opts.add(x));
    const ratio = unit / val;
    const step = ratio === 1
      ? ''
      : ratio > 1
      ? t(`1 ${plural(unitKey(bottom), 1)} = ${ratio} ${plural(key, ratio)}, so ${top} × ${ratio} = ${n}.`, `1 ${plural(unitKey(bottom), 1)} = ${ratio} ${plural(key, ratio)}, also ${top} × ${ratio} = ${n}.`)
      : t(`1 ${plural(key, 1)} = ${1 / ratio} ${plural(unitKey(bottom), 1 / ratio)}, so ${top} ÷ ${1 / ratio} = ${n}.`, `1 ${plural(key, 1)} = ${1 / ratio} ${plural(unitKey(bottom), 1 / ratio)}, also ${top} ÷ ${1 / ratio} = ${n}.`);
    return {
      kind: 'choice',
      prompt: t(`How many <strong>${plural(key, 2)}</strong> fill one bar of <strong>${top}/${bottom}</strong>?`, `Wie viele <strong>${plural(key, 2)}</strong> füllen einen Takt im <strong>${top}/${bottom}</strong>?`),
      options: [...opts].sort((a, b) => a - b).map(String),
      answer: String(n),
      keepOrder: true,
      explain: t(`One bar of ${top}/${bottom} = ${top} ${plural(unitKey(bottom), top)}. `, `Ein Takt im ${top}/${bottom} = ${top} ${plural(unitKey(bottom), top)}. `) + step,
    };
  }
}

function qSigMeaning() {
  const [top, bottom] = rand(SIGS);
  const compound = bottom === 8 && top % 3 === 0;
  if (!compound && Math.random() < 0.4) {
    const which = rand(['top', 'bottom']);
    const opts = [
      t('How many beats are in one bar', 'Wie viele Schläge ein Takt hat'),
      t('Which note value is one beat', 'Welcher Notenwert ein Schlag ist'),
      t('The tempo in BPM', 'Das Tempo in BPM'),
      t('How many bars the song has', 'Wie viele Takte der Song hat'),
    ];
    return {
      kind: 'choice',
      prompt: t(`In <strong>${top}/${bottom}</strong>, what does the <strong>${which}</strong> number (${which === 'top' ? top : bottom}) tell you?`, `Was sagt dir in <strong>${top}/${bottom}</strong> die <strong>${which === 'top' ? 'obere' : 'untere'}</strong> Zahl (${which === 'top' ? top : bottom})?`),
      options: opts,
      answer: opts[which === 'top' ? 0 : 1],
      keepOrder: true,
      cols: 1,
      explain: t(`Top = beats per bar (${top}). Bottom = the note value of one beat (${bottom} = ${VALUES[unitKey(bottom)].en}).`, `Oben = Schläge pro Takt (${top}). Unten = Notenwert eines Schlags (${bottom} = ${VALUES[unitKey(bottom)].de}).`),
    };
  }
  const say = (n, b) => t(`${n} ${plural(unitKey(b), n)} per bar`, `${n} ${plural(unitKey(b), n)} pro Takt`);
  const answer = say(top, bottom);
  const cands = [];
  for (const n of [2, 3, 4, 6]) for (const b of [2, 4, 8]) if ((n !== top || b !== bottom) && n * bottom !== top * b && (n === top || b === bottom || n === bottom)) cands.push(say(n, b));
  return {
    kind: 'choice',
    prompt: t(`What does the time signature <strong>${top}/${bottom}</strong> mean?`, `Was bedeutet die Taktart <strong>${top}/${bottom}</strong>?`),
    options: [answer, ...shuffle(cands).slice(0, 3)],
    answer,
    cols: 1,
    explain: t('Top number = how many beats per bar. Bottom number = which note value is one beat (2 = half, 4 = quarter, 8 = eighth).', 'Obere Zahl = wie viele Schläge pro Takt. Untere Zahl = welcher Notenwert ein Schlag ist (2 = halbe, 4 = Viertel, 8 = Achtel).') + (compound ? t(' In 6/8 the 8 is the counting unit: the bar is felt as 2 dotted-quarter beats of 3 eighths each.', ' Im 6/8-Takt ist die 8 die Zähleinheit: Der Takt wird in 2 Schlägen zu je 3 Achteln (punktierte Viertel) empfunden.') : ''),
  };
}

function qSigName() {
  const items = [
    ['4/4', t('<strong>Common time</strong>: four quarter-note beats per bar', '<strong>Der häufigste Takt</strong> in Pop und Rock: vier Viertel pro Takt')],
    ['3/4', t('<strong>Waltz time</strong>: three quarter-note beats per bar', '<strong>Walzertakt</strong>: drei Viertel pro Takt')],
    ['6/8', t('Six eighth notes per bar in <strong>two groups of three</strong>', 'Sechs Achtel pro Takt in <strong>zwei Dreiergruppen</strong>')],
    ['2/2', t('<strong>Cut time</strong> (alla breve): two half-note beats per bar', '<strong>Alla breve</strong>: zwei halbe Noten pro Takt')],
  ];
  const [answer, desc] = rand(items);
  return {
    kind: 'choice',
    prompt: t(`Which time signature is this? ${desc}.`, `Welche Taktart ist das? ${desc}.`),
    options: items.map(i => i[0]),
    answer,
    keepOrder: true,
    explain: t('4/4 = common time, 3/4 = waltz, 6/8 = 2 groups of 3 eighths, 2/2 = cut time.', '4/4 = häufigster Takt, 3/4 = Walzer, 6/8 = 2 Gruppen aus 3 Achteln, 2/2 = alla breve.'),
  };
}

function qNextCount() {
  const sub = rand([2, 4, 4]);
  const labels = countLabels(4, sub);
  const p = randInt(2, labels.length - 1);
  const answer = labels[p];
  const beat = Math.floor(p / sub) + 1;
  const opts = new Set(sub === 4 ? sixteenthSyl().slice(1) : ['+']);
  opts.add(String(beat));
  opts.add(String((beat % 4) + 1));
  opts.add(answer);
  const shown = labels.slice(0, p).join(' ');
  return {
    kind: 'choice',
    prompt: t(`Counting ${sub === 4 ? 'sixteenths' : 'eighths'} in 4/4, what comes next?<br><span class="mono">${shown} <strong>?</strong></span>`, `Du zählst ${sub === 4 ? 'Sechzehntel' : 'Achtel'} im 4/4-Takt. Was kommt als Nächstes?<br><span class="mono">${shown} <strong>?</strong></span>`),
    options: [...opts],
    answer,
    explain: sub === 4
      ? t('Sixteenths: 1 e + a 2 e + a 3 e + a 4 e + a.', 'Sechzehntel: 1 e + e 2 e + e 3 e + e 4 e + e.')
      : t('Eighths: 1 + 2 + 3 + 4 +.', 'Achtel: 1 + 2 + 3 + 4 +.'),
  };
}

function qCountPos() {
  const labels = countLabels(4, 2);
  const p = randInt(1, 7);
  const answer = labels[p];
  const idx = shuffle([p - 2, p - 1, p + 1, p + 2].filter(i => i >= 0 && i < 8)).slice(0, 3);
  return {
    kind: 'choice',
    prompt: t(`Counting eighths in 4/4, on which count does <strong>eighth note number ${p + 1}</strong> fall?`, `Du zählst Achtel im 4/4-Takt. Auf welche Zählzeit fällt die <strong>${p + 1}. Achtelnote</strong>?`),
    options: [p, ...idx].sort((a, b) => a - b).map(i => labels[i].replace(/^\+$/, `${Math.floor(i / 2) + 1} +`)),
    answer: answer === '+' ? `${Math.floor(p / 2) + 1} +` : answer,
    keepOrder: true,
    explain: t('Odd-numbered eighths fall on the beats (1 2 3 4), even-numbered ones on the “+”.', 'Achtel mit ungerader Nummer fallen auf die Schläge (1 2 3 4), die mit gerader Nummer auf das „+“.'),
  };
}

const countAt = (p, i) => (i % 2 === 0 ? String(i / 2 + 1) : `${Math.floor(i / 2) + 1} +`);

function qStrokeDir() {
  const p = rand(PATTERNS.slice(1, 4));
  const real = [...p.strokes].map((s, i) => (s === '-' ? -1 : i)).filter(i => i >= 0);
  const i = rand(real);
  const opts = [t('Down ↓', 'Abschlag ↓'), t('Up ↑', 'Aufschlag ↑')];
  return {
    kind: 'choice',
    prompt: t(`Which stroke falls on <strong>${countAt(p, i)}</strong>?`, `Welche Schlagrichtung fällt auf <strong>${countAt(p, i)}</strong>?`),
    visual: patternGrid(p, { hide: i }),
    options: opts,
    answer: opts[i % 2 === 0 ? 0 : 1],
    keepOrder: true,
    explain: t('The hand moves down on the numbers and up on the “+”, also during ghost strums.', 'Die Hand geht auf den Zahlen nach unten und auf dem „+“ nach oben, auch bei Luftschlägen.'),
  };
}

function qUpCounts() {
  const p = rand(PATTERNS.slice(1, 4));
  const ups = s => [...s].map((c, i) => (c === 'U' ? countAt(null, i) : null)).filter(Boolean).join(', ');
  const answer = ups(p.strokes);
  const opts = new Set([answer]);
  // same counts moved onto the beats (a typical mistake), other patterns, random sets of + counts
  opts.add([...p.strokes].map((c, i) => (c === 'U' ? String(Math.floor(i / 2) + 1) : null)).filter(Boolean).join(', '));
  shuffle(PATTERNS.slice(1, 4)).forEach(o => opts.size < 4 && opts.add(ups(o.strokes)));
  while (opts.size < 4) {
    const k = randInt(2, 3);
    opts.add(shuffle([1, 3, 5, 7]).slice(0, k).sort().map(i => countAt(null, i)).join(', '));
  }
  return {
    kind: 'choice',
    prompt: t(`In the pattern <strong>${strokeText(p.strokes)}</strong> (counted 1 + 2 + 3 + 4 +), on which counts do you strum <strong>up</strong>?`, `Auf welchen Zählzeiten spielst du im Muster <strong>${strokeText(p.strokes)}</strong> (gezählt 1 + 2 + 3 + 4 +) einen <strong>Aufschlag</strong>?`),
    options: [...opts].slice(0, 4),
    answer,
    cols: 1,
    explain: t(`Up strums always fall on a “+”. Here: ${answer}.`, `Aufschläge fallen immer auf ein „+“. Hier: ${answer}.`),
  };
}

function qFillBar() {
  for (;;) {
    const answer = rand([12, 8, 6, 4, 2]);
    let rem = 16 - answer;
    const given = [];
    while (rem > 0) {
      const v = rand([8, 6, 4, 4, 2].filter(x => x <= rem));
      given.push(v);
      rem -= v;
    }
    if (given.length > 5) continue;
    const pool = [12, 8, 6, 4, 2];
    const opts = shuffle(pool.filter(x => x !== answer)).slice(0, 3).concat([answer]).sort((a, b) => b - a);
    const sum = given.map(beats).join(' + ');
    return {
      kind: 'choice',
      prompt: t('Which note completes this bar of 4/4?', 'Welche Note ergänzt diesen 4/4-Takt?'),
      visual: rhythmLine([...given.map(six => ({ six })), { q: true }, 'end'], { minWidth: 300 }),
      options: opts.map(s => cap(noteName(s))),
      answer: cap(noteName(answer)),
      keepOrder: true,
      cols: 1,
      explain: t(
        `A bar of 4/4 holds 4 beats. The notes shown: ${sum} = ${beats(16 - answer)} ${beatWord(16 - answer)}. Missing: ${beats(answer)} ${beatWord(answer)} → ${noteName(answer)}.`,
        `Ein 4/4-Takt hat 4 Schläge. Die gezeigten Noten: ${sum} = ${beats(16 - answer)} ${beatWord(16 - answer)}. Es fehlt: ${beats(answer)} ${beatWord(answer)} → ${noteName(answer)}.`,
      ),
    };
  }
}

export default {
  id: 'rhythm',
  get title() { return t('Rhythm & strumming', 'Rhythmus & Schlagtechnik'); },
  get blurb() { return t('Time signatures, note values, counting, strumming patterns, metronome', 'Taktarten, Notenwerte, Zählen, Schlagmuster, Metronom'); },
  read,
  explore,
  questions: [qBeats, qBeats, qNoteName, qPerBar, qSigMeaning, qSigName, qNextCount, qCountPos, qStrokeDir, qUpCounts, qFillBar, qFillBar],
};
