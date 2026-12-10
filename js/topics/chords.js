import { chordChart } from '../svg.js';
import { CHORD_TYPES, KEYS, chordNotes, majorScale, keyChords, pc, rand, shuffle } from '../theory.js';
import { playChord } from '../audio.js';
import { t, isDe } from '../i18n.js';

// Open chord shapes: frets low E..high E (-1 muted), fingers
export const SHAPES = {
  C: { frets: [-1, 3, 2, 0, 1, 0], fingers: [0, 3, 2, 0, 1, 0] },
  Cmaj7: { frets: [-1, 3, 2, 0, 0, 0], fingers: [0, 3, 2, 0, 0, 0] },
  C7: { frets: [-1, 3, 2, 3, 1, 0], fingers: [0, 3, 2, 4, 1, 0] },
  G: { frets: [3, 2, 0, 0, 0, 3], fingers: [2, 1, 0, 0, 0, 3] },
  G6: { frets: [3, 2, 0, 0, 0, 0], fingers: [2, 1, 0, 0, 0, 0] },
  G7: { frets: [3, 2, 0, 0, 0, 1], fingers: [3, 2, 0, 0, 0, 1] },
  Am: { frets: [-1, 0, 2, 2, 1, 0], fingers: [0, 0, 2, 3, 1, 0] },
  Am7: { frets: [-1, 0, 2, 0, 1, 0], fingers: [0, 0, 2, 0, 1, 0] },
  Em: { frets: [0, 2, 2, 0, 0, 0], fingers: [0, 2, 3, 0, 0, 0] },
  Em7: { frets: [0, 2, 0, 0, 0, 0], fingers: [0, 2, 0, 0, 0, 0] },
  D: { frets: [-1, -1, 0, 2, 3, 2], fingers: [0, 0, 0, 1, 3, 2] },
  D7: { frets: [-1, -1, 0, 2, 1, 2], fingers: [0, 0, 0, 2, 1, 3] },
  Dm7: { frets: [-1, -1, 0, 2, 1, 1], fingers: [0, 0, 0, 2, 1, 1] },
  Fmaj7: { frets: [-1, -1, 3, 2, 1, 0], fingers: [0, 0, 3, 2, 1, 0] },
  E7: { frets: [0, 2, 0, 1, 0, 0], fingers: [0, 2, 0, 1, 0, 0] },
  A7: { frets: [-1, 0, 2, 0, 2, 0], fingers: [0, 0, 2, 0, 3, 0] },
};
const OPEN_MIDI = [40, 45, 50, 55, 59, 64];
const NOTE = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'B♭', 'B'];

export function chart(name, highlight = []) {
  const s = SHAPES[name];
  const notes = s.frets.map((f, i) => (f < 0 ? '' : NOTE[(OPEN_MIDI[i] + f) % 12]));
  return chordChart({ name, frets: s.frets, fingers: s.fingers, highlight, notes });
}
export function shapeMidis(name) {
  return SHAPES[name].frets.map((f, i) => (f < 0 ? null : OPEN_MIDI[i] + f)).filter(m => m !== null);
}

function stackTable(key) {
  const scale = majorScale(key);
  const ch = keyChords(key);
  return `<div class="table-wrap"><table><tr><th>${t('Start', 'Ausgangston')}</th><th>${t('Stack (skip one)', 'Schichtung (einen auslassen)')}</th><th>${t('Chord', 'Akkord')}</th></tr>
${scale.map((n, i) => `<tr><td>${n}</td><td>${n} – ${scale[(i + 2) % 7]} – ${scale[(i + 4) % 7]}</td><td><span class="tag ${ch[i].triadType === 'maj' ? 'maj' : ch[i].triadType === 'm' ? 'min' : 'dim'}">${ch[i].triad}</span></td></tr>`).join('')}
</table></div>`;
}

function readEn() {
  return `
<p>To build a chord, <strong>stack every other note of a scale</strong>: take a note, skip one, take one, skip one, take one. Each jump is a <strong>3rd</strong>.</p>

<h2>Stacking 3rds in C major</h2>
<div class="formula">C D E F G A B → C · E · G</div>
${stackTable('C')}

<h2>Major, minor or diminished</h2>
<p>The scale mixes whole and half steps, so 3rds come in two sizes:</p>
<ul><li><strong>Major 3rd</strong> = 4 frets</li><li><strong>Minor 3rd</strong> = 3 frets</li></ul>
<p>The order of the two 3rds decides the chord type:</p>
<div class="table-wrap"><table>
<tr><th>Type</th><th>3rds</th><th>Formula</th><th>Example</th></tr>
<tr><td><span class="tag maj">Major</span></td><td>4 + 3</td><td>1 – 3 – 5</td><td>C E G</td></tr>
<tr><td><span class="tag min">Minor</span></td><td>3 + 4</td><td>1 – ♭3 – 5</td><td>D F A</td></tr>
<tr><td><span class="tag dim">Diminished</span></td><td>3 + 3</td><td>1 – ♭3 – ♭5</td><td>B D F</td></tr>
</table></div>
<div class="tip"><strong>Remember:</strong> major and minor differ by <strong>one note</strong>, the 3rd. To turn Am into A (major), raise C to C♯.</div>

<h2>7th chords: one more 3rd</h2>
<p>Stack one more 3rd to add the 7th:</p>
<div class="table-wrap"><table>
<tr><th>Chord</th><th>Formula</th><th>Sound</th></tr>
<tr><td><strong>maj7</strong> (Cmaj7)</td><td>1 – 3 – 5 – maj7</td><td class="muted">dreamy, soft</td></tr>
<tr><td><strong>7</strong> (G7)</td><td>1 – 3 – 5 – ♭7</td><td class="muted">bluesy, wants to resolve</td></tr>
<tr><td><strong>m7</strong> (Am7)</td><td>1 – ♭3 – 5 – ♭7</td><td class="muted">mellow, smooth</td></tr>
<tr><td><strong>m7♭5</strong> (Bm7♭5)</td><td>1 – ♭3 – ♭5 – ♭7</td><td class="muted">dark, rare in pop</td></tr>
</table></div>
<p><strong>C7</strong> always means the dominant (♭7). Only the “maj” in <strong>Cmaj7</strong> (also written CM7 or CΔ7) gives the major 7th, one fret higher.</p>

<h2>C vs. Cmaj7 vs. C7</h2>
<div class="charts">${chart('C', [4])}${chart('Cmaj7', [4])}${chart('C7', [3])}</div>
<p class="caption">Cmaj7: lift your index finger off the B string; the open B is the maj7. C7: add B♭ on the G string with your pinky.</p>

<h2>6 chords</h2>
<p>A <strong>6</strong> chord adds the 6th: 1 – 3 – 5 – 6. G6 = G B D + <strong>E</strong>. The 6th adds colour with very little tension, so the chord still sounds settled. 6 chords often end a song.</p>
<div class="charts">${chart('G', [5])}${chart('G6', [5])}${chart('G7', [5])}</div>
<p class="caption">G6: leave the high E string open. G7: play the high E string at fret 1 (F).</p>
<div class="tip"><strong>Same notes:</strong> G6 (G B D E) and Em7 (E G B D) have the same four notes. The bass note decides which chord you hear.</div>

<h2>Open 7th-chord shapes</h2>
<div class="charts">${chart('Am7', [3])}${chart('Em7', [2])}${chart('Dm7', [4])}${chart('Fmaj7', [5])}${chart('E7', [2])}${chart('A7', [3])}</div>
<p class="caption">Highlighted: the 7th, which turns the triad into a 7th chord</p>

<div class="tip"><strong>Try it:</strong> play C → Cmaj7 → C7 in a row and listen to how the 7th changes the mood. Then loop Cmaj7 → Fmaj7.</div>`;
}

function readDe() {
  return `
<p>Einen Akkord baust du, indem du <strong>jeden zweiten Ton einer Tonleiter schichtest</strong>: Nimm einen Ton, lass einen aus, nimm einen, lass einen aus, nimm einen. Jeder Sprung ist eine <strong>Terz</strong>.</p>

<h2>Terzen schichten in C-Dur</h2>
<div class="formula">C D E F G A B → C · E · G</div>
${stackTable('C')}

<h2>Dur, Moll oder vermindert</h2>
<p>Die Tonleiter mischt Ganz- und Halbtöne, deshalb gibt es Terzen in zwei Größen:</p>
<ul><li><strong>Große Terz</strong> = 4 Bünde</li><li><strong>Kleine Terz</strong> = 3 Bünde</li></ul>
<p>Die Reihenfolge der beiden Terzen bestimmt den Akkordtyp:</p>
<div class="table-wrap"><table>
<tr><th>Typ</th><th>Terzen</th><th>Formel</th><th>Beispiel</th></tr>
<tr><td><span class="tag maj">Dur</span></td><td>4 + 3</td><td>1 – 3 – 5</td><td>C E G</td></tr>
<tr><td><span class="tag min">Moll</span></td><td>3 + 4</td><td>1 – ♭3 – 5</td><td>D F A</td></tr>
<tr><td><span class="tag dim">Vermindert</span></td><td>3 + 3</td><td>1 – ♭3 – ♭5</td><td>B D F</td></tr>
</table></div>
<div class="tip"><strong>Merke:</strong> Dur und Moll unterscheiden sich in <strong>einem Ton</strong>, der Terz. Um aus Am ein A (Dur) zu machen, erhöhst du C zu C♯.</div>

<h2>Septakkorde: noch eine Terz</h2>
<p>Schichte noch eine Terz darauf, dann kommt die Septime dazu:</p>
<div class="table-wrap"><table>
<tr><th>Akkord</th><th>Formel</th><th>Klang</th></tr>
<tr><td><strong>maj7</strong> (Cmaj7)</td><td>1 – 3 – 5 – maj7</td><td class="muted">verträumt, weich</td></tr>
<tr><td><strong>7</strong> (G7)</td><td>1 – 3 – 5 – ♭7</td><td class="muted">bluesig, will sich auflösen</td></tr>
<tr><td><strong>m7</strong> (Am7)</td><td>1 – ♭3 – 5 – ♭7</td><td class="muted">sanft, rund</td></tr>
<tr><td><strong>m7♭5</strong> (Bm7♭5)</td><td>1 – ♭3 – ♭5 – ♭7</td><td class="muted">düster, selten im Pop</td></tr>
</table></div>
<p><strong>C7</strong> meint immer den Dominantseptakkord (♭7). Nur das „maj“ in <strong>Cmaj7</strong> (auch CM7 oder CΔ7 geschrieben) ergibt die große Septime, einen Bund höher.</p>

<h2>C vs. Cmaj7 vs. C7</h2>
<div class="charts">${chart('C', [4])}${chart('Cmaj7', [4])}${chart('C7', [3])}</div>
<p class="caption">Cmaj7: Heb den Zeigefinger von der B-Saite; die leere B-Saite ist die maj7. C7: Greif mit dem kleinen Finger B♭ auf der G-Saite dazu.</p>

<h2>Akkorde mit Sexte</h2>
<p>Ein Akkord mit <strong>6</strong> nimmt die Sexte dazu: 1 – 3 – 5 – 6. G6 = G B D + <strong>E</strong>. Die Sexte bringt Farbe mit sehr wenig Spannung, deshalb klingt der Akkord weiterhin ruhig. Akkorde mit Sexte stehen oft am Ende eines Songs.</p>
<div class="charts">${chart('G', [5])}${chart('G6', [5])}${chart('G7', [5])}</div>
<p class="caption">G6: Lass die hohe E-Saite leer klingen. G7: Greif die hohe E-Saite im 1. Bund (F).</p>
<div class="tip"><strong>Gleiche Töne:</strong> G6 (G B D E) und Em7 (E G B D) haben dieselben vier Töne. Der Basston entscheidet, welchen Akkord du hörst.</div>

<h2>Offene Septakkord-Griffe</h2>
<div class="charts">${chart('Am7', [3])}${chart('Em7', [2])}${chart('Dm7', [4])}${chart('Fmaj7', [5])}${chart('E7', [2])}${chart('A7', [3])}</div>
<p class="caption">Hervorgehoben: die Septime, die den Dreiklang zum Septakkord macht</p>

<div class="tip"><strong>Probier es aus:</strong> Spiel C → Cmaj7 → C7 hintereinander und hör, wie die Septime die Stimmung verändert. Spiel danach Cmaj7 → Fmaj7 immer wieder im Wechsel.</div>`;
}

function read() {
  return isDe() ? readDe() : readEn();
}

function explore(el) {
  let root = 'C';
  let type = 'maj7';
  const render = () => {
    const ct = CHORD_TYPES[type];
    const notes = chordNotes(root, type);
    const name = root + ct.suffix;
    el.innerHTML = `
<p class="muted small">${t('Pick a root and a type to see and hear the notes of the chord.', 'Wähle Grundton und Typ, um die Töne des Akkords zu sehen und zu hören.')}</p>
<div class="control"><div class="control-label">${t('Root', 'Grundton')}</div><div class="chips">${KEYS.map(k => `<button class="chip ${k === root ? 'active' : ''}" data-k="${k}">${k}</button>`).join('')}</div></div>
<div class="control"><div class="control-label">${t('Type', 'Typ')}</div><div class="chips">${Object.entries(CHORD_TYPES).map(([k, v]) => `<button class="chip ${k === type ? 'active' : ''}" data-t="${k}">${t(v.label, v.labelDe)}</button>`).join('')}</div></div>
<div class="out"><div class="big">${name}</div>
<div class="grid-cards">${notes.map((n, i) => `<div class="mini ${i === 0 ? 'dim' : ct.degrees[i].includes('♭') ? 'min' : 'maj'}"><div class="k">${ct.degrees[i]}</div><div class="v">${n}</div></div>`).join('')}</div>
<div class="muted small">${t('Formula', 'Formel')}: ${ct.degrees.join(' – ')} · ${t('frets from root', 'Bünde ab Grundton')}: ${ct.semis.join(' – ')}</div></div>
${SHAPES[name] ? `<div class="charts">${chart(name)}</div>` : ''}
<div class="row"><button class="btn secondary" id="play">▶ ${t(`Play ${name}`, `${name} spielen`)}</button></div>`;
    el.querySelectorAll('[data-k]').forEach(b => (b.onclick = () => { root = b.dataset.k; render(); }));
    el.querySelectorAll('[data-t]').forEach(b => (b.onclick = () => { type = b.dataset.t; render(); }));
    el.querySelector('#play').onclick = () => {
      if (SHAPES[name]) return playChord(shapeMidis(name));
      const base = 48 + pc(root);
      playChord(ct.semis.map(s => base + s));
    };
  };
  render();
}

// ---- Questions
function qNotes() {
  const root = rand(['C', 'G', 'D', 'A', 'E', 'F']);
  const type = rand(['maj', 'm', 'maj7', '7', 'm7', '6']);
  const ct = CHORD_TYPES[type];
  const right = chordNotes(root, type).join(' ');
  const wrongTypes = shuffle(Object.keys(CHORD_TYPES).filter(k => k !== type && CHORD_TYPES[k].semis.length === ct.semis.length && chordNotes(root, k).join(' ') !== right)).slice(0, 3);
  return {
    kind: 'choice',
    prompt: t(`Which notes make <strong>${root}${ct.suffix}</strong>?`, `Welche Töne bilden <strong>${root}${ct.suffix}</strong>?`),
    options: [right, ...wrongTypes.map(k => chordNotes(root, k).join(' '))],
    answer: right,
    cols: 1,
    explain: `${t(ct.label, ct.labelDe)}: ${ct.degrees.join(' – ')} → ${right}.`,
  };
}

function qFormula() {
  const type = rand(Object.keys(CHORD_TYPES));
  const ct = CHORD_TYPES[type];
  const others = shuffle(Object.keys(CHORD_TYPES).filter(k => k !== type)).slice(0, 3);
  const label = k => t(CHORD_TYPES[k].label, CHORD_TYPES[k].labelDe);
  return {
    kind: 'choice',
    prompt: t(`Which chord type is <strong>${ct.degrees.join(' – ')}</strong>?`, `Welcher Akkordtyp ist <strong>${ct.degrees.join(' – ')}</strong>?`),
    options: [label(type), ...others.map(label)],
    answer: label(type),
    explain: t(`${ct.label} (suffix “${ct.suffix || 'none'}”) = ${ct.degrees.join(' – ')}.`, `${ct.labelDe} (${ct.suffix ? `Zusatz „${ct.suffix}“` : 'ohne Zusatz'}) = ${ct.degrees.join(' – ')}.`),
  };
}

function qThirds() {
  const frets = f => `${f} ${t('frets', 'Bünde')}`;
  const items = [['Major', 'Durdreiklang', frets('4 + 3')], ['Minor', 'Molldreiklang', frets('3 + 4')], ['Diminished', 'verminderter Dreiklang', frets('3 + 3')]];
  const [name, nameDe, ans] = rand(items);
  return {
    kind: 'choice',
    prompt: t(`How is a <strong>${name.toLowerCase()}</strong> triad stacked?`, `Wie ist ein <strong>${nameDe}</strong> geschichtet?`),
    options: [...items.map(i => i[2]), frets('4 + 4')],
    answer: ans,
    explain: t('Major 3rd = 4 frets, minor 3rd = 3 frets. A major triad puts the major 3rd first, a minor triad the minor 3rd first.', 'Große Terz = 4 Bünde, kleine Terz = 3 Bünde. Ein Durdreiklang beginnt mit der großen Terz, ein Molldreiklang mit der kleinen Terz.'),
  };
}

function qAddNote() {
  const items = [
    ['G', 'G6', 'E', '6th', 'Sexte'],
    ['C', 'Cmaj7', 'B', 'maj7', 'große Septime (maj7)'],
    ['C', 'C7', 'B♭', '♭7', 'kleine Septime (♭7)'],
    ['A', 'A7', 'G', '♭7', 'kleine Septime (♭7)'],
    ['D', 'Dmaj7', 'C♯', 'maj7', 'große Septime (maj7)'],
    ['F', 'F6', 'D', '6th', 'Sexte'],
    ['E', 'E7', 'D', '♭7', 'kleine Septime (♭7)'],
  ];
  const [from, to, note, what, whatDe] = rand(items);
  const scale = majorScale(from);
  return {
    kind: 'choice',
    prompt: t(`Which note turns <strong>${from}</strong> into <strong>${to}</strong>?`, `Welcher Ton macht aus <strong>${from}</strong> ein <strong>${to}</strong>?`),
    options: [note, ...shuffle(scale.filter(n => n !== from && n !== note)).slice(0, 3)],
    answer: note,
    explain: t(`${to} adds the ${what}: ${note}.`, `${to} nimmt die ${whatDe} dazu: ${note}.`),
  };
}

function qStack() {
  const key = rand(['C', 'G', 'D', 'F']);
  const scale = majorScale(key);
  const i = rand([1, 2, 3, 4, 5]);
  const ch = keyChords(key)[i];
  return {
    kind: 'choice',
    prompt: t(`In <strong>${key} major</strong> (${scale.join(' ')}), stack 3rds starting on <strong>${scale[i]}</strong>. Which chord do you get?`, `Schichte in <strong>${key}-Dur</strong> (${scale.join(' ')}) Terzen ab <strong>${scale[i]}</strong>. Welcher Akkord entsteht?`),
    options: [ch.triad, scale[i] + (ch.triadType === 'm' ? '' : 'm'), scale[i] + '°', scale[i] + '7'].filter((v, k, a) => a.indexOf(v) === k),
    answer: ch.triad,
    explain: `${scale[i]} – ${scale[(i + 2) % 7]} – ${scale[(i + 4) % 7]} = ${ch.triad}.`,
  };
}

export default {
  id: 'chords',
  get title() { return t('Chord building', 'Akkordaufbau'); },
  get blurb() { return t('Stacking 3rds, major/minor, 7th and 6 chords', 'Terzen schichten, Dur/Moll, Septakkorde und Akkorde mit Sexte'); },
  read,
  explore,
  questions: [qNotes, qNotes, qFormula, qThirds, qAddNote, qStack, qStack],
};
