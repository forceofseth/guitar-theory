import { KEYS, COMMON_KEYS, NUMERALS, keyChords, chordForNumeral, capoOptions, majorScale, CHORD_TYPES, pc, rand, randInt, shuffle } from '../theory.js';
import { playChord } from '../audio.js';

const PRESETS = [
  { name: 'Pop (Let It Be)', prog: ['I', 'V', 'vi', 'IV'] },
  { name: 'Sad pop', prog: ['vi', 'IV', 'I', 'V'] },
  { name: '50s', prog: ['I', 'vi', 'IV', 'V'] },
  { name: 'Three-chord', prog: ['I', 'IV', 'V', 'I'] },
  { name: 'Jazz ii–V–I', prog: ['ii', 'V', 'I', 'I'] },
  { name: 'Riptide', prog: ['vi', 'V', 'I', 'I'] },
];

function read() {
  return `
<p><strong>Transposing</strong> means playing a song in a different key, higher or lower. With Roman numerals, you replace each chord with the chord of the same numeral in the new key. Session players use the same idea with plain numbers (1 5 6- 4), called the <strong>Nashville Number System</strong>.</p>

<h2>Songs as numbers</h2>
<ol>
  <li><strong>Turn the chords into numbers.</strong> Let It Be in C: C – G – Am – F = <strong>I – V – vi – IV</strong></li>
  <li><strong>Pick a new key and read the chords off its row.</strong></li>
</ol>
<div class="table-wrap"><table><tr><th>Key</th><th>I</th><th>V</th><th>vi</th><th>IV</th></tr>
${['C', 'G', 'D', 'A'].map(k => `<tr><td><strong>${k}</strong></td>${['I', 'V', 'vi', 'IV'].map(n => `<td>${chordForNumeral(k, n)}</td>`).join('')}</tr>`).join('')}
</table></div>
<p>Each row is the same song at a different pitch. Transpose when a song is too high or too low for your voice.</p>

<h2>Changing key on guitar</h2>
<h3>1. The capo</h3>
<p>Keep the chord shapes and move the capo. <strong>Each fret raises the key by a half step.</strong></p>
<div class="formula">G shapes + capo 2 = A major</div>
<div class="formula">C shapes + capo 3 = E♭ major</div>
<p>If a song is too low for your voice, try capo positions 0–5 until the melody sits comfortably. A capo only raises the key. If a song is too high, use the shapes of a lower key.</p>

<h3>2. Barre shapes</h3>
<p>With barre chords, the fretboard shortcut (IV on the A string at the same fret, V two frets higher) moves with the I chord. Move the I chord to a new fret and the other chords move with it.</p>

<h3>3. Thinking in numbers</h3>
<p>With practice, you hear “that's the IV chord” instead of “that's C”. Each key is then a different starting point for the same numbers.</p>

<h2>Common progressions</h2>
<div class="table-wrap"><table><tr><th>Progression</th><th>Numbers</th><th>In G</th></tr>
${PRESETS.map(p => `<tr><td>${p.name}</td><td>${p.prog.join(' – ')}</td><td>${p.prog.map(n => chordForNumeral('G', n)).join(' – ')}</td></tr>`).join('')}
</table></div>

<h2>Choosing a key for your voice</h2>
<ul>
  <li>Sing the highest and lowest notes of the melody. If the high note strains, move the key down. If the low note strains, move it up.</li>
  <li>Moving 2 frets (a whole step) up or down is often enough.</li>
  <li>Prefer keys with easy open shapes: C, G, D, A, E. For other keys, use a capo.</li>
</ul>
<div class="tip"><strong>Practice:</strong> Take a song you know, write its chords as numbers, and play it in a second key. Then find the capo position where the melody fits your voice best.</div>`;
}

function explore(el) {
  let prog = PRESETS[0].prog.slice();
  let from = 'C';
  let to = 'G';
  const render = () => {
    const capo = capoOptions(to);
    el.innerHTML = `
<p class="muted small">Tap numerals to build a progression, or pick a preset. Then choose the original key and the new key.</p>
<div class="control"><div class="control-label">Presets</div><div class="chips">${PRESETS.map((p, i) => `<button class="chip" data-p="${i}">${p.name}</button>`).join('')}</div></div>
<div class="control"><div class="control-label">Progression</div>
<div class="prog-row">${prog.length ? prog.map((n, i) => `<span class="prog-item" data-r="${i}">${n}</span>`).join('') : '<span class="muted small">Tap numerals below</span>'}</div>
<div class="chips">${NUMERALS.map(n => `<button class="chip" data-n="${n}">${n}</button>`).join('')}<button class="chip" id="undo">⌫</button><button class="chip" id="clear">Clear</button></div></div>
<div class="control"><div class="control-label">Original key</div><div class="chips">${KEYS.map(k => `<button class="chip ${k === from ? 'active' : ''}" data-f="${k}">${k}</button>`).join('')}</div></div>
<div class="control"><div class="control-label">New key</div><div class="chips">${KEYS.map(k => `<button class="chip ${k === to ? 'active' : ''}" data-t="${k}">${k}</button>`).join('')}</div></div>
<div class="out">
<div class="muted small">In ${from}</div><div class="prog-row">${prog.map(n => `<button class="prog-item mini" data-play="${from}|${n}"><span class="n">${n}</span>${chordForNumeral(from, n)}</button>`).join('')}</div>
<div class="muted small">In ${to}</div><div class="prog-row">${prog.map(n => `<button class="prog-item mini" data-play="${to}|${n}"><span class="n">${n}</span>${chordForNumeral(to, n)}</button>`).join('')}</div>
<div class="muted small" style="margin-top:8px">Capo options for ${to}: ${capo.map(c => `<strong>${c.shape} shapes${c.capo ? ` + capo ${c.capo}` : ' (no capo)'}</strong>`).join(' · ')}</div>
</div>
<div class="row"><button class="btn secondary" id="playprog">▶ Play in ${to}</button></div>`;
    el.querySelectorAll('[data-p]').forEach(b => (b.onclick = () => { prog = PRESETS[+b.dataset.p].prog.slice(); render(); }));
    el.querySelectorAll('[data-n]').forEach(b => (b.onclick = () => { if (prog.length < 8) prog.push(b.dataset.n); render(); }));
    el.querySelector('#undo').onclick = () => { prog.pop(); render(); };
    el.querySelector('#clear').onclick = () => { prog = []; render(); };
    el.querySelectorAll('[data-f]').forEach(b => (b.onclick = () => { from = b.dataset.f; render(); }));
    el.querySelectorAll('[data-t]').forEach(b => (b.onclick = () => { to = b.dataset.t; render(); }));
    el.querySelectorAll('[data-play]').forEach(b => (b.onclick = () => { const [k, n] = b.dataset.play.split('|'); playNumeral(k, n); }));
    el.querySelector('#playprog').onclick = () => prog.forEach((n, i) => setTimeout(() => playNumeral(to, n), i * 1100));
  };
  render();
}

function playNumeral(key, n) {
  const c = keyChords(key)[NUMERALS.indexOf(n)];
  const base = 48 + pc(c.root);
  const b = base > 54 ? base - 12 : base;
  playChord([b - 12, ...CHORD_TYPES[c.triadType].semis.map(s => b + s)]);
}

// ---- Questions
function progQuestion() {
  const p = rand(PRESETS.slice(0, 4));
  const key = rand(COMMON_KEYS.filter(k => k !== 'C'));
  const right = p.prog.map(n => chordForNumeral(key, n)).join(' – ');
  const wrongKeys = shuffle(KEYS.filter(k => k !== key)).slice(0, 3);
  return {
    kind: 'choice',
    prompt: `Which chords are <strong>${p.prog.join(' – ')}</strong> in the key of <strong>${key}</strong>?`,
    options: [right, ...wrongKeys.map(k => p.prog.map(n => chordForNumeral(k, n)).join(' – '))],
    answer: right,
    cols: 1,
    explain: `${key}: ${keyChords(key).slice(0, 6).map(c => `${c.numeral} ${c.triad}`).join(' · ')}.`,
  };
}

function qCapo() {
  const shape = rand(['G', 'C', 'D', 'E', 'A']);
  const capo = randInt(1, 5);
  const answer = rand([KEYS.find(k => pc(k) === (pc(shape) + capo) % 12)]);
  const opts = new Set([answer]);
  while (opts.size < 4) opts.add(rand(KEYS));
  return {
    kind: 'choice',
    prompt: `You play <strong>${shape} shapes</strong> with the <strong>capo on fret ${capo}</strong>. What key does it sound in?`,
    options: [...opts],
    answer,
    explain: `Each fret raises the key by a half step: ${shape} + ${capo} half step${capo > 1 ? 's' : ''} = ${answer}.`,
  };
}

function qToNumbers() {
  const key = rand(['C', 'G', 'D']);
  const p = rand(PRESETS.slice(0, 4));
  const chords = p.prog.map(n => chordForNumeral(key, n)).join(' – ');
  const others = shuffle(PRESETS.filter(x => x.prog.join() !== p.prog.join())).slice(0, 3);
  return {
    kind: 'choice',
    prompt: `In the key of ${key}, which numerals are these chords?<div class="formula" style="margin-top:8px">${chords}</div>`,
    options: [p.prog.join(' – '), ...others.map(o => o.prog.join(' – '))],
    answer: p.prog.join(' – '),
    cols: 1,
    explain: `${key} major: ${majorScale(key).join(' ')}.`,
  };
}

function qMove() {
  const key = rand(['C', 'G', 'D', 'A']);
  const n = rand(['IV', 'V', 'vi', 'ii']);
  const newKey = rand(COMMON_KEYS.filter(k => k !== key));
  const chord = chordForNumeral(key, n);
  const answer = chordForNumeral(newKey, n);
  const opts = new Set([answer]);
  keyChords(newKey).slice(0, 6).forEach(c => opts.size < 4 && opts.add(c.triad));
  return {
    kind: 'choice',
    prompt: `A song in <strong>${key}</strong> uses <strong>${chord}</strong>. You move the song to <strong>${newKey}</strong>. What does ${chord} become?`,
    options: [...opts],
    answer,
    explain: `${chord} is the ${n} in ${key}. The ${n} in ${newKey} is ${answer}.`,
  };
}

export default {
  id: 'transpose',
  title: 'Transposing',
  blurb: 'Songs as numbers, capo math, changing key',
  read,
  explore,
  questions: [progQuestion, progQuestion, qCapo, qCapo, qToNumbers, qMove, qMove],
};
