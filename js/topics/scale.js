import { fretboard, strip } from '../svg.js';
import { KEYS, majorScale, pc, pattern1, fretMidi, fretOf, MAJOR_SEMIS, rand, randInt, shuffle, plainName } from '../theory.js';
import { playMelody } from '../audio.js';

export function scaleStrip(root) {
  const r = pc(root);
  const scale = majorScale(root);
  const cells = [];
  for (let i = 0; i <= 12; i++) {
    const deg = MAJOR_SEMIS.indexOf(i % 12);
    const inScale = deg >= 0;
    cells.push({ top: inScale ? scale[deg] : plainName(r + i).replace(/♯/, '♯'), bottom: inScale ? (i === 12 ? '8' : `${deg + 1}`) : '', on: inScale, tone: i % 12 === 0 ? 'root' : '' });
  }
  const idx = [0, 2, 4, 5, 7, 9, 11, 12];
  const gaps = [];
  for (let i = 0; i < 7; i++) gaps.push({ between: [idx[i], idx[i + 1]], text: idx[i + 1] - idx[i] === 2 ? 'W' : 'H', tone: idx[i + 1] - idx[i] === 1 ? 'h' : '' });
  return strip(cells, gaps);
}

export function pattern1Board(key, labelMode = 'degree') {
  const p = pattern1(key);
  const scale = majorScale(key);
  return fretboard({
    from: Math.max(0, p.rootFret - 2),
    to: p.rootFret + 3,
    dots: p.dots.map(d => ({ ...d, label: labelMode === 'degree' ? d.degree : labelMode === 'finger' ? (d.fret === 0 ? '0' : d.finger) : scale[d.degree - 1], tone: d.degree === 1 ? 'root' : 'normal' })),
  });
}

function oneString(key) {
  const f0 = fretOf(0, pc(key));
  const scale = majorScale(key);
  const dots = MAJOR_SEMIS.concat([12]).map((s, i) => ({ string: 0, fret: f0 + s, label: i === 7 ? scale[0] : scale[i], tone: i % 7 === 0 ? 'root' : 'normal' }));
  return fretboard({ from: f0 === 0 ? 0 : f0 - 1 < 1 ? 1 : f0 - 1, to: Math.min(f0 + 12, 15), dots, fretWidth: 26 });
}

function read() {
  return `
<p>The major scale is the “do-re-mi” scale, and the source of almost everything else: chords, keys and the Roman numerals all come out of it.</p>

<h2>The pattern</h2>
<p>A major scale is the same pattern of steps from any starting note:</p>
<div class="formula">W – W – H – W – W – W – H</div>
<p><strong>W</strong> = whole step = 2 frets. <strong>H</strong> = half step = 1 fret. In numbers:</p>
<div class="formula">Steps: 2 – 2 – 1 – 2 – 2 – 2 – 1</div>
<div class="formula">From root: 0 – 2 – 4 – 5 – 7 – 9 – 11 – 12</div>

<h2>C major</h2>
<figure class="figure">${scaleStrip('C')}<figcaption>C major uses only the natural notes: no sharps, no flats</figcaption></figure>
<p>On the interval line, the major scale is <strong>1 – 2 – 3 – 4 – 5 – 6 – maj7 – 8</strong>. ♭2, ♭3, ♯4, ♭6 and ♭7 are skipped.</p>

<h2>Same pattern, different root</h2>
<figure class="figure">${scaleStrip('G')}<figcaption>G major needs F♯ to keep the pattern: one sharp</figcaption></figure>
<p>Starting on G, the 7th note has to be F♯ (not F) to keep the last step a half step. That's why every key has its own set of sharps or flats.</p>
<div class="table-wrap"><table><tr><th>Key</th><th>Notes</th></tr>
${['C', 'G', 'D', 'A', 'E', 'F'].map(k => `<tr><td><strong>${k}</strong></td><td>${majorScale(k).join(' ')}</td></tr>`).join('')}
</table></div>

<h2>On one string</h2>
<p>Play the frets 0 – 2 – 4 – 5 – 7 – 9 – 11 – 12 from any root. G major on the low E string:</p>
<figure class="figure">${oneString('G')}</figure>
<div class="tip"><strong>Drill:</strong> pick a random root on the low E string and play the pattern up that one string, saying “W, W, H…” or the note names. It trains the pattern and the fretboard at the same time.</div>

<h2>Pattern 1: the scale in one position</h2>
<p>Instead of sliding along one string, stay in one spot (one finger per fret) and change strings. The root on the low E is played with the <strong>middle finger</strong>.</p>
<figure class="figure">${pattern1Board('G')}<figcaption>Pattern 1 in G (root at fret 3). Numbers = scale degree, red = root</figcaption></figure>
<figure class="figure">${pattern1Board('G', 'finger')}<figcaption>Same shape with fingering: 1 = index, 2 = middle, 3 = ring, 4 = pinky</figcaption></figure>
<p>Walk up from the root and the steps are still 2-2-1-2-2-2-1:</p>
<ul>
  <li><strong>Low E:</strong> 1 (middle) → 2 (pinky)</li>
  <li><strong>A:</strong> 3 (index) → 4 (middle) → 5 (pinky)</li>
  <li><strong>D:</strong> 6 (index) → 7 (ring) → 8 = root (pinky)</li>
  <li>The G, B and high E strings carry on up the scale from the octave root on the D string: 2 3 4 on G, 5 6 on B, 7 1 2 on high E.</li>
  <li>The note one fret <strong>below</strong> the low root is the 7, the note just under the root.</li>
</ul>

<h3>Move it to any key</h3>
<p>Put the red root on the low E under your middle finger. Place it at the note you want: fret 3 = G, fret 5 = A, fret 8 = C, fret 10 = D. Same shape, new key. This is why the fretboard notes matter.</p>

<div class="tip"><strong>When soloing:</strong> say the degrees (1, 2, 3…) instead of finger numbers while practising. Land on a note of the chord that is playing: over the I chord that's 1, 3 or 5. Over the I chord, the 4 and 7 sound tense and want to move.</div>`;
}

function explore(el) {
  let key = 'G';
  let label = 'degree';
  const render = () => {
    const scale = majorScale(key);
    const p = pattern1(key);
    el.innerHTML = `
<p class="muted small">Pick a key to see its notes, the step pattern and Pattern 1 on the neck.</p>
<div class="control"><div class="control-label">Key</div><div class="chips">${KEYS.map(k => `<button class="chip ${k === key ? 'active' : ''}" data-k="${k}">${k}</button>`).join('')}</div></div>
<div class="out"><div class="big">${scale.join(' ')}</div><div class="muted small">${scale.filter(n => n.length > 1).length ? `Sharps/flats: ${scale.filter(n => n.length > 1).join(' ')}` : 'No sharps or flats'}</div></div>
<div class="figure">${scaleStrip(key)}</div>
<h3>Pattern 1: root at fret ${p.rootFret}</h3>
<div class="seg small" id="lbl">${[['degree', 'Degrees'], ['note', 'Notes'], ['finger', 'Fingers']].map(([v, t]) => `<button data-l="${v}" class="${v === label ? 'active' : ''}">${t}</button>`).join('')}</div>
<div class="figure">${pattern1Board(key, label)}</div>
<div class="row"><button class="btn secondary" id="up">▶ Play scale</button><button class="btn secondary" id="p1">▶ Play Pattern 1</button></div>`;
    el.querySelectorAll('[data-k]').forEach(b => (b.onclick = () => { key = b.dataset.k; render(); }));
    el.querySelectorAll('[data-l]').forEach(b => (b.onclick = () => { label = b.dataset.l; render(); }));
    el.querySelector('#up').onclick = () => {
      const base = 48 + pc(key);
      playMelody([...MAJOR_SEMIS, 12].map(s => base + s), 0.3);
    };
    el.querySelector('#p1').onclick = () => {
      const ms = p.dots.map(d => fretMidi(d.string, d.fret)).sort((a, b) => a - b);
      playMelody(ms, 0.24);
    };
  };
  render();
}

// ---- Questions
function qDegree() {
  const key = rand(['C', 'G', 'D', 'A', 'E', 'F', 'B♭']);
  const scale = majorScale(key);
  const d = randInt(2, 7);
  const answer = scale[d - 1];
  const opts = new Set([answer]);
  while (opts.size < 4) opts.add(rand(scale));
  return {
    kind: 'choice',
    prompt: `What is note <strong>${d}</strong> of the <strong>${key} major</strong> scale?`,
    options: [...opts],
    answer,
    explain: `${key} major: ${scale.join(' ')}.`,
  };
}

function qPattern() {
  const pos = randInt(0, 6);
  const steps = ['W', 'W', 'H', 'W', 'W', 'W', 'H'];
  const shown = steps.map((s, i) => (i === pos ? '?' : s)).join(' – ');
  return {
    kind: 'choice',
    prompt: `Complete the major scale pattern:<div class="formula" style="margin-top:8px">${shown}</div>`,
    options: ['W (2 frets)', 'H (1 fret)'],
    keepOrder: true,
    answer: steps[pos] === 'W' ? 'W (2 frets)' : 'H (1 fret)',
    explain: 'W – W – H – W – W – W – H. The half steps sit between 3–4 and 7–8.',
  };
}

function qInScale() {
  const key = rand(['G', 'D', 'A', 'E', 'F']);
  const scale = majorScale(key);
  const chromatic = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
  const outside = chromatic.filter(n => !scale.map(pc).includes(pc(n)));
  const answer = rand(scale.slice(1));
  return {
    kind: 'choice',
    prompt: `Which note belongs to <strong>${key} major</strong>?`,
    options: [answer, ...shuffle(outside).slice(0, 3)],
    answer,
    explain: `${key} major: ${scale.join(' ')}.`,
  };
}

function qSharps() {
  const pairs = [['G', '1 sharp (F♯)'], ['D', '2 sharps (F♯ C♯)'], ['A', '3 sharps (F♯ C♯ G♯)'], ['E', '4 sharps (F♯ C♯ G♯ D♯)'], ['F', '1 flat (B♭)'], ['C', 'None']];
  const [key, ans] = rand(pairs);
  return {
    kind: 'choice',
    prompt: `How many sharps or flats does <strong>${key} major</strong> have?`,
    options: shuffle(pairs.map(p => p[1])).filter(o => o !== ans).slice(0, 3).concat([ans]),
    answer: ans,
    cols: 1,
    explain: `${key} major: ${majorScale(key).join(' ')}.`,
  };
}

function qPatternFret() {
  const key = rand(['G', 'A', 'C', 'D', 'F', 'B♭']);
  const r = pattern1(key).rootFret;
  const answer = `Fret ${r}`;
  const opts = new Set([answer]);
  while (opts.size < 4) opts.add(`Fret ${randInt(1, 12)}`);
  return {
    kind: 'choice',
    prompt: `To play Pattern 1 in <strong>${key} major</strong>, where does the root on the low E string go?`,
    options: [...opts],
    answer,
    explain: `${key} is at fret ${r} on the low E. Put your middle finger there.`,
  };
}

function qPatternTap() {
  const key = rand(['G', 'A', 'C']);
  const p = pattern1(key);
  const deg = rand([3, 5, 6]);
  const targets = p.dots.filter(d => d.degree === deg);
  const r = p.rootFret;
  return {
    kind: 'fret',
    prompt: `Pattern 1 in <strong>${key}</strong>. The roots are shown. Tap a <strong>${deg}</strong> (any octave in this shape).`,
    board: { from: r - 2, to: r + 3, dots: p.dots.filter(d => d.degree === 1).map(d => ({ ...d, label: '1', tone: 'root' })) },
    check: (s, f) => targets.some(t => t.string === s && t.fret === f),
    solution: targets.map(t => ({ ...t, label: deg })),
    explain: `In Pattern 1 the ${deg}s are on the ${targets.map(t => ['low E', 'A', 'D', 'G', 'B', 'high E'][t.string]).join(' and ')} string${targets.length > 1 ? 's' : ''}.`,
  };
}

export default {
  id: 'scale',
  title: 'Major scale',
  blurb: 'W-W-H-W-W-W-H, any key, Pattern 1',
  read,
  explore,
  questions: [qDegree, qDegree, qPattern, qInScale, qSharps, qPatternFret, qPatternTap, qPatternTap],
};
