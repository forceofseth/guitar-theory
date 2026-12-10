import { fretboard, strip } from '../svg.js';
import { KEYS, majorScale, pc, pattern1, fretMidi, fretOf, MAJOR_SEMIS, rand, randInt, shuffle, plainName, majorPattern, PATTERN_SHAPES, PATTERN_ROOT_STRINGS, fretPc } from '../theory.js';
import { playMelody } from '../audio.js';
import { t, isDe } from '../i18n.js';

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
  for (let i = 0; i < 7; i++) gaps.push({ between: [idx[i], idx[i + 1]], text: idx[i + 1] - idx[i] === 2 ? t('W', '1') : t('H', '½'), tone: idx[i + 1] - idx[i] === 1 ? 'h' : '' });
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

// Patterns 1-5 (majorPattern). Fingering exists for Pattern 1 only.
const dotLabel = (d, key, labelMode) => (labelMode === 'note' ? majorScale(key)[d.degree - 1] : labelMode === 'finger' && d.finger !== undefined ? (d.fret === 0 ? '0' : d.finger) : d.degree);

export function patternBoard(key, n, labelMode = 'degree') {
  const p = majorPattern(key, n);
  return fretboard({
    from: Math.max(0, p.from - 1),
    to: p.to + 1,
    dots: p.dots.map(d => ({ ...d, label: dotLabel(d, key, labelMode), tone: d.degree === 1 ? 'root' : 'normal' })),
  });
}

// Whole neck (frets 0-15): pattern n solid, the other scale notes dashed
function neckBoard(key, n, labelMode = 'degree') {
  const p = majorPattern(key, n);
  const rootPc = pc(key);
  const dots = [];
  for (let s = 0; s < 6; s++) {
    for (let f = 0; f <= 15; f++) {
      const deg = MAJOR_SEMIS.indexOf((fretPc(s, f) - rootPc + 12) % 12) + 1;
      if (!deg) continue;
      const inP = p.dots.find(d => d.string === s && d.fret === f);
      const d = inP || { string: s, fret: f, degree: deg };
      dots.push({ ...d, label: dotLabel(d, key, inP ? labelMode : labelMode === 'finger' ? 'degree' : labelMode), tone: inP ? (deg === 1 ? 'root' : 'normal') : 'ghost' });
    }
  }
  return fretboard({ from: 0, to: 15, dots, fretWidth: 26 });
}

const STRING_EN = ['low E', 'A', 'D', 'G', 'B', 'high E'];
const STRING_DE = ['tiefen E', 'A', 'D', 'G', 'B', 'hohen E']; // dative: „auf der tiefen E-Saite“
// Lowest fret of each pattern, counted from the Pattern 1 root on the low E
const PATTERN_START = { 1: -1, 2: 1, 3: 4, 4: 6, 5: 8 };
const rootStringsEn = n => PATTERN_ROOT_STRINGS[n].map(s => STRING_EN[s]).join(', ').replace(/, ([^,]*)$/, ' and $1');
const rootStringsDe = n => PATTERN_ROOT_STRINGS[n].map(s => `${STRING_DE[s]}-`).join(', ').replace(/, ([^,]*)$/, ' und $1').replace(/-$/, '-Saite');

function oneString(key) {
  const f0 = fretOf(0, pc(key));
  const scale = majorScale(key);
  const dots = MAJOR_SEMIS.concat([12]).map((s, i) => ({ string: 0, fret: f0 + s, label: i === 7 ? scale[0] : scale[i], tone: i % 7 === 0 ? 'root' : 'normal' }));
  return fretboard({ from: f0 === 0 ? 0 : f0 - 1 < 1 ? 1 : f0 - 1, to: Math.min(f0 + 12, 15), dots, fretWidth: 26 });
}

// Read section "All five patterns" (after Pattern 1)
const SHAPE_DE = n => `${PATTERN_SHAPES[n]}-Form`;
const startCell = (key, n) => {
  const r = pattern1(key).rootFret;
  const from = majorPattern(key, n).from;
  return from === r + PATTERN_START[n] ? `${from}` : `${r + PATTERN_START[n]} / ${from}`;
};
const startRule = (n, root) => (PATTERN_START[n] < 0 ? `${root} − ${-PATTERN_START[n]}` : `${root} + ${PATTERN_START[n]}`);

function allFiveEn() {
  const g = n => majorPattern('G', n);
  return `
<h2>All five patterns</h2>
<p>Pattern 1 covers one area of the neck. Four more patterns cover the rest, so the five together span the whole neck. Each pattern holds all seven notes of the scale, 2 or 3 on each string.</p>
<p>Neighbouring patterns overlap: on every string, the top note of Pattern 1 is also a note of Pattern 2. The same holds from 2 to 3, 3 to 4, 4 to 5, and from 5 to Pattern 1 again, 12 frets higher.</p>
${[2, 3, 4, 5].map(n => `<figure class="figure">${patternBoard('G', n)}<figcaption>Pattern ${n} in G (frets ${g(n).from}–${g(n).to}). Roots on the ${rootStringsEn(n)} strings</figcaption></figure>`).join('\n')}
<p>Patterns 2, 4 and 5 span five frets: stretch the index or little finger to reach the outer fret.</p>
<div class="table-wrap"><table><tr><th>Pattern</th><th>Frets in G</th><th>Roots on</th><th>Chord shape</th></tr>
${[1, 2, 3, 4, 5].map(n => `<tr><td><strong>${n}</strong></td><td>${g(n).from}–${g(n).to}</td><td>${rootStringsEn(n)}</td><td>${PATTERN_SHAPES[n]} shape</td></tr>`).join('')}
</table></div>

<h3>Move all five to another key</h3>
<p>The shapes stay the same in every key; only their place on the neck changes. Find the root on the low E string: Pattern 1 sits around it, with the middle finger on the root. Count from that root fret to find where each pattern starts:</p>
<div class="table-wrap"><table><tr><th>Pattern</th><th>Lowest fret</th><th>in G</th><th>in A</th></tr>
${[1, 2, 3, 4, 5].map(n => `<tr><td><strong>${n}</strong></td><td>${startRule(n, 'root')}</td><td>${startCell('G', n)}</td><td>${startCell('A', n)}</td></tr>`).join('')}
</table></div>
<p>Every pattern also exists 12 frets higher or lower. In A, Pattern 5 starts at fret ${pattern1('A').rootFret + PATTERN_START[5]}, or 12 frets lower at fret ${majorPattern('A', 5).from}.</p>

<h3>CAGED</h3>
<p>Each pattern surrounds one open chord shape, moved up the neck so that it becomes the key’s I chord. The roots of the chord shape are the roots of the pattern. In G, Pattern 1 contains the E shape (the G barre chord at fret 3), Pattern 2 the D shape, Pattern 3 the C shape, Pattern 4 the A shape (the G barre chord at fret 10) and Pattern 5 the G shape. Up the neck, the shapes follow the order E – D – C – A – G and then E again: the word CAGED, read from the E.</p>
<p>Books and courses number the patterns differently (some call the C shape Pattern 1). The shape letters are the same everywhere; the numbers here follow your lesson sheet.</p>

<div class="tip"><strong>Practice:</strong> put on a backing track in G. Play Pattern 1 up and down, then move into Pattern 2 through the notes they share and play Pattern 2. Go back and forth until the change is smooth, then add Pattern 3, and so on across the neck. Keep landing on 1, 3 or 5 of the chord that is playing.</div>`;
}

function allFiveDe() {
  const g = n => majorPattern('G', n);
  return `
<h2>Alle fünf Patterns</h2>
<p>Pattern 1 deckt einen Bereich des Griffbretts ab. Vier weitere Patterns decken den Rest ab, zusammen also das ganze Griffbrett. Jedes Pattern enthält alle sieben Töne der Tonleiter, 2 oder 3 pro Saite.</p>
<p>Benachbarte Patterns überlappen sich: Auf jeder Saite gehört der höchste Ton von Pattern 1 auch zu Pattern 2. Das gilt ebenso von 2 zu 3, von 3 zu 4, von 4 zu 5 und von 5 zurück zu Pattern 1, 12 Bünde höher.</p>
${[2, 3, 4, 5].map(n => `<figure class="figure">${patternBoard('G', n)}<figcaption>Pattern ${n} in G (Bund ${g(n).from}–${g(n).to}). Grundtöne auf der ${rootStringsDe(n)}</figcaption></figure>`).join('\n')}
<p>Pattern 2, 4 und 5 reichen über fünf Bünde: Für den äußeren Bund streckst du den Zeigefinger oder den kleinen Finger.</p>
<div class="table-wrap"><table><tr><th>Pattern</th><th>Bünde in G</th><th>Grundtöne auf der</th><th>Akkordform</th></tr>
${[1, 2, 3, 4, 5].map(n => `<tr><td><strong>${n}</strong></td><td>${g(n).from}–${g(n).to}</td><td>${rootStringsDe(n)}</td><td>${SHAPE_DE(n)}</td></tr>`).join('')}
</table></div>

<h3>Alle fünf in eine andere Tonart verschieben</h3>
<p>Die Formen bleiben in jeder Tonart gleich; nur ihr Platz auf dem Griffbrett ändert sich. Such den Grundton auf der tiefen E-Saite: Pattern 1 liegt um ihn herum, mit dem Mittelfinger auf dem Grundton. Von diesem Bund aus zählst du, wo jedes Pattern beginnt:</p>
<div class="table-wrap"><table><tr><th>Pattern</th><th>Tiefster Bund</th><th>in G</th><th>in A</th></tr>
${[1, 2, 3, 4, 5].map(n => `<tr><td><strong>${n}</strong></td><td>${startRule(n, 'Grundton')}</td><td>${startCell('G', n)}</td><td>${startCell('A', n)}</td></tr>`).join('')}
</table></div>
<p>Jedes Pattern gibt es auch 12 Bünde höher oder tiefer. In A beginnt Pattern 5 im ${pattern1('A').rootFret + PATTERN_START[5]}. Bund oder 12 Bünde tiefer im ${majorPattern('A', 5).from}. Bund.</p>

<h3>CAGED</h3>
<p>Jedes Pattern umschließt einen offenen Akkordgriff, der so weit das Griffbrett hinauf verschoben ist, dass er zum I-Akkord der Tonart wird. Die Grundtöne des Griffs sind die Grundtöne des Patterns. In G enthält Pattern 1 die E-Form (den G-Barré-Akkord im 3. Bund), Pattern 2 die D-Form, Pattern 3 die C-Form, Pattern 4 die A-Form (den G-Barré-Akkord im 10. Bund) und Pattern 5 die G-Form. Das Griffbrett hinauf folgen die Formen in der Reihe E – D – C – A – G und dann wieder E: das Wort CAGED, ab dem E gelesen.</p>
<p>Bücher und Kurse nummerieren die Patterns unterschiedlich (manche nennen die C-Form Pattern 1). Die Buchstaben der Formen sind überall gleich; die Nummern hier folgen deinem Unterrichtsblatt.</p>

<div class="tip"><strong>Übung:</strong> Spiel zu einem Backing Track in G. Spiel Pattern 1 auf und ab, wechsle über die gemeinsamen Töne in Pattern 2 und spiel Pattern 2. Wechsle hin und her, bis der Übergang flüssig ist, dann nimm Pattern 3 dazu, und so weiter über das ganze Griffbrett. Lande immer wieder auf der 1, 3 oder 5 des Akkords, der gerade klingt.</div>`;
}

function readEn() {
  return `
<p>The major scale is the “do-re-mi” scale. Chords, keys and the Roman numerals are all built from it.</p>

<h2>The pattern</h2>
<p>Every major scale follows the same pattern of steps, whatever the starting note:</p>
<div class="formula">W – W – H – W – W – W – H</div>
<p><strong>W</strong> = whole step = 2 frets. <strong>H</strong> = half step = 1 fret. In numbers:</p>
<div class="formula">Steps: 2 – 2 – 1 – 2 – 2 – 2 – 1</div>
<div class="formula">From root: 0 – 2 – 4 – 5 – 7 – 9 – 11 – 12</div>

<h2>C major</h2>
<figure class="figure">${scaleStrip('C')}<figcaption>C major uses only the natural notes, with no sharps or flats</figcaption></figure>
<p>On the interval line, the major scale is <strong>1 – 2 – 3 – 4 – 5 – 6 – maj7 – 8</strong>. It leaves out ♭2, ♭3, ♯4, ♭6 and ♭7.</p>

<h2>Same pattern, different root</h2>
<figure class="figure">${scaleStrip('G')}<figcaption>G major needs one sharp, F♯, to keep the pattern</figcaption></figure>
<p>Starting on G, the 7th note must be F♯, not F, so that the last step is a half step. For the same reason, every key has its own set of sharps or flats.</p>
<div class="table-wrap"><table><tr><th>Key</th><th>Notes</th></tr>
${['C', 'G', 'D', 'A', 'E', 'F'].map(k => `<tr><td><strong>${k}</strong></td><td>${majorScale(k).join(' ')}</td></tr>`).join('')}
</table></div>

<h2>On one string</h2>
<p>From any root, play the frets 0 – 2 – 4 – 5 – 7 – 9 – 11 – 12 above it. G major on the low E string:</p>
<figure class="figure">${oneString('G')}</figure>
<div class="tip"><strong>Drill:</strong> pick a random root on the low E string and play the pattern up that string. Say “W, W, H…” or the note names as you go. This trains the pattern and the fretboard together.</div>

<h2>Pattern 1: the scale in one position</h2>
<p>Instead of moving along one string, stay in one position, one finger per fret, and change strings. Play the root on the low E string with your <strong>middle finger</strong>.</p>
<figure class="figure">${pattern1Board('G')}<figcaption>Pattern 1 in G (root at fret 3). Numbers = scale degree, red = root</figcaption></figure>
<figure class="figure">${pattern1Board('G', 'finger')}<figcaption>Same shape with fingering: 1 = index, 2 = middle, 3 = ring, 4 = pinky</figcaption></figure>
<p>From the root upwards, the steps are still 2 – 2 – 1 – 2 – 2 – 2 – 1:</p>
<ul>
  <li><strong>Low E:</strong> 1 (middle) → 2 (pinky)</li>
  <li><strong>A:</strong> 3 (index) → 4 (middle) → 5 (pinky)</li>
  <li><strong>D:</strong> 6 (index) → 7 (ring) → 8 = root (pinky)</li>
  <li>The G, B and high E strings carry on up the scale from the octave root on the D string: 2 3 4 on G, 5 6 on B, 7 1 2 on high E.</li>
  <li>The note one fret <strong>below</strong> the low root is the 7.</li>
</ul>

<h3>Move it to any key</h3>
<p>Put your middle finger on the low E string at the root of the key you want: fret 3 = G, fret 5 = A, fret 8 = C, fret 10 = D. The shape stays the same in every key. To find the root fret, learn the notes on the low E string.</p>

<div class="tip"><strong>When soloing:</strong> say the degrees (1, 2, 3…) as you play, not the finger numbers. Land on a note of the chord that is playing. Over the I chord, that is 1, 3 or 5; the 4 and 7 sound tense and want to move.</div>
${allFiveEn()}`;
}

function readDe() {
  return `
<p>Die Durtonleiter ist die „Do-Re-Mi“-Tonleiter. Akkorde, Tonarten und die römischen Ziffern bauen alle auf ihr auf.</p>

<h2>Das Muster</h2>
<p>Jede Durtonleiter folgt demselben Muster aus Ganz- und Halbtönen, egal auf welchem Ton sie beginnt:</p>
<div class="formula">1 – 1 – ½ – 1 – 1 – 1 – ½</div>
<p><strong>1</strong> = Ganzton = 2 Bünde. <strong>½</strong> = Halbton = 1 Bund. In Bünden gezählt:</p>
<div class="formula">Schritte: 2 – 2 – 1 – 2 – 2 – 2 – 1</div>
<div class="formula">Ab Grundton: 0 – 2 – 4 – 5 – 7 – 9 – 11 – 12</div>

<h2>C-Dur</h2>
<figure class="figure">${scaleStrip('C')}<figcaption>C-Dur besteht nur aus Stammtönen, ohne Vorzeichen</figcaption></figure>
<p>In der Intervallreihe ist die Durtonleiter <strong>1 – 2 – 3 – 4 – 5 – 6 – maj7 – 8</strong>. ♭2, ♭3, ♯4, ♭6 und ♭7 lässt sie aus.</p>

<h2>Gleiches Muster, anderer Grundton</h2>
<figure class="figure">${scaleStrip('G')}<figcaption>G-Dur braucht ein Kreuz, F♯, damit das Muster stimmt</figcaption></figure>
<p>Ab G muss der 7. Ton F♯ sein, nicht F, damit der letzte Schritt ein Halbton ist. Aus demselben Grund hat jede Tonart ihre eigenen Vorzeichen.</p>
<div class="table-wrap"><table><tr><th>Tonart</th><th>Töne</th></tr>
${['C', 'G', 'D', 'A', 'E', 'F'].map(k => `<tr><td><strong>${k}</strong></td><td>${majorScale(k).join(' ')}</td></tr>`).join('')}
</table></div>

<h2>Auf einer Saite</h2>
<p>Spiele ab einem beliebigen Grundton die Bünde 0 – 2 – 4 – 5 – 7 – 9 – 11 – 12 darüber. G-Dur auf der tiefen E-Saite:</p>
<figure class="figure">${oneString('G')}</figure>
<div class="tip"><strong>Übung:</strong> Wähle einen zufälligen Grundton auf der tiefen E-Saite und spiele das Muster die Saite hinauf. Sag dabei „ganz, ganz, halb …“ oder die Tonnamen. So übst du das Muster und das Griffbrett zugleich.</div>

<h2>Pattern 1: die Tonleiter in einer Lage</h2>
<p>Statt an einer Saite entlangzuwandern, bleibst du in einer Lage, ein Finger pro Bund, und wechselst die Saiten. Spiele den Grundton auf der tiefen E-Saite mit dem <strong>Mittelfinger</strong>.</p>
<figure class="figure">${pattern1Board('G')}<figcaption>Pattern 1 in G (Grundton im 3. Bund). Zahlen = Tonleiterstufe, rot = Grundton</figcaption></figure>
<figure class="figure">${pattern1Board('G', 'finger')}<figcaption>Dieselbe Form mit Fingersatz: 1 = Zeigefinger, 2 = Mittelfinger, 3 = Ringfinger, 4 = kleiner Finger</figcaption></figure>
<p>Vom Grundton aufwärts sind die Schritte in Bünden weiterhin 2 – 2 – 1 – 2 – 2 – 2 – 1:</p>
<ul>
  <li><strong>Tiefe E-Saite:</strong> 1 (Mittelfinger) → 2 (kleiner Finger)</li>
  <li><strong>A-Saite:</strong> 3 (Zeigefinger) → 4 (Mittelfinger) → 5 (kleiner Finger)</li>
  <li><strong>D-Saite:</strong> 6 (Zeigefinger) → 7 (Ringfinger) → 8 = Grundton (kleiner Finger)</li>
  <li>Auf der G-, B- und hohen E-Saite geht die Tonleiter ab dem Oktav-Grundton auf der D-Saite weiter: 2 3 4 auf der G-Saite, 5 6 auf der B-Saite, 7 1 2 auf der hohen E-Saite.</li>
  <li>Der Ton einen Bund <strong>unter</strong> dem tiefen Grundton ist die 7.</li>
</ul>

<h3>In jede Tonart verschieben</h3>
<p>Setz den Mittelfinger auf der tiefen E-Saite auf den Grundton der gewünschten Tonart: 3. Bund = G, 5. Bund = A, 8. Bund = C, 10. Bund = D. Die Form bleibt in jeder Tonart gleich. Um den Bund des Grundtons zu finden, lerne die Töne auf der tiefen E-Saite.</p>

<div class="tip"><strong>Beim Solieren:</strong> Sag beim Spielen die Stufen (1, 2, 3 …), nicht die Fingernummern. Lande auf einem Ton des Akkords, der gerade klingt. Über dem I-Akkord ist das die 1, 3 oder 5; die 4 und die 7 klingen gespannt und wollen weiter.</div>
${allFiveDe()}`;
}

function read() {
  return isDe() ? readDe() : readEn();
}

function explore(el) {
  let key = 'G';
  let label = 'degree';
  let n = 1;
  let neck = false;
  const render = () => {
    const scale = majorScale(key);
    const p = majorPattern(key, n);
    const lbl = n === 1 || label !== 'finger' ? label : 'degree';
    const labels = [['degree', t('Degrees', 'Stufen')], ['note', t('Notes', 'Töne')]].concat(n === 1 ? [['finger', t('Fingers', 'Finger')]] : []);
    const heading = n === 1
      ? t(`Pattern 1: root at fret ${pattern1(key).rootFret}`, `Pattern 1: Grundton im ${pattern1(key).rootFret}. Bund`)
      : t(`Pattern ${n}: frets ${p.from}–${p.to} (${PATTERN_SHAPES[n]} shape)`, `Pattern ${n}: Bund ${p.from}–${p.to} (${PATTERN_SHAPES[n]}-Form)`);
    el.innerHTML = `
<p class="muted small">${t('Pick a key to see its notes, its step pattern and the five patterns on the neck.', 'Wähle eine Tonart, um ihre Töne, ihr Schrittmuster und die fünf Patterns auf dem Griffbrett zu sehen.')}</p>
<div class="control"><div class="control-label">${t('Key', 'Tonart')}</div><div class="chips">${KEYS.map(k => `<button class="chip ${k === key ? 'active' : ''}" data-k="${k}">${k}</button>`).join('')}</div></div>
<div class="out"><div class="big">${scale.join(' ')}</div><div class="muted small">${scale.filter(x => x.length > 1).length ? `${t('Sharps/flats', 'Vorzeichen')}: ${scale.filter(x => x.length > 1).join(' ')}` : t('No sharps or flats', 'Keine Vorzeichen')}</div></div>
<div class="figure">${scaleStrip(key)}</div>
<div class="control"><div class="control-label">Pattern</div><div class="chips">${[1, 2, 3, 4, 5].map(i => `<button class="chip ${i === n ? 'active' : ''}" data-n="${i}">${i}</button>`).join('')}</div></div>
<h3>${heading}</h3>
<div class="seg small" id="lbl">${labels.map(([v, txt]) => `<button data-l="${v}" class="${v === lbl ? 'active' : ''}">${txt}</button>`).join('')}</div>
<div class="seg small" id="view">${[[false, t('Pattern', 'Pattern')], [true, t('Whole neck', 'Ganzes Griffbrett')]].map(([v, txt]) => `<button data-v="${v ? 1 : 0}" class="${v === neck ? 'active' : ''}">${txt}</button>`).join('')}</div>
<div class="figure">${neck ? neckBoard(key, n, lbl) : n === 1 ? pattern1Board(key, lbl) : patternBoard(key, n, lbl)}</div>
${neck ? `<p class="muted small">${t(`Solid: Pattern ${n}. Dashed: the other notes of ${key} major.`, `Gefüllt: Pattern ${n}. Gestrichelt: die übrigen Töne von ${key}-Dur.`)}</p>` : ''}
${n === 1 ? '' : `<p class="muted small">${t(`Roots on the ${rootStringsEn(n)} strings.`, `Grundtöne auf der ${rootStringsDe(n)}.`)}${[2, 4, 5].includes(n) && p.from > 0 ? ' ' + t('Five frets wide: stretch the index or little finger for the outer fret.', 'Fünf Bünde breit: Für den äußeren Bund streckst du den Zeigefinger oder den kleinen Finger.') : ''}</p>`}
<div class="row"><button class="btn secondary" id="up">▶ ${t('Play scale', 'Tonleiter spielen')}</button><button class="btn secondary" id="p1">▶ ${t(`Play Pattern ${n}`, `Pattern ${n} spielen`)}</button></div>`;
    el.querySelectorAll('[data-k]').forEach(b => (b.onclick = () => { key = b.dataset.k; render(); }));
    el.querySelectorAll('[data-n]').forEach(b => (b.onclick = () => { n = +b.dataset.n; render(); }));
    el.querySelectorAll('[data-l]').forEach(b => (b.onclick = () => { label = b.dataset.l; render(); }));
    el.querySelectorAll('[data-v]').forEach(b => (b.onclick = () => { neck = b.dataset.v === '1'; render(); }));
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
    prompt: t(`What is note <strong>${d}</strong> of the <strong>${key} major</strong> scale?`, `Was ist der <strong>${d}.</strong> Ton der <strong>${key}-Dur</strong>-Tonleiter?`),
    options: [...opts],
    answer,
    explain: t(`${key} major: ${scale.join(' ')}.`, `${key}-Dur: ${scale.join(' ')}.`),
  };
}

function qPattern() {
  const pos = randInt(0, 6);
  const steps = ['W', 'W', 'H', 'W', 'W', 'W', 'H'];
  const shown = steps.map((s, i) => (i === pos ? '?' : s === 'W' ? t('W', '1') : t('H', '½'))).join(' – ');
  const W = t('W (2 frets)', '1 = Ganzton (2 Bünde)');
  const H = t('H (1 fret)', '½ = Halbton (1 Bund)');
  return {
    kind: 'choice',
    prompt: `${t('Complete the major scale pattern:', 'Ergänze das Muster der Durtonleiter:')}<div class="formula" style="margin-top:8px">${shown}</div>`,
    options: [W, H],
    keepOrder: true,
    answer: steps[pos] === 'W' ? W : H,
    explain: t('W – W – H – W – W – W – H. The half steps are between 3 and 4 and between 7 and 8.', '1 – 1 – ½ – 1 – 1 – 1 – ½. Die Halbtöne liegen zwischen 3 und 4 und zwischen 7 und 8.'),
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
    prompt: t(`Which note belongs to <strong>${key} major</strong>?`, `Welcher Ton gehört zu <strong>${key}-Dur</strong>?`),
    options: [answer, ...shuffle(outside).slice(0, 3)],
    answer,
    explain: t(`${key} major: ${scale.join(' ')}.`, `${key}-Dur: ${scale.join(' ')}.`),
  };
}

function qSharps() {
  const pairs = [['G', t('1 sharp (F♯)', '1 Kreuz (F♯)')], ['D', t('2 sharps (F♯ C♯)', '2 Kreuze (F♯ C♯)')], ['A', t('3 sharps (F♯ C♯ G♯)', '3 Kreuze (F♯ C♯ G♯)')], ['E', t('4 sharps (F♯ C♯ G♯ D♯)', '4 Kreuze (F♯ C♯ G♯ D♯)')], ['F', t('1 flat (B♭)', '1 b (B♭)')], ['C', t('None', 'Keine Vorzeichen')]];
  const [key, ans] = rand(pairs);
  return {
    kind: 'choice',
    prompt: t(`How many sharps or flats does <strong>${key} major</strong> have?`, `Wie viele Vorzeichen hat <strong>${key}-Dur</strong>?`),
    options: shuffle(pairs.map(p => p[1])).filter(o => o !== ans).slice(0, 3).concat([ans]),
    answer: ans,
    cols: 1,
    explain: t(`${key} major: ${majorScale(key).join(' ')}.`, `${key}-Dur: ${majorScale(key).join(' ')}.`),
  };
}

function qPatternFret() {
  const key = rand(['G', 'A', 'C', 'D', 'F', 'B♭']);
  const r = pattern1(key).rootFret;
  const fretName = n => t(`Fret ${n}`, `${n}. Bund`);
  const answer = fretName(r);
  const opts = new Set([answer]);
  while (opts.size < 4) opts.add(fretName(randInt(1, 12)));
  return {
    kind: 'choice',
    prompt: t(`Pattern 1 in <strong>${key} major</strong>: at which fret on the low E string is the root?`, `Pattern 1 in <strong>${key}-Dur</strong>: In welchem Bund der tiefen E-Saite liegt der Grundton?`),
    options: [...opts],
    answer,
    explain: t(`${key} is at fret ${r} on the low E. Put your middle finger there.`, `${key} liegt im ${r}. Bund der tiefen E-Saite. Setz dort den Mittelfinger auf.`),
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
    prompt: t(`Pattern 1 in <strong>${key}</strong>. The roots are shown. Tap a <strong>${deg}</strong> (any octave in this shape).`, `Pattern 1 in <strong>${key}</strong>. Die Grundtöne sind eingezeichnet. Tippe auf eine <strong>${deg}</strong> (egal in welcher Oktave dieser Form).`),
    board: { from: r - 2, to: r + 3, dots: p.dots.filter(d => d.degree === 1).map(d => ({ ...d, label: '1', tone: 'root' })) },
    check: (s, f) => targets.some(t => t.string === s && t.fret === f),
    solution: targets.map(t => ({ ...t, label: deg })),
    explain: t(`In Pattern 1 the ${deg}s are on the ${targets.map(x => ['low E', 'A', 'D', 'G', 'B', 'high E'][x.string]).join(' and ')} string${targets.length > 1 ? 's' : ''}.`, `In Pattern 1 findest du die ${deg} auf der ${targets.map(x => ['tiefen E', 'A', 'D', 'G', 'B', 'hohen E'][x.string] + '-Saite').join(' und der ')}.`),
  };
}

// ---- Questions on Patterns 1-5
const PATTERN_KEYS = ['G', 'A', 'C', 'D', 'E', 'F'];
const STRING_NAME_EN = ['low E', 'A', 'D', 'G', 'B', 'high E'];
const onString = s => t(`the ${STRING_NAME_EN[s]} string`, `der ${STRING_DE[s]}-Saite`);
const fretWord = f => t(`fret ${f}`, f === 0 ? 'auf Bund 0' : `im ${f}. Bund`);
const listJoin = (items, and) => items.join(', ').replace(/, ([^,]*)$/, ` ${and} $1`);

function qWhichPattern() {
  const key = rand(PATTERN_KEYS);
  const n = randInt(1, 5);
  const opts = [1, 2, 3, 4, 5].map(i => `Pattern ${i}`);
  return {
    kind: 'choice',
    prompt: t(`Which pattern of <strong>${key} major</strong> is this? Numbers = degrees, red = root.`, `Welches Pattern von <strong>${key}-Dur</strong> ist das? Zahlen = Stufen, rot = Grundton.`),
    visual: patternBoard(key, n),
    options: opts,
    keepOrder: true,
    answer: opts[n - 1],
    explain: t(`Pattern ${n}: roots on the ${rootStringsEn(n)} strings, around the ${PATTERN_SHAPES[n]} chord shape.`, `Pattern ${n}: Grundtöne auf der ${rootStringsDe(n)}, um die ${PATTERN_SHAPES[n]}-Form herum.`),
  };
}

function qPatternNTap() {
  const key = rand(['G', 'A', 'C', 'D']);
  const n = randInt(2, 5);
  const p = majorPattern(key, n);
  const deg = randInt(2, 7);
  const targets = p.dots.filter(d => d.degree === deg);
  return {
    kind: 'fret',
    prompt: t(`Pattern ${n} in <strong>${key}</strong>. The roots are shown. Tap a <strong>${deg}</strong> in this pattern.`, `Pattern ${n} in <strong>${key}</strong>. Die Grundtöne sind eingezeichnet. Tippe auf eine <strong>${deg}</strong> in diesem Pattern.`),
    board: { from: Math.max(0, p.from - 1), to: p.to + 1, dots: p.dots.filter(d => d.degree === 1).map(d => ({ ...d, label: '1', tone: 'root' })) },
    check: (s, f) => targets.some(x => x.string === s && x.fret === f),
    solution: targets.map(x => ({ ...x, label: deg })),
    explain: t(`In Pattern ${n} the ${deg}s are on ${listJoin(targets.map(x => `${onString(x.string)} (${fretWord(x.fret)})`), 'and')}.`, `In Pattern ${n} liegt die ${deg} auf ${listJoin(targets.map(x => `${onString(x.string)} (${fretWord(x.fret)})`), 'und')}.`),
  };
}

function qCompletePattern() {
  const key = rand(PATTERN_KEYS);
  const n = randInt(1, 5);
  const p = majorPattern(key, n);
  // Pattern 1: never hide the extra note on the low E below the root (not on the lesson sheet)
  const r = pattern1(key).rootFret;
  const pool = p.dots.filter(d => d.degree !== 1 && !(n === 1 && d.string === 0 && d.fret === r - 1));
  const gone = rand(pool);
  return {
    kind: 'fret',
    prompt: t(`Pattern ${n} in <strong>${key}</strong> is missing one note. Tap where it goes.`, `In Pattern ${n} in <strong>${key}</strong> fehlt ein Ton. Tippe auf die Stelle, an die er gehört.`),
    board: { from: Math.max(0, p.from - 1), to: p.to + 1, dots: p.dots.filter(d => d !== gone).map(d => ({ ...d, label: d.degree, tone: d.degree === 1 ? 'root' : 'normal' })) },
    check: (s, f) => s === gone.string && f === gone.fret,
    solution: [{ ...gone, label: gone.degree }],
    explain: t(`The missing note is the ${gone.degree} (${majorScale(key)[gone.degree - 1]}) on ${onString(gone.string)}, ${fretWord(gone.fret)}.`, `Es fehlt die ${gone.degree} (${majorScale(key)[gone.degree - 1]}) auf ${onString(gone.string)} ${fretWord(gone.fret)}.`),
  };
}

function qPatternStart() {
  const key = rand(['C', 'G', 'D', 'A', 'E', 'F', 'B♭']);
  const n = randInt(2, 5);
  const r = pattern1(key).rootFret;
  const from = majorPattern(key, n).from;
  const up = r + PATTERN_START[n];
  const fretName = f => (f === 0 ? t('Fret 0 (open)', 'Bund 0 (leer)') : t(`Fret ${f}`, `${f}. Bund`));
  const answer = fretName(from);
  const opts = new Set([answer]);
  while (opts.size < 4) {
    const f = randInt(0, 15);
    if (Math.abs(f - from) !== 12) opts.add(fretName(f));
  }
  const octave = up !== from ? t(`, or 12 frets lower at ${fretWord(from)}`, ` oder 12 Bünde tiefer ${fretWord(from)}`) : '';
  return {
    kind: 'choice',
    prompt: t(`<strong>${key} major</strong>: at which fret does Pattern ${n} start (its lowest fret, as low on the neck as it fits)?`, `<strong>${key}-Dur</strong>: In welchem Bund beginnt Pattern ${n} (sein tiefster Bund, so tief am Griffbrett, wie es passt)?`),
    options: [...opts],
    answer,
    explain: t(`${key} is at fret ${r} on the low E (Pattern 1). Pattern ${n} starts ${PATTERN_START[n]} ${PATTERN_START[n] === 1 ? 'fret' : 'frets'} above that root: fret ${up}${octave}.`, `${key} liegt im ${r}. Bund der tiefen E-Saite (Pattern 1). Pattern ${n} beginnt ${PATTERN_START[n]} ${PATTERN_START[n] === 1 ? 'Bund' : 'Bünde'} über diesem Grundton: im ${up}. Bund${octave}.`),
  };
}

export default {
  id: 'scale',
  get title() { return t('Major scale', 'Durtonleiter'); },
  get blurb() { return t('W-W-H-W-W-W-H, any key, Patterns 1–5', '1-1-½-1-1-1-½, jede Tonart, Pattern 1–5'); },
  read,
  explore,
  questions: [qDegree, qDegree, qPattern, qInScale, qSharps, qPatternFret, qPatternTap, qPatternTap, qWhichPattern, qPatternNTap, qCompletePattern, qPatternStart],
};
