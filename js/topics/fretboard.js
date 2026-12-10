import { fretboard } from '../svg.js';
import { SHARP_NAMES, fretPc, fretMidi, plainName, isNatural, fretOf, rand, randInt, shuffle, STRINGS } from '../theory.js';
import { playNote, playMelody } from '../audio.js';

const NAT = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const natDots = s => {
  const d = [];
  for (let f = 0; f <= 12; f++) {
    const p = fretPc(s, f);
    if (isNatural(p)) d.push({ string: s, fret: f, label: SHARP_NAMES[p], tone: f === 0 || f === 12 ? 'root' : 'normal' });
  }
  return d;
};

// Octave shape from (s,f): two strings up; +2 frets from E/A, +3 from D/G
export function octaveOf(s, f) {
  if (s <= 1) return { string: s + 2, fret: f + 2 };
  if (s <= 3) return { string: s + 2, fret: f + 3 };
  return null;
}

function read() {
  return `
<p>Scale patterns, barre chords and key changes all depend on <strong>finding notes fast</strong>. Learn the notes on the two <strong>root strings</strong>, low E and A. Use <strong>octave shapes</strong> to find the same notes on the other strings.</p>

<h2>The musical alphabet</h2>
<p>Music uses 12 notes. Seven are natural notes, named with a letter. The other five are sharps or flats between them:</p>
<div class="formula">A · A♯/B♭ · B · C · C♯/D♭ · D · D♯/E♭ · E · F · F♯/G♭ · G · G♯/A♭</div>
<div class="tip"><strong>Remember:</strong> B–C and E–F have <strong>no sharp between them</strong>. These pairs are one fret apart. All other neighbouring letters are two frets apart.</div>
<p>One fret = one half step. Twelve frets up, you reach the same note one octave higher.</p>

<h2>Root string 1: low E</h2>
<figure class="figure">${fretboard({ dots: natDots(0), to: 12 })}<figcaption>Natural notes on the low E string</figcaption></figure>
<div class="formula">0 E · 1 F · 3 G · 5 A · 7 B · 8 C · 10 D · 12 E</div>

<h2>Root string 2: A</h2>
<figure class="figure">${fretboard({ dots: natDots(1), to: 12 })}<figcaption>Natural notes on the A string</figcaption></figure>
<div class="formula">0 A · 2 B · 3 C · 5 D · 7 E · 8 F · 10 G · 12 A</div>

<h3>Landmarks</h3>
<ul>
  <li>Use the fret markers at <strong>3, 5, 7, 9, 12</strong> as landmarks. On the low E string they are G, A, B, C♯, E. On the A string they are C, D, E, F♯, A.</li>
  <li><strong>Fret 12 = open string</strong>, one octave higher. Above fret 12 the notes repeat.</li>
  <li>The high E string has the <strong>same note names</strong> as the low E string at every fret.</li>
  <li>A sharp is one fret above a natural note, a flat one fret below: F at fret 1 → F♯ at fret 2.</li>
</ul>

<h2>Octave shapes for the other strings</h2>
<p>An octave is the same note at a higher pitch. Each pair of strings has a fixed octave shape. From a note on a root string, these shapes lead to the same note on the D, G, B and high E strings.</p>

<h3>From the low E or A string: two strings up, +2 frets</h3>
<figure class="figure">${fretboard({ from: 1, to: 7, dots: [{ string: 0, fret: 3, label: 'G', tone: 'root' }, { string: 2, fret: 5, label: 'G', tone: 'accent' }, { string: 1, fret: 3, label: 'C', tone: 'root' }, { string: 3, fret: 5, label: 'C', tone: 'accent' }] })}<figcaption>G: low E fret 3 → D fret 5. C: A fret 3 → G fret 5</figcaption></figure>

<h3>From the D or G string: two strings up, +3 frets</h3>
<figure class="figure">${fretboard({ from: 3, to: 9, dots: [{ string: 2, fret: 5, label: 'G', tone: 'root' }, { string: 4, fret: 8, label: 'G', tone: 'accent' }, { string: 3, fret: 5, label: 'C', tone: 'root' }, { string: 5, fret: 8, label: 'C', tone: 'accent' }] })}<figcaption>The B string is tuned one fret lower than the pattern of 4ths would give, so the shape stretches by one fret</figcaption></figure>
<div class="tip"><strong>The B-string shift.</strong> Each string is tuned a 4th above the one below it, <strong>except G → B</strong>, which is a 3rd. Any shape that crosses the G–B gap shifts one fret higher. Scale and chord shapes that cross from G to B show the same shift.</div>

<h3>Low E ↔ high E: same fret</h3>
<p>Both are E strings, two octaves apart. G at fret 3 on the low E string = G at fret 3 on the high E string.</p>

<h2>Find a note on every string</h2>
<p>Example: find every G, starting from the root strings.</p>
<figure class="figure">${fretboard({ dots: allOf(7), to: 12 })}<figcaption>Every G from fret 0 to 12</figcaption></figure>
<ol>
  <li>Find it on a root string (low E fret 3, or A fret 10).</li>
  <li>Move it with an octave shape (D fret 5, B fret 8).</li>
  <li>Copy the low E note to the high E string (fret 3).</li>
</ol>

<div class="tip"><strong>Daily drill (5 min):</strong> pick one note. Say its name out loud and play it on every string, low to high, then back. Pick a new note each day. Test yourself in Learn mode.</div>`;
}

function allOf(p) {
  const d = [];
  for (let s = 0; s < 6; s++) {
    for (let f = 0; f <= 12; f++) if (fretPc(s, f) === p) d.push({ string: s, fret: f, label: SHARP_NAMES[p], tone: s <= 1 ? 'root' : 'accent' });
  }
  return d;
}

function explore(el) {
  let note = 7;
  let tapped = null;
  const render = () => {
    el.innerHTML = `
<p class="muted small">Pick a note to see all its positions on the neck. Red dots are on the root strings. Tap any fret to hear it and see its name.</p>
<div class="control"><div class="control-label">Note</div>
<div class="chips">${SHARP_NAMES.map((n, i) => `<button class="chip ${i === note ? 'active' : ''}" data-n="${i}">${plainName(i)}</button>`).join('')}</div></div>
<div class="figure tapboard">${fretboard({ dots: [...allOf(note), ...(tapped ? [{ ...tapped, tone: fretPc(tapped.string, tapped.fret) === note ? 'root' : 'amber', label: SHARP_NAMES[fretPc(tapped.string, tapped.fret)] }] : [])], to: 12, hit: true })}</div>
<div class="out">${tapped ? `<div class="big">${plainName(fretPc(tapped.string, tapped.fret), true)}</div><div class="muted">${STRINGS[tapped.string].label} string, fret ${tapped.fret}</div>` : `<div class="big">${plainName(note, true)}</div><div class="muted">Low E fret ${fretOf(0, note)} · A string fret ${fretOf(1, note)}</div>`}</div>
<div class="row"><button class="btn secondary" id="playall">▶ Play this note on every string</button></div>`;
    el.querySelectorAll('.chip').forEach(b => (b.onclick = () => { note = +b.dataset.n; tapped = null; render(); }));
    el.querySelector('.tapboard').onclick = e => {
      const t = e.target.closest('.hit');
      if (!t) return;
      tapped = { string: +t.dataset.string, fret: +t.dataset.fret };
      playNote(fretMidi(tapped.string, tapped.fret));
      render();
    };
    el.querySelector('#playall').onclick = () => {
      const ms = [];
      for (let s = 0; s < 6; s++) ms.push(fretMidi(s, fretOf(s, note)));
      playMelody(ms.sort((a, b) => a - b));
    };
  };
  render();
}

// ---- Questions
function qNameFret() {
  const s = rand([0, 0, 1, 1]);
  const f = randInt(0, 12);
  const p = fretPc(s, f);
  const answer = plainName(p, true);
  const opts = new Set([answer]);
  while (opts.size < 4) opts.add(plainName(randInt(0, 11), true));
  return {
    kind: 'choice',
    prompt: `Which note is at <strong>fret ${f}</strong> on the <strong>${STRINGS[s].label} string</strong>?`,
    visual: fretboard({ dots: [{ string: s, fret: f, tone: 'amber', label: '?' }], to: 12 }),
    options: [...opts],
    answer,
    explain: `${s === 0 ? 'Low E string landmarks: G=3, A=5, B=7, C=8, D=10' : 'A string landmarks: B=2, C=3, D=5, E=7, F=8, G=10'}.`,
  };
}

function qFindNote() {
  const s = rand([0, 1]);
  const n = rand(NAT);
  const p = SHARP_NAMES.indexOf(n);
  const f = fretOf(s, p);
  const sol = [{ string: s, fret: f, label: n }];
  if (f + 12 <= 12) sol.push({ string: s, fret: f + 12, label: n });
  return {
    kind: 'fret',
    prompt: `Tap <strong>${n}</strong> on the <strong>${STRINGS[s].label} string</strong>.`,
    board: { to: 12 },
    check: (ts, tf) => ts === s && fretPc(ts, tf) === p,
    solution: sol,
    tapLabel: (ts, tf) => SHARP_NAMES[fretPc(ts, tf)],
    explain: `${n} is at fret ${f}${f === 0 ? ' (open) and 12' : ''} on the ${STRINGS[s].label} string.`,
  };
}

function qOctave() {
  const s = randInt(0, 3);
  const maxF = s <= 1 ? 9 : 8;
  const f = randInt(s <= 1 ? 1 : 2, maxF);
  const p = fretPc(s, f);
  const o = octaveOf(s, f);
  return {
    kind: 'fret',
    prompt: `This is <strong>${plainName(p)}</strong> on the ${STRINGS[s].label} string. Tap its <strong>octave two strings higher</strong>.`,
    board: { to: 12, dots: [{ string: s, fret: f, label: plainName(p), tone: 'root' }] },
    check: (ts, tf) => ts === o.string && tf === o.fret,
    solution: [{ ...o, label: plainName(p) }],
    tapLabel: (ts, tf) => plainName(fretPc(ts, tf)),
    explain: s <= 1 ? 'From the low E or A string: two strings up, +2 frets.' : 'From the D or G string: two strings up, +3 frets (the B-string shift).',
  };
}

function qHalfSteps() {
  const pairs = [['E', 'F'], ['B', 'C'], ['C', 'D'], ['F', 'G'], ['A', 'B'], ['G', 'A'], ['D', 'E']];
  const [a, b] = rand(pairs);
  const one = (a === 'E' && b === 'F') || (a === 'B' && b === 'C');
  return {
    kind: 'choice',
    prompt: `How many frets from <strong>${a}</strong> up to <strong>${b}</strong>?`,
    options: ['1 fret', '2 frets'],
    keepOrder: true,
    answer: one ? '1 fret' : '2 frets',
    explain: 'Only B–C and E–F are one fret apart. All other neighbouring letters have a sharp/flat between them.',
  };
}

function qHighE() {
  const f = randInt(1, 11);
  const p = fretPc(0, f);
  const answer = `Fret ${f}`;
  const opts = shuffle([answer, `Fret ${f + 1}`, `Fret ${Math.max(0, f - 2)}`, `Fret ${f + 5}`].filter((v, i, a) => a.indexOf(v) === i));
  return {
    kind: 'choice',
    prompt: `${plainName(p)} is at fret ${f} on the low E string. Where is it on the <strong>high E</strong> string?`,
    options: opts,
    answer,
    explain: 'The low and high E strings have the same note at every fret, two octaves apart.',
  };
}

export default {
  id: 'fretboard',
  title: 'Fretboard notes',
  blurb: 'Root strings low E and A, landmarks, octave shapes',
  read,
  explore,
  questions: [qNameFret, qNameFret, qFindNote, qFindNote, qOctave, qOctave, qHalfSteps, qHighE],
};
