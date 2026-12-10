import { chordChart, fretboard } from '../svg.js';
import { CHORD_TYPES, CHORD_ORDER, BASIC_CHORDS, KEYS, chordNotes, majorScale, keyChords, pc, spell, fretOf, fretMidi, fretPc, plainName, isNatural, rand, randInt, shuffle } from '../theory.js';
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
  // More chords and inversions (verified note by note in the test script)
  A: { frets: [-1, 0, 2, 2, 2, 0], fingers: [0, 0, 1, 2, 3, 0] },
  'C+': { frets: [-1, 3, 2, 1, 1, 0], fingers: [0, 3, 2, 1, 1, 0] },
  E5: { frets: [0, 2, 2, -1, -1, -1], fingers: [0, 1, 2, 0, 0, 0] },
  G5: { frets: [3, 5, 5, -1, -1, -1], fingers: [1, 3, 4, 0, 0, 0], base: 3 },
  C5: { frets: [-1, 3, 5, 5, -1, -1], fingers: [0, 1, 3, 4, 0, 0], base: 3 },
  Dsus2: { frets: [-1, -1, 0, 2, 3, 0], fingers: [0, 0, 0, 1, 3, 0] },
  Dsus4: { frets: [-1, -1, 0, 2, 3, 3], fingers: [0, 0, 0, 1, 3, 4] },
  Asus2: { frets: [-1, 0, 2, 2, 0, 0], fingers: [0, 0, 1, 2, 0, 0] },
  Asus4: { frets: [-1, 0, 2, 2, 3, 0], fingers: [0, 0, 1, 2, 3, 0] },
  Cadd9: { frets: [-1, 3, 2, 0, 3, 0], fingers: [0, 2, 1, 0, 3, 0] },
  C9: { frets: [-1, 3, 2, 3, 3, 3], fingers: [0, 2, 1, 3, 3, 3], barre: { fret: 3, from: 3, to: 5, finger: 3 } },
  'C/E': { frets: [0, 3, 2, 0, 1, 0], fingers: [0, 3, 2, 0, 1, 0] },
  'G/B': { frets: [-1, 2, 0, 0, 0, 3], fingers: [0, 1, 0, 0, 0, 3] },
  'D/F♯': { frets: [2, 0, 0, 2, 3, 2], fingers: ['T', 0, 0, 1, 3, 2] },
};
const OPEN_MIDI = [40, 45, 50, 55, 59, 64];
const NOTE = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'B♭', 'B'];

export function chart(name, highlight = []) {
  const s = SHAPES[name];
  const notes = s.frets.map((f, i) => (f < 0 ? '' : NOTE[(OPEN_MIDI[i] + f) % 12]));
  return chordChart({ name, frets: s.frets, fingers: s.fingers, highlight, notes, base: s.base, barre: s.barre });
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

<div class="tip"><strong>Try it:</strong> play C → Cmaj7 → C7 in a row and listen to how the 7th changes the mood. Then loop Cmaj7 → Fmaj7.</div>${moreEn()}`;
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

<div class="tip"><strong>Probier es aus:</strong> Spiel C → Cmaj7 → C7 hintereinander und hör, wie die Septime die Stimmung verändert. Spiel danach Cmaj7 → Fmaj7 immer wieder im Wechsel.</div>${moreDe()}`;
}

// ---- More chords and inversions

const INV_EN = ['Root position', '1st inversion', '2nd inversion'];
const INV_DE = ['Grundstellung', '1. Umkehrung', '2. Umkehrung'];
const invName = i => t(INV_EN[i], INV_DE[i]);
const DEG_EN = ['root', '3rd', '5th'];
const DEG_DE = ['Grundton', 'Terz', 'Quinte'];
const DEG_DE_ART = ['der Grundton', 'die Terz', 'die Quinte'];

/**
 * Close-position triad on the top three strings (G, B, high E) in the lowest position.
 * inv 0 = root position, 1 = 3rd in the bass, 2 = 5th in the bass.
 * Returns { notes (low → high), frets [G, B, e], midis }.
 */
export function topVoicing(root, type, inv) {
  const tri = chordNotes(root, type);
  const notes = [0, 1, 2].map(i => tri[(inv + i) % 3]);
  let best = null;
  for (let k = 0; k < 8; k++) {
    const frets = notes.map((n, i) => fretOf(i + 3, pc(n)) + 12 * ((k >> i) & 1));
    const midis = frets.map((f, i) => fretMidi(i + 3, f));
    const span = Math.max(...frets) - Math.min(...frets);
    if (!(midis[0] < midis[1] && midis[1] < midis[2] && midis[2] - midis[0] < 12) || span > 3) continue;
    if (!best || Math.max(...frets) < Math.max(...best.frets)) best = { notes, frets, midis };
  }
  return best;
}

function voicingDots(root, v) {
  return v.notes.map((n, i) => ({ string: i + 3, fret: v.frets[i], label: n, tone: n === root ? 'root' : i === 0 ? 'amber' : 'normal' }));
}

// All three inversions of one triad on the top three strings, frets 0-12
function invBoard(root, type) {
  const dots = [0, 1, 2].flatMap(inv => voicingDots(root, topVoicing(root, type, inv)));
  return fretboard({ from: 0, to: 12, dots, aria: t(`Inversions of ${root}${CHORD_TYPES[type].suffix}`, `Umkehrungen von ${root}${CHORD_TYPES[type].suffix}`) });
}

function moreEn() {
  return `

<h2>The four triads</h2>
<p>Two stacked 3rds, each major (4 frets) or minor (3 frets), give four triad types:</p>
<div class="table-wrap"><table>
<tr><th>Type</th><th>3rds</th><th>Formula</th><th>Example</th></tr>
<tr><td><span class="tag maj">Major</span></td><td>4 + 3</td><td>1 – 3 – 5</td><td>C E G</td></tr>
<tr><td><span class="tag min">Minor</span></td><td>3 + 4</td><td>1 – ♭3 – 5</td><td>C E♭ G</td></tr>
<tr><td><span class="tag dim">Diminished</span> (C°)</td><td>3 + 3</td><td>1 – ♭3 – ♭5</td><td>C E♭ G♭</td></tr>
<tr><td><span class="tag">Augmented</span> (C+)</td><td>4 + 4</td><td>1 – 3 – ♯5</td><td>C E G♯</td></tr>
</table></div>
<p>An <strong>augmented</strong> triad (C+, also written Caug) stacks two major 3rds, so its 5th is one fret higher than in the major triad: G → G♯. One more major 3rd (G♯ → C) leads back to the root. The chord splits the octave into three equal parts, so C+, E+ and A♭+ use the same three frets: C+ = C E G♯, E+ = E G♯ B♯, A♭+ = A♭ C E.</p>
<p>A <strong>diminished</strong> triad stacks two minor 3rds, so its 5th is one fret lower: G → G♭. Both chords sound unstable and usually lead on to the next chord.</p>
<div class="charts">${chart('C', [3])}${chart('C+', [3])}</div>
<p class="caption">C+: the open G string becomes G♯ at fret 1. The index finger now covers the G and B strings at fret 1.</p>

<h2>Power chords</h2>
<p>A <strong>power chord</strong> has only the root and the 5th, often with the root doubled an octave higher: <strong>1 – 5 (– 8)</strong>. It is written with a 5: E5 = E B (E). It has no 3rd, so it is <strong>neither major nor minor</strong> and fits over major and minor parts. It is the standard rhythm chord in rock and stays clear with distortion.</p>
<ul>
<li>Root on the <strong>low E</strong> or the <strong>A string</strong>.</li>
<li>5th: <strong>one string up, two frets up</strong>.</li>
<li>Octave (optional): the next string up, same fret as the 5th.</li>
<li>Mute the other strings. The shape moves along the neck unchanged.</li>
</ul>
<div class="charts">${chart('E5', [1])}${chart('G5', [1])}${chart('C5', [2])}</div>
<p class="caption">Highlighted: the 5th. G5 has its root on the low E string, C5 on the A string.</p>

<h2>Sus chords</h2>
<p>A <strong>sus</strong> (suspended) chord replaces the 3rd with the 2 or the 4:</p>
<div class="table-wrap"><table>
<tr><th>Chord</th><th>Formula</th><th>Example</th></tr>
<tr><td><strong>sus2</strong></td><td>1 – 2 – 5</td><td>Dsus2 = D E A</td></tr>
<tr><td><strong>sus4</strong></td><td>1 – 4 – 5</td><td>Dsus4 = D G A</td></tr>
</table></div>
<p>Without a 3rd, a sus chord is <strong>neither major nor minor</strong>. It sounds open and unresolved and often moves on to the major or minor chord: the 4 falls to the 3, the 2 rises to the 3. “Dsus” on its own means Dsus4.</p>
<div class="charts">${chart('Dsus2', [5])}${chart('D', [5])}${chart('Dsus4', [5])}</div>
<p class="caption">Only the high E string changes: E (2) → F♯ (3) ← G (4).</p>
<div class="charts">${chart('Asus2', [4])}${chart('A', [4])}${chart('Asus4', [4])}</div>
<p class="caption">Only the B string changes: B (2) → C♯ (3) ← D (4).</p>
<div class="tip"><strong>Same notes:</strong> Dsus2 (D E A) and Asus4 (A D E) have the same three notes. The bass note decides the name.</div>
<div class="tip"><strong>Try it:</strong> loop D → Dsus4 → D → Dsus2 → D with a steady strum, then the same with A.</div>

<h2>add9 vs. 9</h2>
<p>The <strong>9</strong> is the 2 one octave higher: D in a C chord. Two chord names use it:</p>
<div class="table-wrap"><table>
<tr><th>Chord</th><th>Formula</th><th>Notes</th></tr>
<tr><td><strong>Cadd9</strong></td><td>1 – 3 – 5 – 9</td><td>C E G D</td></tr>
<tr><td><strong>C9</strong></td><td>1 – 3 – 5 – ♭7 – 9</td><td>C E G B♭ D</td></tr>
</table></div>
<p><strong>Naming rule:</strong> a 9, 11 or 13 in a chord name includes the ♭7. C9 is C7 plus the 9. <strong>Cmaj9</strong> has the maj7 instead (C E G B D), <strong>Cm9</strong> the ♭3 and the ♭7 (C E♭ G B♭ D). <strong>add9</strong> (and 6/9) add the 9 without a 7th.</p>
<div class="charts">${chart('C', [4])}${chart('Cadd9', [4])}${chart('C9', [3, 4])}</div>
<p class="caption">Cadd9: the B string moves from C (fret 1) to D (fret 3). C9: B♭ (♭7) on the G string and D (9) on the B string, under a ring-finger barre at fret 3.</p>
<p>Csus2 and Cadd9 both contain D. Csus2 (C D G) has no 3rd; Cadd9 (C E G D) keeps it.</p>
<p><strong>11</strong> and <strong>13</strong> chords stack further 3rds up to seven notes (C13: C E G B♭ D F A), so guitarists leave some out: in 11 chords usually the 3rd (it clashes with the 11) and the 5th, in 13 chords the 11th and the 5th.</p>

<h2>Two more 7th chords</h2>
<ul>
<li><strong>Diminished 7</strong> (B°7 = B D F A♭): 1 – ♭3 – ♭5 – 𝄫7, three minor 3rds. One more minor 3rd leads back to the root, so the same shape moved 3 frets up gives the same four notes.</li>
<li><strong>Minor-major 7</strong> (Am(maj7) = A C E G♯): 1 – ♭3 – 5 – maj7, a minor triad with a major 7th. It often sits between Am and Am7, where one voice moves A – G♯ – G.</li>
</ul>

<h2>Inversions</h2>
<p>The notes of a chord can be stacked in any order. Each arrangement on the strings is a <strong>voicing</strong>. The <strong>bass note</strong> (the lowest note) decides the <strong>inversion</strong>:</p>
<div class="table-wrap"><table>
<tr><th>Name</th><th>Bass note</th><th>C major, low → high</th></tr>
<tr><td><strong>Root position</strong></td><td>root</td><td>C E G</td></tr>
<tr><td><strong>1st inversion</strong></td><td>3rd</td><td>E G C</td></tr>
<tr><td><strong>2nd inversion</strong></td><td>5th</td><td>G C E</td></tr>
</table></div>
<p>Each inversion moves the lowest note up an octave. A 7th chord also has a 3rd inversion, with the 7th in the bass.</p>
<figure class="figure">${invBoard('C', 'maj')}<figcaption>C major on the G, B and high E strings: 2nd inversion (G C E) at frets 0–1, root position (C E G) at frets 3–5, 1st inversion (E G C) at frets 8–9. Red: the root. Yellow: the bass note when it is not the root.</figcaption></figure>

<h2>Slash chords</h2>
<p>A <strong>slash chord</strong> names the chord first and the bass note after the slash: <strong>C/E</strong> = C major with E in the bass. When the bass note belongs to the chord, the slash chord is an inversion: C/E is the 1st inversion of C, C/G the 2nd.</p>
<p>The bass note can also lie outside the chord: Am/G = Am with G in the bass. All four notes together form Am7.</p>
<div class="charts">${chart('C/E', [0])}${chart('G/B', [1])}${chart('D/F♯', [0])}</div>
<p class="caption">Highlighted: the bass note. C/E: C plus the open low E. G/B: G without the low E string. D/F♯: F♯ with the thumb over the neck (T).</p>
<h3>Smooth bass lines</h3>
<p>Slash chords let the bass move in steps while the chords change:</p>
<div class="formula">C – G/B – Am · bass C – B – A</div>
<div class="formula">G – D/F♯ – Em · bass G – F♯ – E</div>
<p>With plain C – G – Am the bass jumps from C down to G and back up to A. With G/B it falls one step at a time.</p>

<h2>Naming a chord from its notes</h2>
<ol>
<li><strong>Find the root:</strong> arrange the notes as a stack of 3rds, every other letter (C E G B D F A). The bottom note of the stack is the root.</li>
<li><strong>Check the 3rd:</strong> 4 frets above the root = major, 3 frets = minor. No 3rd: look for a 2 or a 4 (sus) or the 5th alone (power chord). Sus chords do not stack in 3rds.</li>
<li><strong>Check the 5th:</strong> 7 frets = perfect 5th, 6 frets = ♭5 (diminished), 8 frets = ♯5 (augmented).</li>
<li><strong>Add the rest:</strong> 6, ♭7, maj7, 9.</li>
<li><strong>Check the bass:</strong> if the lowest note is not the root, write it after a slash.</li>
</ol>
<div class="tip"><strong>Example:</strong> B D G with B in the bass. As a stack of 3rds: G B D. Root G, B is 4 frets above (major 3rd), D is 7 frets above (perfect 5th) → G major. B in the bass → <strong>G/B</strong>, the 1st inversion.</div>`;
}

function moreDe() {
  return `

<h2>Die vier Dreiklänge</h2>
<p>Zwei geschichtete Terzen, jede groß (4 Bünde) oder klein (3 Bünde), ergeben vier Dreiklangstypen:</p>
<div class="table-wrap"><table>
<tr><th>Typ</th><th>Terzen</th><th>Formel</th><th>Beispiel</th></tr>
<tr><td><span class="tag maj">Dur</span></td><td>4 + 3</td><td>1 – 3 – 5</td><td>C E G</td></tr>
<tr><td><span class="tag min">Moll</span></td><td>3 + 4</td><td>1 – ♭3 – 5</td><td>C E♭ G</td></tr>
<tr><td><span class="tag dim">Vermindert</span> (C°)</td><td>3 + 3</td><td>1 – ♭3 – ♭5</td><td>C E♭ G♭</td></tr>
<tr><td><span class="tag">Übermäßig</span> (C+)</td><td>4 + 4</td><td>1 – 3 – ♯5</td><td>C E G♯</td></tr>
</table></div>
<p>Ein <strong>übermäßiger Dreiklang</strong> (C+, auch Caug geschrieben) schichtet zwei große Terzen. Seine Quinte liegt deshalb einen Bund höher als im Durdreiklang: G → G♯. Noch eine große Terz (G♯ → C) führt zurück zum Grundton. Der Akkord teilt die Oktave in drei gleiche Teile, deshalb liegen C+, E+ und A♭+ auf denselben drei Bünden: C+ = C E G♯, E+ = E G♯ B♯, A♭+ = A♭ C E.</p>
<p>Ein <strong>verminderter Dreiklang</strong> schichtet zwei kleine Terzen. Seine Quinte liegt deshalb einen Bund tiefer: G → G♭. Beide Akkorde klingen instabil und führen meist zum nächsten Akkord weiter.</p>
<div class="charts">${chart('C', [3])}${chart('C+', [3])}</div>
<p class="caption">C+: Aus der leeren G-Saite wird G♯ im 1. Bund. Der Zeigefinger greift jetzt G- und B-Saite im 1. Bund.</p>

<h2>Powerchords</h2>
<p>Ein <strong>Powerchord</strong> besteht nur aus Grundton und Quinte, oft mit dem Grundton eine Oktave höher verdoppelt: <strong>1 – 5 (– 8)</strong>. Man schreibt ihn mit einer 5: E5 = E B (E). Er hat keine Terz, ist also <strong>weder Dur noch Moll</strong> und passt zu Dur- und Moll-Stellen. Im Rock ist er der Standard-Rhythmusakkord und klingt auch mit Verzerrung klar.</p>
<ul>
<li>Grundton auf der <strong>tiefen E-Saite</strong> oder der <strong>A-Saite</strong>.</li>
<li>Quinte: <strong>eine Saite höher, zwei Bünde höher</strong>.</li>
<li>Oktave (optional): die nächste Saite, im selben Bund wie die Quinte.</li>
<li>Dämpfe die übrigen Saiten ab. Der Griff wandert unverändert über das Griffbrett.</li>
</ul>
<div class="charts">${chart('E5', [1])}${chart('G5', [1])}${chart('C5', [2])}</div>
<p class="caption">Hervorgehoben: die Quinte. G5 hat den Grundton auf der tiefen E-Saite, C5 auf der A-Saite.</p>

<h2>Sus-Akkorde</h2>
<p>Ein <strong>Sus-Akkord</strong> (von „suspended“, vorgehalten) ersetzt die Terz durch die 2 oder die 4:</p>
<div class="table-wrap"><table>
<tr><th>Akkord</th><th>Formel</th><th>Beispiel</th></tr>
<tr><td><strong>sus2</strong></td><td>1 – 2 – 5</td><td>Dsus2 = D E A</td></tr>
<tr><td><strong>sus4</strong></td><td>1 – 4 – 5</td><td>Dsus4 = D G A</td></tr>
</table></div>
<p>Ohne Terz ist ein Sus-Akkord <strong>weder Dur noch Moll</strong>. Er klingt offen und unaufgelöst und führt oft zum Dur- oder Mollakkord weiter: Die 4 fällt zur 3, die 2 steigt zur 3. „Dsus“ allein bedeutet Dsus4.</p>
<div class="charts">${chart('Dsus2', [5])}${chart('D', [5])}${chart('Dsus4', [5])}</div>
<p class="caption">Nur die hohe E-Saite ändert sich: E (2) → F♯ (3) ← G (4).</p>
<div class="charts">${chart('Asus2', [4])}${chart('A', [4])}${chart('Asus4', [4])}</div>
<p class="caption">Nur die B-Saite ändert sich: B (2) → C♯ (3) ← D (4).</p>
<div class="tip"><strong>Gleiche Töne:</strong> Dsus2 (D E A) und Asus4 (A D E) haben dieselben drei Töne. Der Basston entscheidet über den Namen.</div>
<div class="tip"><strong>Probier es aus:</strong> Spiel D → Dsus4 → D → Dsus2 → D immer wieder mit gleichmäßigem Anschlag, danach dasselbe mit A.</div>

<h2>add9 vs. 9</h2>
<p>Die <strong>None</strong> (9) ist die 2 eine Oktave höher: D in einem C-Akkord. Zwei Akkordnamen verwenden sie:</p>
<div class="table-wrap"><table>
<tr><th>Akkord</th><th>Formel</th><th>Töne</th></tr>
<tr><td><strong>Cadd9</strong></td><td>1 – 3 – 5 – 9</td><td>C E G D</td></tr>
<tr><td><strong>C9</strong></td><td>1 – 3 – 5 – ♭7 – 9</td><td>C E G B♭ D</td></tr>
</table></div>
<p><strong>Namensregel:</strong> Eine 9, 11 oder 13 im Akkordnamen schließt die ♭7 ein. C9 ist C7 plus None. <strong>Cmaj9</strong> hat stattdessen die maj7 (C E G B D), <strong>Cm9</strong> die ♭3 und die ♭7 (C E♭ G B♭ D). <strong>add9</strong> (und 6/9) nehmen die None ohne Septime dazu.</p>
<div class="charts">${chart('C', [4])}${chart('Cadd9', [4])}${chart('C9', [3, 4])}</div>
<p class="caption">Cadd9: Die B-Saite wechselt von C (1. Bund) zu D (3. Bund). C9: B♭ (♭7) auf der G-Saite und D (9) auf der B-Saite, unter einem Barré mit dem Ringfinger im 3. Bund.</p>
<p>Csus2 und Cadd9 enthalten beide D. Csus2 (C D G) hat keine Terz, Cadd9 (C E G D) behält sie.</p>
<p>Akkorde mit <strong>11</strong> (Undezime) und <strong>13</strong> (Tredezime) schichten weitere Terzen bis zu sieben Tönen (C13: C E G B♭ D F A). Gitarristen lassen deshalb Töne weg: bei 11-Akkorden meist die Terz (sie reibt sich mit der 11) und die Quinte, bei 13-Akkorden die 11 und die Quinte.</p>

<h2>Zwei weitere Septakkorde</h2>
<ul>
<li><strong>Verminderter Septakkord</strong> (B°7 = B D F A♭): 1 – ♭3 – ♭5 – 𝄫7, drei kleine Terzen. Noch eine kleine Terz führt zurück zum Grundton, deshalb ergibt derselbe Griff 3 Bünde höher dieselben vier Töne.</li>
<li><strong>Moll mit großer Septime</strong> (Am(maj7) = A C E G♯): 1 – ♭3 – 5 – maj7, ein Molldreiklang mit großer Septime. Er steht oft zwischen Am und Am7, wobei eine Stimme A – G♯ – G geht.</li>
</ul>

<h2>Umkehrungen</h2>
<p>Die Töne eines Akkords lassen sich in beliebiger Reihenfolge schichten. Jede Anordnung auf den Saiten ist ein <strong>Voicing</strong>. Der <strong>Basston</strong> (der tiefste Ton) bestimmt die <strong>Umkehrung</strong>:</p>
<div class="table-wrap"><table>
<tr><th>Name</th><th>Basston</th><th>C-Dur, tief → hoch</th></tr>
<tr><td><strong>Grundstellung</strong></td><td>Grundton</td><td>C E G</td></tr>
<tr><td><strong>1. Umkehrung</strong></td><td>Terz</td><td>E G C</td></tr>
<tr><td><strong>2. Umkehrung</strong></td><td>Quinte</td><td>G C E</td></tr>
</table></div>
<p>In der klassischen Harmonielehre heißt die 1. Umkehrung <strong>Sextakkord</strong> und die 2. Umkehrung <strong>Quartsextakkord</strong>. Ein Sextakkord in diesem Sinn ist kein Akkord mit Sexte wie G6.</p>
<p>Jede Umkehrung legt den tiefsten Ton eine Oktave höher. Ein Septakkord hat zusätzlich eine 3. Umkehrung mit der Septime im Bass.</p>
<figure class="figure">${invBoard('C', 'maj')}<figcaption>C-Dur auf G-, B- und hoher E-Saite: 2. Umkehrung (G C E) in Bund 0–1, Grundstellung (C E G) in Bund 3–5, 1. Umkehrung (E G C) in Bund 8–9. Rot: der Grundton. Gelb: der Basston, wenn er nicht der Grundton ist.</figcaption></figure>

<h2>Slash-Akkorde</h2>
<p>Ein <strong>Slash-Akkord</strong> nennt zuerst den Akkord und nach dem Schrägstrich den Basston: <strong>C/E</strong> = C-Dur mit E im Bass. Gehört der Basston zum Akkord, ist der Slash-Akkord eine Umkehrung: C/E ist die 1. Umkehrung von C, C/G die 2.</p>
<p>Der Basston kann auch außerhalb des Akkords liegen: Am/G = Am mit G im Bass. Alle vier Töne zusammen bilden Am7.</p>
<div class="charts">${chart('C/E', [0])}${chart('G/B', [1])}${chart('D/F♯', [0])}</div>
<p class="caption">Hervorgehoben: der Basston. C/E: C plus die leere tiefe E-Saite. G/B: G ohne die tiefe E-Saite. D/F♯: F♯ mit dem Daumen über dem Hals (T).</p>
<h3>Fließende Basslinien</h3>
<p>Mit Slash-Akkorden bewegt sich der Bass in Schritten, während die Akkorde wechseln:</p>
<div class="formula">C – G/B – Am · Bass C – B – A</div>
<div class="formula">G – D/F♯ – Em · Bass G – F♯ – E</div>
<p>Mit einfachem C – G – Am springt der Bass von C hinunter zu G und wieder hinauf zu A. Mit G/B fällt er Schritt für Schritt.</p>

<h2>Einen Akkord aus seinen Tönen benennen</h2>
<ol>
<li><strong>Grundton finden:</strong> Ordne die Töne als Terzschichtung, jeden zweiten Buchstaben (C E G B D F A). Der unterste Ton der Schichtung ist der Grundton.</li>
<li><strong>Terz prüfen:</strong> 4 Bünde über dem Grundton = Dur, 3 Bünde = Moll. Keine Terz: Suche eine 2 oder 4 (Sus-Akkord) oder nur die Quinte (Powerchord). Sus-Akkorde lassen sich nicht in Terzen schichten.</li>
<li><strong>Quinte prüfen:</strong> 7 Bünde = reine Quinte, 6 Bünde = ♭5 (vermindert), 8 Bünde = ♯5 (übermäßig).</li>
<li><strong>Den Rest ergänzen:</strong> 6, ♭7, maj7, 9.</li>
<li><strong>Bass prüfen:</strong> Ist der tiefste Ton nicht der Grundton, schreib ihn nach einem Schrägstrich.</li>
</ol>
<div class="tip"><strong>Beispiel:</strong> B D G mit B im Bass. Als Terzschichtung: G B D. Grundton G, B liegt 4 Bünde darüber (große Terz), D 7 Bünde darüber (reine Quinte) → G-Dur. B im Bass → <strong>G/B</strong>, die 1. Umkehrung.</div>`;
}

function read() {
  return isDe() ? readDe() : readEn();
}

// Roots for the inversion view: minor chords use the usual sharp names (C♯m, G♯m, not D♭m, A♭m)
const MINOR_ROOTS = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'B♭', 'B'];

function explore(el) {
  let view = 'build';
  let root = 'C';
  let type = 'maj7';
  let invRoot = 'C';
  let invType = 'maj';

  const buildHtml = () => {
    const ct = CHORD_TYPES[type];
    const notes = chordNotes(root, type);
    const name = root + ct.suffix;
    return `
<p class="muted small">${t('Pick a root and a type to see and hear the notes of the chord.', 'Wähle Grundton und Typ, um die Töne des Akkords zu sehen und zu hören.')}</p>
<div class="control"><div class="control-label">${t('Root', 'Grundton')}</div><div class="chips">${KEYS.map(k => `<button class="chip ${k === root ? 'active' : ''}" data-k="${k}">${k}</button>`).join('')}</div></div>
<div class="control"><div class="control-label">${t('Type', 'Typ')}</div><div class="chips">${CHORD_ORDER.map(k => `<button class="chip ${k === type ? 'active' : ''}" data-ct="${k}">${t(CHORD_TYPES[k].label, CHORD_TYPES[k].labelDe)}</button>`).join('')}</div></div>
<div class="out"><div class="big">${name}</div>
<div class="grid-cards">${notes.map((n, i) => `<div class="mini ${i === 0 ? 'dim' : /[♭𝄫]/u.test(ct.degrees[i]) ? 'min' : 'maj'}"><div class="k">${ct.degrees[i]}</div><div class="v">${n}</div></div>`).join('')}</div>
<div class="muted small">${t('Formula', 'Formel')}: ${ct.degrees.join(' – ')} · ${t('frets from root', 'Bünde ab Grundton')}: ${ct.semis.join(' – ')}</div></div>
${SHAPES[name] ? `<div class="charts">${chart(name)}</div>` : ''}
<div class="row"><button class="btn secondary" id="play">▶ ${t(`Play ${name}`, `${name} spielen`)}</button></div>`;
  };

  const wireBuild = () => {
    const ct = CHORD_TYPES[type];
    const name = root + ct.suffix;
    el.querySelectorAll('[data-k]').forEach(b => (b.onclick = () => { root = b.dataset.k; render(); }));
    el.querySelectorAll('[data-ct]').forEach(b => (b.onclick = () => { type = b.dataset.ct; render(); }));
    el.querySelector('#play').onclick = () => {
      if (SHAPES[name]) return playChord(shapeMidis(name));
      const base = 48 + pc(root);
      playChord(ct.semis.map(s => base + s));
    };
  };

  const invRoots = () => (invType === 'm' ? MINOR_ROOTS : KEYS);
  const voicings = () => [0, 1, 2].map(i => topVoicing(invRoot, invType, i));

  const invHtml = () => {
    const name = invRoot + CHORD_TYPES[invType].suffix;
    return `
<p class="muted small">${t('Pick a major or minor chord to see its three inversions on the G, B and high E strings. Tap ▶ to hear each voicing.', 'Wähle einen Dur- oder Mollakkord, um seine drei Umkehrungen auf G-, B- und hoher E-Saite zu sehen. Tippe auf ▶, um jedes Voicing zu hören.')}</p>
<div class="control"><div class="control-label">${t('Root', 'Grundton')}</div><div class="chips">${invRoots().map(k => `<button class="chip ${k === invRoot ? 'active' : ''}" data-ir="${k}">${k}</button>`).join('')}</div></div>
<div class="seg small"><button class="${invType === 'maj' ? 'active' : ''}" data-it="maj">${t('Major', 'Dur')}</button><button class="${invType === 'm' ? 'active' : ''}" data-it="m">${t('Minor', 'Moll')}</button></div>
<div class="out"><div class="big">${name}</div><div class="muted small">${t('Notes', 'Töne')}: ${chordNotes(invRoot, invType).join(' ')}</div></div>
${voicings().map((v, i) => {
  const from = Math.max(0, Math.min(...v.frets) - 1);
  return `<div class="out"><div class="big" style="font-size:18px">${invName(i)}</div>
<div class="muted small">${t(`Bass: <strong>${v.notes[0]}</strong> (the ${DEG_EN[i]}) · low → high: ${v.notes.join(' – ')}`, `Bass: <strong>${v.notes[0]}</strong> (${DEG_DE_ART[i]}) · tief → hoch: ${v.notes.join(' – ')}`)}</div>
<div class="figure" style="max-width:320px;margin:8px auto">${fretboard({ from, to: from + 4, dots: voicingDots(invRoot, v), aria: `${name}: ${invName(i)}` })}</div>
<div class="row"><button class="btn secondary" data-p="${i}">▶ ${invName(i)}</button></div></div>`;
}).join('')}
<p class="caption">${t('Red: the root. Yellow: the bass note when it is not the root.', 'Rot: der Grundton. Gelb: der Basston, wenn er nicht der Grundton ist.')}</p>`;
  };

  const wireInv = () => {
    const vs = voicings();
    el.querySelectorAll('[data-ir]').forEach(b => (b.onclick = () => { invRoot = b.dataset.ir; render(); }));
    el.querySelectorAll('[data-it]').forEach(b => (b.onclick = () => {
      invType = b.dataset.it;
      invRoot = invRoots().find(k => pc(k) === pc(invRoot));
      render();
    }));
    el.querySelectorAll('[data-p]').forEach(b => (b.onclick = () => playChord(vs[+b.dataset.p].midis)));
  };

  const render = () => {
    el.innerHTML = `<div class="seg small"><button class="${view === 'build' ? 'active' : ''}" data-v="build">${t('Chord builder', 'Akkord-Baukasten')}</button><button class="${view === 'inv' ? 'active' : ''}" data-v="inv">${t('Inversions', 'Umkehrungen')}</button></div>${view === 'build' ? buildHtml() : invHtml()}`;
    el.querySelectorAll('[data-v]').forEach(b => (b.onclick = () => { view = b.dataset.v; render(); }));
    if (view === 'build') wireBuild();
    else wireInv();
  };
  render();
}

// ---- Questions
function qNotes() {
  const root = rand(['C', 'G', 'D', 'A', 'E', 'F']);
  const type = rand(['maj', 'm', 'maj7', '7', 'm7', '6']);
  const ct = CHORD_TYPES[type];
  const right = chordNotes(root, type).join(' ');
  const wrongTypes = shuffle(BASIC_CHORDS.filter(k => k !== type && CHORD_TYPES[k].semis.length === ct.semis.length && chordNotes(root, k).join(' ') !== right)).slice(0, 3);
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
  const type = rand(BASIC_CHORDS);
  const ct = CHORD_TYPES[type];
  const others = shuffle(BASIC_CHORDS.filter(k => k !== type)).slice(0, 3);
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

// ---- Questions: more chords and inversions
const sym = (root, k) => root + CHORD_TYPES[k].suffix;
const notesOf = (root, k) => chordNotes(root, k).join(' ');
const ninth = root => spell(root, 14, 1);
// Roots whose chords spell without double sharps or flats
const ROOTS_FOR = { dim7: ['B', 'C♯', 'E', 'F♯', 'G♯', 'A'], aug: ['C', 'G', 'D', 'F'] };
const rootFor = k => rand(ROOTS_FOR[k] || ['C', 'G', 'D', 'A', 'E', 'F']);
const uniq = a => a.filter((v, i) => a.indexOf(v) === i);

function whyEn(type) {
  return {
    sus2: 'The 2 replaces the 3rd.',
    sus4: 'The 4 replaces the 3rd.',
    add9: 'add9 = triad + 9, no 7th.',
    9: 'A 9 in the name includes the ♭7: dominant 7 + 9.',
    aug: 'Two major 3rds: the 5th is raised (♯5).',
    dim7: 'Three minor 3rds stacked on the root.',
    5: 'Root and 5th only, no 3rd.',
    mMaj7: 'A minor triad with a major 7th.',
  }[type];
}
function whyDe(type) {
  return {
    sus2: 'Die 2 ersetzt die Terz.',
    sus4: 'Die 4 ersetzt die Terz.',
    add9: 'add9 = Dreiklang + None, ohne Septime.',
    9: 'Eine 9 im Namen schließt die ♭7 ein: Dominantseptakkord + None.',
    aug: 'Zwei große Terzen: Die Quinte ist erhöht (♯5).',
    dim7: 'Drei kleine Terzen über dem Grundton.',
    5: 'Nur Grundton und Quinte, keine Terz.',
    mMaj7: 'Ein Molldreiklang mit großer Septime.',
  }[type];
}

const SPELL_WRONG = { sus2: ['sus4', 'maj', 'm'], sus4: ['sus2', 'maj', 'm'], add9: ['sus2', '6', 'maj7', '7'], aug: ['maj', 'm', 'dim', 'sus4'], dim7: ['m7b5', 'dim', 'm7', '7'] };

function qSpellMore() {
  const type = rand(['sus2', 'sus4', 'add9', '9', 'aug', 'dim7']);
  const root = rootFor(type);
  const ct = CHORD_TYPES[type];
  const right = notesOf(root, type);
  const wrong = type === '9'
    ? [notesOf(root, 'add9'), [...chordNotes(root, 'maj7'), ninth(root)].join(' '), [...chordNotes(root, 'm7'), ninth(root)].join(' '), notesOf(root, '7')]
    : SPELL_WRONG[type].map(k => notesOf(root, k));
  return {
    kind: 'choice',
    prompt: t(`Which notes make <strong>${sym(root, type)}</strong>?`, `Welche Töne bilden <strong>${sym(root, type)}</strong>?`),
    options: [right, ...shuffle(uniq(wrong).filter(o => o !== right)).slice(0, 3)],
    answer: right,
    cols: 1,
    explain: `${ct.degrees.join(' – ')} → ${right}. ${t(whyEn(type), whyDe(type))}`,
  };
}

const NAME_WRONG = { aug: ['maj', 'dim', 'm', 'sus4'], 5: ['maj', 'm', 'sus2', 'sus4'], sus2: ['sus4', 'add9', 'maj', 'm'], sus4: ['sus2', 'maj', 'm', 'add9'], add9: ['9', 'sus2', 'maj7', '6'], 9: ['add9', '7', 'maj7', 'm7'], dim7: ['m7b5', 'dim', 'm7', '6'], mMaj7: ['m7', 'maj7', 'm', 'm7b5'] };

function qNameType() {
  const type = rand(Object.keys(NAME_WRONG));
  const root = rootFor(type);
  const ct = CHORD_TYPES[type];
  const notes = chordNotes(root, type).join(' – ');
  const others = shuffle(NAME_WRONG[type]).slice(0, 3);
  return {
    kind: 'choice',
    prompt: t(`Which chord is <strong>${notes}</strong> (root first)?`, `Welcher Akkord ist <strong>${notes}</strong> (Grundton zuerst)?`),
    options: [sym(root, type), ...others.map(k => sym(root, k))],
    answer: sym(root, type),
    explain: `${notes} = ${ct.degrees.join(' – ')} → ${sym(root, type)} (${t(ct.label, ct.labelDe)}). ${t(whyEn(type), whyDe(type))}`,
  };
}

function qInversion() {
  const root = rand(['C', 'G', 'D', 'A', 'E', 'F']);
  const type = rand(['maj', 'm']);
  const name = sym(root, type);
  const tri = chordNotes(root, type);
  const inv = randInt(0, 2);
  const order = [0, 1, 2].map(i => tri[(inv + i) % 3]);
  const bass = tri[inv];
  const why = t(`The bass note ${bass} is the ${DEG_EN[inv]} of ${name}: ${INV_EN[inv].toLowerCase()}.`, `Der Basston ${bass} ist ${DEG_DE_ART[inv]} von ${name}: ${INV_DE[inv]}.`);
  if (Math.random() < 0.5) {
    return {
      kind: 'choice',
      prompt: t(`<strong>${name}</strong> played low to high as <strong>${order.join(' – ')}</strong>. Which inversion is it?`, `<strong>${name}</strong> von tief nach hoch als <strong>${order.join(' – ')}</strong>. Welche Umkehrung ist das?`),
      options: [0, 1, 2].map(invName),
      answer: invName(inv),
      keepOrder: true,
      cols: 1,
      explain: why,
    };
  }
  return {
    kind: 'choice',
    prompt: t(`<strong>${name}</strong> in <strong>${INV_EN[inv].toLowerCase()}</strong>: which note is in the bass?`, `<strong>${name}</strong> in der <strong>${INV_DE[inv]}</strong>: Welcher Ton liegt im Bass?`),
    options: tri,
    answer: bass,
    keepOrder: true,
    explain: t(`${INV_EN[inv]} = the ${DEG_EN[inv]} in the bass: ${order.join(' – ')}.`, `${INV_DE[inv]} = ${DEG_DE[inv]} im Bass: ${order.join(' – ')}.`),
  };
}

function qSlash() {
  const root = rand(['C', 'G', 'D', 'A', 'E', 'F']);
  const type = rand(['maj', 'm']);
  const name = sym(root, type);
  const tri = chordNotes(root, type);
  const inv = randInt(1, 2);
  const bass = tri[inv];
  const slash = `${name}/${bass}`;
  const why = t(`The note after the slash is the bass: ${bass}, the ${DEG_EN[inv]} of ${name} → ${INV_EN[inv].toLowerCase()}.`, `Der Ton nach dem Schrägstrich ist der Bass: ${bass}, ${DEG_DE_ART[inv]} von ${name} → ${INV_DE[inv]}.`);
  const v = randInt(0, 2);
  if (v === 0) {
    return {
      kind: 'choice',
      prompt: t(`Which note is in the bass in <strong>${slash}</strong>?`, `Welcher Ton liegt in <strong>${slash}</strong> im Bass?`),
      options: tri,
      answer: bass,
      explain: why,
    };
  }
  if (v === 1) {
    return {
      kind: 'choice',
      prompt: t(`<strong>${slash}</strong> is which inversion of ${name}?`, `Welche Umkehrung von ${name} ist <strong>${slash}</strong>?`),
      options: [0, 1, 2].map(invName),
      answer: invName(inv),
      keepOrder: true,
      cols: 1,
      explain: why,
    };
  }
  const other = tri[3 - inv];
  return {
    kind: 'choice',
    prompt: t(`Which slash chord is <strong>${name}</strong> in <strong>${INV_EN[inv].toLowerCase()}</strong>?`, `Welcher Slash-Akkord ist <strong>${name}</strong> in der <strong>${INV_DE[inv]}</strong>?`),
    options: [slash, `${name}/${other}`, `${bass}/${root}`, `${other}/${root}`],
    answer: slash,
    explain: t(`Chord first, bass note after the slash. ${INV_EN[inv]} = the ${DEG_EN[inv]} (${bass}) in the bass → ${slash}.`, `Erst der Akkord, nach dem Schrägstrich der Basston. ${INV_DE[inv]} = ${DEG_DE[inv]} (${bass}) im Bass → ${slash}.`),
  };
}

function qPower() {
  if (Math.random() < 0.5) {
    const root = rand(['E', 'A', 'D', 'G', 'C', 'F', 'B']);
    const fifth = spell(root, 7, 4);
    const right = `${root} ${fifth}`;
    return {
      kind: 'choice',
      prompt: t(`Which notes make the power chord <strong>${root}5</strong>?`, `Welche Töne bilden den Powerchord <strong>${root}5</strong>?`),
      options: [right, notesOf(root, 'maj'), notesOf(root, 'm'), `${root} ${spell(root, 5, 3)}`],
      answer: right,
      cols: 1,
      explain: t(`${root}5 = root + 5th: ${right}, often with ${root} doubled on top. No 3rd, so neither major nor minor.`, `${root}5 = Grundton + Quinte: ${right}, oft mit ${root} oben verdoppelt. Keine Terz, also weder Dur noch Moll.`),
    };
  }
  const s = randInt(0, 1);
  const frets = [];
  for (let f = 1; f <= 8; f++) if (isNatural(fretPc(s, f))) frets.push(f);
  const f = rand(frets);
  const root = plainName(fretPc(s, f));
  const fifthPc = (fretPc(s, f) + 7) % 12;
  const strEn = s === 0 ? 'low E string' : 'A string';
  const strDe = s === 0 ? 'tiefen E-Saite' : 'A-Saite';
  return {
    kind: 'fret',
    prompt: t(`This is the root of <strong>${root}5</strong> on the ${strEn}. Tap the <strong>5th</strong> on the next string up.`, `Das ist der Grundton von <strong>${root}5</strong> auf der ${strDe}. Tippe auf die <strong>Quinte</strong> auf der nächsthöheren Saite.`),
    board: { to: 12, dots: [{ string: s, fret: f, label: root, tone: 'root' }] },
    check: (ts, tf) => ts === s + 1 && fretPc(ts, tf) === fifthPc,
    solution: [{ string: s + 1, fret: f + 2, label: plainName(fifthPc) }],
    tapLabel: (ts, tf) => plainName(fretPc(ts, tf)),
    explain: t(`Power chord shape: the 5th is one string up, two frets up (fret ${f + 2}, ${plainName(fifthPc)}). The octave goes on the next string, same fret.`, `Powerchord-Griff: Die Quinte liegt eine Saite höher, zwei Bünde höher (Bund ${f + 2}, ${plainName(fifthPc)}). Die Oktave liegt auf der nächsten Saite im selben Bund.`),
  };
}

function qNine() {
  const root = rand(['C', 'G', 'D', 'A', 'E', 'F']);
  const b7 = spell(root, 10, 6);
  const maj7 = spell(root, 11, 6);
  const nine = ninth(root);
  const rule = t(`${root}9 = ${root}7 + 9 = ${notesOf(root, '9')}. A 9, 11 or 13 in the name includes the ♭7; ${root}add9 (${notesOf(root, 'add9')}) has no 7th, ${root}maj9 has the maj7 (${maj7}).`, `${root}9 = ${root}7 + None = ${notesOf(root, '9')}. Eine 9, 11 oder 13 im Namen schließt die ♭7 ein; ${root}add9 (${notesOf(root, 'add9')}) hat keine Septime, ${root}maj9 hat die maj7 (${maj7}).`);
  const v = randInt(0, 2);
  if (v === 0) {
    const opts = [
      t('A 9 in the chord name includes the ♭7', 'Eine 9 im Akkordnamen schließt die ♭7 ein'),
      t(`${b7} is the 9th of ${root}`, `${b7} ist die None von ${root}`),
      t('The 9 replaces the 3rd', 'Die 9 ersetzt die Terz'),
      t('The ♭7 replaces the 5th', 'Die ♭7 ersetzt die Quinte'),
    ];
    return {
      kind: 'choice',
      prompt: t(`Why does <strong>${root}9</strong> contain <strong>${b7}</strong>?`, `Warum enthält <strong>${root}9</strong> den Ton <strong>${b7}</strong>?`),
      options: opts,
      answer: opts[0],
      cols: 1,
      explain: rule,
    };
  }
  if (v === 1) {
    return {
      kind: 'choice',
      prompt: t(`Which note is in <strong>${root}9</strong> but not in <strong>${root}add9</strong>?`, `Welcher Ton ist in <strong>${root}9</strong>, aber nicht in <strong>${root}add9</strong>?`),
      options: [b7, maj7, nine, spell(root, 9, 5)],
      answer: b7,
      explain: rule,
    };
  }
  const chords = [
    [`${root}9`, notesOf(root, '9')],
    [`${root}maj9`, [...chordNotes(root, 'maj7'), nine].join(' ')],
    [`${root}add9`, notesOf(root, 'add9')],
    [`${root}m9`, [...chordNotes(root, 'm7'), nine].join(' ')],
  ];
  const [name, notes] = rand(chords);
  return {
    kind: 'choice',
    prompt: t(`Which chord is <strong>${notes}</strong>?`, `Welcher Akkord ist <strong>${notes}</strong>?`),
    options: chords.map(c => c[0]),
    answer: name,
    explain: chords.map(c => `${c[0]} = ${c[1]}`).join(' · ') + '. ' + t('A 9 in the name includes a 7th; add9 has none.', 'Eine 9 im Namen schließt eine Septime ein; add9 hat keine.'),
  };
}

export default {
  id: 'chords',
  get title() { return t('Chord building', 'Akkordaufbau'); },
  get blurb() { return t('Stacking 3rds, 7th and 6 chords, sus and add9 chords, inversions', 'Terzen schichten, Septakkorde und Akkorde mit Sexte, Sus- und Add9-Akkorde, Umkehrungen'); },
  read,
  explore,
  questions: [qNotes, qNotes, qFormula, qThirds, qAddNote, qStack, qStack, qSpellMore, qSpellMore, qNameType, qNameType, qInversion, qSlash, qPower, qNine],
};
