import { fretboard } from '../svg.js';
import { KEYS, COMMON_KEYS, NUMERALS, keyChords, majorScale, CHORD_TYPES, chordNotes, pc, fretOf, rand, randInt, shuffle } from '../theory.js';
import { playChord } from '../audio.js';

const cls = t => (t === 'maj' || t === 'maj7' || t === '7' ? 'maj' : t === 'm' || t === 'm7' ? 'min' : 'dim');

function keyTable(keys) {
  return `<div class="table-wrap"><table><tr><th>Key</th>${NUMERALS.slice(0, 6).map(n => `<th>${n}</th>`).join('')}</tr>
${keys.map(k => `<tr><td><strong>${k}</strong></td>${keyChords(k).slice(0, 6).map(c => `<td>${c.triad}</td>`).join('')}</tr>`).join('')}
</table></div>`;
}

function shortcutBoard() {
  return fretboard({
    from: 1,
    to: 7,
    dots: [
      { string: 0, fret: 3, label: 'I', tone: 'root' },
      { string: 1, fret: 3, label: 'IV', tone: 'accent' },
      { string: 1, fret: 5, label: 'V', tone: 'accent' },
      { string: 0, fret: 5, label: 'ii', tone: 'amber' },
      { string: 0, fret: 7, label: 'iii', tone: 'amber' },
      { string: 1, fret: 7, label: 'vi', tone: 'amber' },
    ],
  });
}

function read() {
  return `
<p>A <strong>key</strong> is a home base: one major scale and the 7 chords built from it. Roman numerals name those chords by their <strong>position</strong> in the key instead of their letter. That lets you see how songs work and move them anywhere.</p>

<h2>The seven chords of a major key</h2>
<div class="formula">I – ii – iii – IV – V – vi – vii°</div>
<ul>
  <li><strong>Uppercase</strong> = major (I, IV, V)</li>
  <li><strong>Lowercase</strong> = minor (ii, iii, vi)</li>
  <li><strong>°</strong> = diminished (vii°)</li>
</ul>
<div class="tip"><strong>The one formula to memorise:</strong> Major – minor – minor – Major – Major – minor – diminished. It's the same in every major key.</div>

<h2>Example: C major</h2>
<div class="grid-cards">${keyChords('C').map(c => `<div class="mini ${cls(c.triadType)}"><div class="k">${c.numeral}</div><div class="v">${c.triad}</div></div>`).join('')}</div>
<p>Where this comes from: stack 3rds on every note of the scale (see <em>Chord building</em>).</p>

<h2>Find the chords of any key, fast</h2>
<ol>
  <li>Write out the scale notes: D major = D E F♯ G A B C♯</li>
  <li>Attach the formula: <strong>D – Em – F♯m – G – A – Bm – C♯°</strong></li>
</ol>

<h3>The common guitar keys</h3>
${keyTable(COMMON_KEYS)}
<p class="caption">vii° left out. It's rare in pop.</p>

<h2>The 7th version of each chord</h2>
<p>Add one more 3rd and every chord in the key gets its “natural” 7th type:</p>
<div class="grid-cards">${keyChords('C').map(c => `<div class="mini ${cls(c.seventhType)}"><div class="k">${c.numeral}</div><div class="v" style="font-size:16px">${c.seventh}</div></div>`).join('')}</div>
<ul>
  <li><strong>maj7</strong> on I and IV</li>
  <li><strong>7</strong> (dominant) only on <strong>V</strong>: its tension pulls back home, G7 → C</li>
  <li><strong>m7</strong> on ii, iii and vi</li>
  <li><strong>6</strong> chords are used mostly on <strong>I</strong> (and sometimes IV), as a settled alternative to maj7</li>
</ul>

<h2>Fretboard shortcut</h2>
<p>With the I chord's root on the low E string, the other roots are always in the same spots:</p>
<figure class="figure">${shortcutBoard()}<figcaption>Key of G (I at fret 3). Red = I, green = IV & V, yellow = minor chords</figcaption></figure>
<ul>
  <li><strong>IV</strong>: same fret, A string</li>
  <li><strong>V</strong>: 2 frets higher, A string</li>
  <li><strong>ii</strong>: 2 frets higher, low E (minor)</li>
  <li><strong>vi</strong>: 2 frets higher than V, A string (minor), or 3 frets <em>below</em> I on the low E (when I is at fret 3 or higher)</li>
</ul>
<p>Use barre chords (E- or Em-shape on the low E, A- or Am-shape on the A string) and this works in every key.</p>

<h2>Songs as numbers</h2>
<p>Many pop songs use only <strong>I, IV, V and vi</strong>:</p>
<ul>
  <li><strong>Let It Be:</strong> C – G – Am – F = <strong>I – V – vi – IV</strong></li>
  <li><strong>Riptide:</strong> Am – G – C = <strong>vi – V – I</strong> (C shapes; the recording uses capo 1, so it sounds in D♭)</li>
  <li><strong>12-bar blues:</strong> I – IV – V, often all as 7 chords</li>
</ul>

<h2>Relative minor</h2>
<p>The <strong>vi</strong> chord is the home of the relative minor key, built from the same notes. C major ↔ A minor, G major ↔ E minor. A song that “feels minor” and comes to rest on Am, using the chords of C, is in A minor. Riptide is different: it starts on Am (vi) for a darker colour, but it comes to rest on C, so it is in C major.</p>`;
}

function explore(el) {
  let key = 'G';
  let sev = false;
  const render = () => {
    const ch = keyChords(key);
    el.innerHTML = `
<p class="muted small">Pick a key to see its chord family. Tap a chord to hear it.</p>
<div class="control"><div class="control-label">Key</div><div class="chips">${KEYS.map(k => `<button class="chip ${k === key ? 'active' : ''}" data-k="${k}">${k}</button>`).join('')}</div></div>
<div class="seg small" id="sev"><button class="${!sev ? 'active' : ''}" data-s="0">Triads</button><button class="${sev ? 'active' : ''}" data-s="1">7th chords</button></div>
<div class="grid-cards">${ch.map((c, i) => `<button class="mini ${cls(sev ? c.seventhType : c.triadType)}" data-i="${i}"><div class="k">${c.numeral}</div><div class="v" style="${sev ? 'font-size:16px' : ''}">${sev ? c.seventh : c.triad}</div><div class="s">${chordNotes(c.root, sev ? c.seventhType : c.triadType).join(' ')}</div></button>`).join('')}</div>
<div class="out"><div class="muted small">Scale</div><div class="big" style="font-size:18px">${majorScale(key).join(' ')}</div>
<div class="muted small" style="margin-top:8px">Relative minor: <strong>${ch[5].triad}</strong> · Dominant: <strong>${ch[4].root}7</strong> → ${ch[0].triad}</div></div>
<h3>Roots on the neck</h3>
<div class="figure">${rootsBoard(key)}</div>
<p class="caption">I on the low E (red). IV and V on the A string. ii and vi in yellow.</p>`;
    el.querySelectorAll('[data-k]').forEach(b => (b.onclick = () => { key = b.dataset.k; render(); }));
    el.querySelectorAll('[data-s]').forEach(b => (b.onclick = () => { sev = b.dataset.s === '1'; render(); }));
    el.querySelectorAll('[data-i]').forEach(b => (b.onclick = () => {
      const c = ch[+b.dataset.i];
      const t = CHORD_TYPES[sev ? c.seventhType : c.triadType];
      const base = 48 + pc(c.root);
      playChord([base - 12, ...t.semis.map(s => base + s)]);
    }));
  };
  render();
}

function rootsBoard(key) {
  const r = fretOf(0, pc(key));
  return fretboard({
    from: r === 0 ? 0 : Math.max(1, r - 1),
    to: r + 5,
    dots: [
      { string: 0, fret: r, label: 'I', tone: 'root' },
      { string: 1, fret: r, label: 'IV', tone: 'accent' },
      { string: 1, fret: r + 2, label: 'V', tone: 'accent' },
      { string: 0, fret: r + 2, label: 'ii', tone: 'amber' },
      { string: 1, fret: r + 4, label: 'vi', tone: 'amber' },
    ],
  });
}

// ---- Questions
function qChordOf() {
  const key = rand(COMMON_KEYS);
  const i = randInt(0, 5);
  const ch = keyChords(key);
  const answer = ch[i].triad;
  const opts = new Set([answer]);
  ch.slice(0, 6).forEach(c => opts.size < 4 && c.triad !== answer && Math.random() < 0.6 && opts.add(c.triad));
  while (opts.size < 4) opts.add(rand(ch).triad);
  return {
    kind: 'choice',
    prompt: `What is the <strong>${NUMERALS[i]}</strong> chord in the key of <strong>${key}</strong>?`,
    options: [...opts],
    answer,
    explain: `${key}: ${ch.map(c => `${c.numeral} ${c.triad}`).join(' · ')}.`,
  };
}

function qNumeralOf() {
  const key = rand(COMMON_KEYS);
  const i = randInt(1, 5);
  const ch = keyChords(key);
  return {
    kind: 'choice',
    prompt: `In the key of <strong>${key}</strong>, which numeral is <strong>${ch[i].triad}</strong>?`,
    options: shuffle(NUMERALS.slice(0, 6).filter(n => n !== NUMERALS[i])).slice(0, 3).concat([NUMERALS[i]]),
    answer: NUMERALS[i],
    explain: `${key} major: ${majorScale(key).join(' ')}. ${ch[i].root} is note ${i + 1}, so ${ch[i].triad} = ${NUMERALS[i]}.`,
  };
}

function qQualityOf() {
  const i = randInt(0, 6);
  const t = ['Major', 'Minor', 'Minor', 'Major', 'Major', 'Minor', 'Diminished'][i];
  return {
    kind: 'choice',
    prompt: `In any major key, the <strong>${NUMERALS[i].replace('°', '')}</strong> chord is…`,
    options: ['Major', 'Minor', 'Diminished'],
    keepOrder: true,
    cols: 1,
    answer: t,
    explain: 'Major – minor – minor – Major – Major – minor – diminished.',
  };
}

function qDominant() {
  const key = rand(COMMON_KEYS);
  const ch = keyChords(key);
  const answer = ch[4].seventh;
  return {
    kind: 'choice',
    prompt: `Which <strong>dominant 7</strong> chord pulls home to <strong>${key}</strong>?`,
    options: [answer, ch[3].root + '7', ch[1].root + '7', ch[5].root + '7'],
    answer,
    explain: `The V chord gets the dominant 7: ${answer} → ${key}.`,
  };
}

function qSeventhType() {
  const i = randInt(0, 5);
  const label = { maj7: 'maj7', m7: 'm7', 7: '7 (dominant)' };
  const key = keyChords('C')[i];
  return {
    kind: 'choice',
    prompt: `Which 7th chord type naturally sits on <strong>${NUMERALS[i]}</strong>?`,
    options: ['maj7', 'm7', '7 (dominant)'],
    keepOrder: true,
    cols: 1,
    answer: label[key.seventhType],
    explain: 'maj7 on I and IV, 7 on V, m7 on ii, iii and vi. In C: Cmaj7, Dm7, Em7, Fmaj7, G7, Am7.',
  };
}

function qRelMinor() {
  const key = rand(COMMON_KEYS);
  const answer = keyChords(key)[5].triad;
  const opts = new Set([answer]);
  keyChords(key).forEach(c => c.triadType === 'm' && opts.add(c.triad));
  while (opts.size < 4) opts.add(rand(['Cm', 'Gm', 'Bm', 'F♯m', 'Dm', 'C♯m']));
  return {
    kind: 'choice',
    prompt: `What is the <strong>relative minor</strong> of ${key} major?`,
    options: [...opts].slice(0, 4).includes(answer) ? [...opts].slice(0, 4) : [answer, ...[...opts].slice(0, 3)],
    answer,
    explain: `The relative minor is the vi chord: ${answer}.`,
  };
}

export default {
  id: 'keys',
  title: 'Keys & Roman numerals',
  blurb: 'I ii iii IV V vi vii°, 7th versions, fretboard shortcut',
  read,
  explore,
  questions: [qChordOf, qChordOf, qNumeralOf, qNumeralOf, qQualityOf, qDominant, qSeventhType, qRelMinor],
};
