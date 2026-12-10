import { fretboard, strip } from '../svg.js';
import { INTERVALS, KEYS, intervalNote, pc, rand, randInt, shuffle } from '../theory.js';
import { playInterval } from '../audio.js';

const EAR_SET = [3, 4, 5, 7, 9, 12, 10, 2];
const SONGS = {
  2: '“Silent Night” (first two notes)',
  3: '“Greensleeves” (first two notes)',
  4: '“When the Saints Go Marching In”',
  5: '“Here Comes the Bride”',
  7: 'the Star Wars main theme (the leap after the opening triplets)',
  9: '“My Bonnie Lies Over the Ocean”',
  10: 'the original Star Trek theme (first two notes)',
  12: '“Somewhere Over the Rainbow” (first two notes)',
};

function intervalStrip(root) {
  return strip(
    INTERVALS.map(iv => ({ top: iv.short, bottom: intervalNote(root, iv), on: [0, 4, 7, 12].includes(iv.semis), tone: iv.semis % 12 === 0 ? 'root' : '' }))
  );
}

function read() {
  return `
<p>An <strong>interval</strong> is the distance between two notes. Every scale and chord is a set of intervals counted from a root, so this is the language the rest of theory is written in.</p>

<h2>The interval line</h2>
<p>Each step is one fret (a half step). Counted from C:</p>
<figure class="figure">${intervalStrip('C')}<figcaption>Top: interval. Bottom: the note from C. Highlighted: the major chord, 1 – 3 – 5</figcaption></figure>
<ul>
  <li><strong>Major chord (Dur):</strong> 1 – 3 – 5</li>
  <li><strong>Minor chord (Moll):</strong> 1 – ♭3 – 5. Only the 3rd moves down one fret.</li>
  <li>A plain “7” in a chord name means <strong>♭7</strong>. “maj7” is the one a fret higher.</li>
</ul>

<h2>Interval names</h2>
<div class="table-wrap"><table>
<tr><th>Frets</th><th>Number</th><th>Name</th><th>Sound</th></tr>
${INTERVALS.map(iv => `<tr><td>${iv.semis}</td><td><strong>${iv.short}</strong></td><td>${iv.name}</td><td class="muted">${iv.feel}</td></tr>`).join('')}
</table></div>
<ul>
  <li>1, 4, 5 and 8 are <strong>perfect</strong>.</li>
  <li>2, 3, 6 and 7 come in <strong>major</strong> and <strong>minor</strong> (minor = one fret lower).</li>
  <li>♯4/♭5 is the <strong>tritone</strong>: two names for the same fret.</li>
</ul>

<h2>Stable vs. tense</h2>
<p>3rds, 5ths, 6ths and octaves sound <strong>stable</strong>. That's why a 6 chord feels finished. 2nds, 7ths and the tritone <strong>rub</strong>, and that tension wants to move somewhere. In G7, the tritone between B (3) and F (♭7) is what pulls it home to C: B moves up to C, F moves down to E.</p>

<h2>Interval shapes on the fretboard</h2>
<p>From any note on the low E, A or D string:</p>
<figure class="figure">${fretboard({ from: 1, to: 7, dots: [{ string: 0, fret: 3, label: '1', tone: 'root' }, { string: 1, fret: 3, label: '4', tone: 'accent' }, { string: 1, fret: 5, label: '5', tone: 'accent' }, { string: 2, fret: 5, label: '8', tone: 'accent' }, { string: 1, fret: 2, label: '3', tone: 'normal' }, { string: 1, fret: 1, label: '♭3', tone: 'ghost' }] })}<figcaption>Root G on the low E string: 4th, 5th, octave, 3rd and ♭3</figcaption></figure>
<ul>
  <li><strong>Perfect 4th:</strong> next string, same fret</li>
  <li><strong>Perfect 5th:</strong> next string, +2 frets (the power chord shape)</li>
  <li><strong>Major 3rd:</strong> next string, −1 fret. <strong>Minor 3rd:</strong> next string, −2 frets.</li>
  <li><strong>Octave:</strong> two strings up, +2 frets (+3 from the D string, because it crosses to the B string)</li>
</ul>
<div class="tip"><strong>B-string rule:</strong> when a shape crosses from the G to the B string, add one fret. Root on the G string → 4th on the B string is <strong>+1 fret</strong>, not the same fret.</div>

<h2>Hearing intervals</h2>
<p>Link each interval to the start of a tune you know. This trains your ear and helps your singing, since hitting a note is hitting an interval:</p>
<ul>${Object.entries(SONGS).map(([s, t]) => `<li><strong>${INTERVALS[s].name}</strong>: ${t}</li>`).join('')}</ul>

<h2>Numbers above 8</h2>
<p>9, 11 and 13 are 2, 4 and 6 one octave higher. <strong>Cadd9</strong> = C major + D. You'll see these in chord names. They're the same notes in a higher octave.</p>`;
}

function explore(el) {
  let root = 'C';
  let sel = 7;
  const render = () => {
    const iv = INTERVALS[sel];
    el.innerHTML = `
<p class="muted small">Pick a root, then tap an interval to hear it (melodic, then together).</p>
<div class="control"><div class="control-label">Root</div><div class="chips">${KEYS.map(k => `<button class="chip ${k === root ? 'active' : ''}" data-k="${k}">${k}</button>`).join('')}</div></div>
<div class="grid-cards">${INTERVALS.map((v, i) => `<button class="mini ${i === sel ? 'maj' : ''}" data-i="${i}"><div class="k">${v.short}</div><div class="v">${intervalNote(root, v)}</div><div class="s">${v.semis} frets</div></button>`).join('')}</div>
<div class="out"><div class="big">${root} → ${intervalNote(root, iv)}</div><div><strong>${iv.name}</strong> · ${iv.semis} frets · <span class="muted">${iv.feel}</span></div>${SONGS[iv.semis] ? `<div class="muted small">Sounds like: ${SONGS[iv.semis]}</div>` : ''}</div>`;
    el.querySelectorAll('[data-k]').forEach(b => (b.onclick = () => { root = b.dataset.k; render(); }));
    el.querySelectorAll('[data-i]').forEach(b => (b.onclick = () => {
      sel = +b.dataset.i;
      const base = 48 + pc(root);
      playInterval(base, base + INTERVALS[sel].semis);
      render();
    }));
  };
  render();
}

// ---- Questions
function qNoteOf() {
  const root = rand(['C', 'G', 'D', 'A', 'E', 'F']);
  const iv = INTERVALS[rand([2, 3, 4, 5, 7, 9, 10, 11])];
  const answer = intervalNote(root, iv);
  const opts = new Set([answer]);
  INTERVALS.filter(x => x.semis > 0 && x.semis < 12).forEach(x => opts.size < 4 && Math.random() < 0.5 && opts.add(intervalNote(root, x)));
  while (opts.size < 4) opts.add(intervalNote(root, rand(INTERVALS.slice(1, 12))));
  return {
    kind: 'choice',
    prompt: `What is the <strong>${iv.short}</strong> (${iv.name.toLowerCase()}) of <strong>${root}</strong>?`,
    options: [...opts],
    answer,
    explain: `Count ${iv.semis} frets up from ${root}: ${answer}.`,
  };
}

function qFrets() {
  const iv = INTERVALS[rand([3, 4, 5, 7, 9, 10, 11, 12])];
  const answer = `${iv.semis}`;
  const opts = new Set([answer]);
  while (opts.size < 4) opts.add(`${randInt(2, 12)}`);
  return {
    kind: 'choice',
    prompt: `How many frets (half steps) is a <strong>${iv.name.toLowerCase()}</strong>?`,
    options: [...opts],
    answer,
    explain: `${iv.name} (${iv.short}) = ${iv.semis} frets.`,
  };
}

function qName() {
  const iv = INTERVALS[randInt(1, 12)];
  const opts = new Set([iv.name]);
  while (opts.size < 4) opts.add(rand(INTERVALS.slice(1)).name);
  return {
    kind: 'choice',
    prompt: `Which interval is <strong>${iv.semis} frets</strong>?`,
    options: [...opts],
    answer: iv.name,
    cols: 1,
    explain: `${iv.semis} frets = ${iv.name} (${iv.short}).`,
  };
}

function qEar() {
  const semis = rand(EAR_SET);
  const iv = INTERVALS[semis];
  const base = randInt(45, 57);
  const play = () => playInterval(base, base + semis);
  const pool = shuffle(EAR_SET.filter(s => s !== semis)).slice(0, 3);
  return {
    kind: 'choice',
    prompt: 'Ear training: which interval do you hear?',
    play,
    options: [iv.name, ...pool.map(s => INTERVALS[s].name)],
    answer: iv.name,
    cols: 1,
    explain: SONGS[semis] ? `Song hook: ${SONGS[semis]}.` : `${iv.name}: ${iv.feel}.`,
  };
}

function qShape() {
  const items = [
    ['Perfect 4th', 'Next string, same fret'],
    ['Perfect 5th', 'Next string, +2 frets'],
    ['Octave', 'Two strings up, +2 frets'],
    ['Major 3rd', 'Next string, −1 fret'],
  ];
  const [name, ans] = rand(items);
  return {
    kind: 'choice',
    prompt: `Root on the low E string: where is the <strong>${name.toLowerCase()}</strong>?`,
    options: items.map(i => i[1]),
    answer: ans,
    cols: 1,
    explain: 'These shapes work from the low E, A and D strings. Add one fret when the shape crosses from G to B.',
  };
}

function qQuality() {
  const items = [
    ['Major chord', '1 – 3 – 5'],
    ['Minor chord', '1 – ♭3 – 5'],
    ['Diminished chord', '1 – ♭3 – ♭5'],
    ['Major 7 chord', '1 – 3 – 5 – maj7'],
  ];
  const [name, ans] = rand(items);
  return {
    kind: 'choice',
    prompt: `Which formula is a <strong>${name.toLowerCase()}</strong>?`,
    options: items.map(i => i[1]),
    answer: ans,
    cols: 1,
    explain: `${name} = ${ans}.`,
  };
}

export default {
  id: 'intervals',
  title: 'Intervals',
  blurb: 'The 1 – ♭2 … 8 line, names, shapes and ear training',
  read,
  explore,
  questions: [qNoteOf, qNoteOf, qFrets, qName, qEar, qEar, qShape, qQuality],
};
