import { fretboard, strip } from '../svg.js';
import { INTERVALS, KEYS, LETTERS, intervalNote, pc, rand, randInt, shuffle, spell } from '../theory.js';
import { playChord, playInterval } from '../audio.js';
import { t, isDe } from '../i18n.js';

const EAR_SET = [3, 4, 5, 7, 9, 12, 10, 2];
// [English, German]; read through song() so the language can switch without reload
const SONGS = {
  2: ['“Silent Night” (first two notes)', '„Silent Night“ (die ersten zwei Töne)'],
  3: ['“Greensleeves” (first two notes)', '„Greensleeves“ (die ersten zwei Töne)'],
  4: ['“When the Saints Go Marching In”', '„When the Saints Go Marching In“'],
  5: ['“Here Comes the Bride”', '„Here Comes the Bride“'],
  7: ['the Star Wars main theme (the leap after the opening triplets)', 'das Hauptthema von Star Wars (der Sprung nach den Triolen am Anfang)'],
  9: ['“My Bonnie Lies Over the Ocean”', '„My Bonnie Lies Over the Ocean“'],
  10: ['the original Star Trek theme (first two notes)', 'das Thema der originalen Star-Trek-Serie (die ersten zwei Töne)'],
  12: ['“Somewhere Over the Rainbow” (first two notes)', '„Somewhere Over the Rainbow“ (die ersten zwei Töne)'],
};
const song = semis => (SONGS[semis] ? t(...SONGS[semis]) : '');

const ivName = iv => t(iv.name, iv.nameDe);
const ivFeel = iv => t(iv.feel, iv.feelDe);
// Name inside a sentence: "major 3rd" / "große Terz" (German nouns keep their capital)
const ivNameLow = iv => t(iv.name.toLowerCase(), iv.nameDe.replace(/^(Große|Kleine|Reine)/, m => m.toLowerCase()));
const fretsEn = n => (n === 1 ? '1 fret' : `${n} frets`);
const fretsDe = n => (n === 1 ? '1 Bund' : `${n} Bünde`);

// ---- Interval quality and number
// Code = quality letter + number: P perfect, M major, m minor, A augmented, d diminished (e.g. 'A2', 'd5').
const NUM_EN = ['', 'unison', '2nd', '3rd', '4th', '5th', '6th', '7th', 'octave'];
const NUM_DE = ['', 'Prime', 'Sekunde', 'Terz', 'Quarte', 'Quinte', 'Sexte', 'Septime', 'Oktave'];
const Q_EN = { P: 'perfect', M: 'major', m: 'minor', A: 'augmented', d: 'diminished' };
// All German interval nouns are feminine: nominative and genitive (after "der") adjective forms
const Q_DE = { P: 'reine', M: 'große', m: 'kleine', A: 'übermäßige', d: 'verminderte' };
const Q_DE_GEN = { P: 'reinen', M: 'großen', m: 'kleinen', A: 'übermäßigen', d: 'verminderten' };
const PERFECT_NUMS = [1, 4, 5, 8];
const BASE_SIZE = [0, 0, 2, 4, 5, 7, 9, 11, 12]; // perfect or major size per number
const FLIP = { P: 'P', M: 'm', m: 'M', A: 'd', d: 'A' };
// Degree labels for the inversion picker, as on the interval line
const DEG = { P1: '1', m2: '♭2', M2: '2', A2: '♯2', m3: '♭3', M3: '3', P4: '4', A4: '♯4', d5: '♭5', P5: '5', A5: '♯5', m6: '♭6', M6: '6', d7: '𝄫7', m7: '♭7', M7: 'maj7', P8: '8' };
const INV_PICK = Object.keys(DEG);
// Enharmonic pairs: [frets, common name, other name]
const ENH = [[1, 'm2', 'A1'], [3, 'm3', 'A2'], [6, 'A4', 'd5'], [8, 'm6', 'A5'], [9, 'M6', 'd7']];

function ivq(code) {
  const q = code[0];
  const num = +code.slice(1);
  const shift = { P: 0, M: 0, m: -1, A: 1, d: PERFECT_NUMS.includes(num) ? -1 : -2 }[q];
  return { code, q, num, semis: BASE_SIZE[num] + shift };
}
const invert = iv => ivq(FLIP[iv.q] + (9 - iv.num));
// Upper note of the interval above root, spelled with the right letter
const upperNote = (root, iv) => spell(root, iv.semis % 12, (iv.num - 1) % 7);
const pairOf = (root, iv) => `${root}–${upperNote(root, iv)}`;
// Keep a note pair on one line in narrow table cells
const nw = s => `<span style="white-space:nowrap">${s}</span>`;
const hasDouble = s => /[𝄪𝄫]/u.test(s);
const bare = iv => iv.q === 'P' && (iv.num === 1 || iv.num === 8);
const nmEn = iv => (bare(iv) ? NUM_EN[iv.num] : `${Q_EN[iv.q]} ${NUM_EN[iv.num]}`);
const nmDe = iv => (bare(iv) ? NUM_DE[iv.num] : `${Q_DE[iv.q]} ${NUM_DE[iv.num]}`);
const nmDeGen = iv => (bare(iv) ? `der ${NUM_DE[iv.num]}` : `der ${Q_DE_GEN[iv.q]} ${NUM_DE[iv.num]}`);
const cap = s => s[0].toUpperCase() + s.slice(1);
const nm = iv => t(nmEn(iv), nmDe(iv)); // inside a sentence
const Nm = iv => cap(nm(iv)); // as an option or heading
const an = s => (/^[aeio]/.test(s) ? 'an' : 'a');
const flipText = q => (q === 'P' ? t('perfect stays perfect', 'rein bleibt rein') : q === 'A' || q === 'd' ? t('augmented ↔ diminished', 'übermäßig ↔ vermindert') : t('major ↔ minor', 'groß ↔ klein'));

function intervalStrip(root) {
  return strip(
    INTERVALS.map(iv => ({ top: iv.short, bottom: intervalNote(root, iv), on: [0, 4, 7, 12].includes(iv.semis), tone: iv.semis % 12 === 0 ? 'root' : '' }))
  );
}

function read() {
  return isDe() ? readDe() : readEn();
}

function readEn() {
  return `
<p>An <strong>interval</strong> is the distance between two notes. Every scale and chord is a set of intervals counted from a root.</p>

<h2>The interval line</h2>
<p>Each step is one fret (a half step). Counted from C:</p>
<figure class="figure">${intervalStrip('C')}<figcaption>Top: interval. Bottom: the note from C. Highlighted: the major chord, 1 – 3 – 5</figcaption></figure>
<ul>
  <li><strong>Major chord (Dur):</strong> 1 – 3 – 5</li>
  <li><strong>Minor chord (Moll):</strong> 1 – ♭3 – 5. Only the 3rd moves down one fret.</li>
  <li>A plain “7” in a chord name means <strong>♭7</strong>. “maj7” is one fret higher.</li>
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
<p>3rds, 5ths, 6ths and octaves sound <strong>stable</strong>. 2nds, 7ths and the tritone sound <strong>tense</strong> and pull towards a stable sound. In G7, the tritone between B (3) and F (♭7) pulls the chord to C. B moves up to C, F moves down to E.</p>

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
<p>Link each interval to the start of a tune you know. This trains your ear and your singing, because every note you sing is an interval from the note before:</p>
<ul>${Object.entries(SONGS).map(([s, [en]]) => `<li><strong>${INTERVALS[s].name}</strong>: ${en}</li>`).join('')}</ul>

<h2>Numbers above 8</h2>
<p>9, 11 and 13 are 2, 4 and 6 one octave higher. They appear in chord names: <strong>Cadd9</strong> = C major + D.</p>

<h2>Quality and number</h2>
<p>Every interval name has two parts: a <strong>quality</strong> and a <strong>number</strong>.</p>
<ul>
  <li><strong>Number:</strong> count the letter names from the lower note to the upper note, both included. C–E is a 3rd (C D E). C–G is a 5th (C D E F G). Sharps and flats do not change the number: C–E♭ and C♯–E are 3rds as well.</li>
  <li><strong>Quality:</strong> the exact size in frets.</li>
</ul>
<div class="table-wrap"><table>
<tr><th>Quality</th><th>Numbers</th><th>Size</th><th>From C</th></tr>
<tr><td><strong>Perfect</strong></td><td>${nw('1 4 5 8')}</td><td>as in the major scale</td><td>${nw('C–F')}, ${nw('C–G')}</td></tr>
<tr><td><strong>Major</strong></td><td>${nw('2 3 6 7')}</td><td>as in the major scale</td><td>${nw('C–E')}, ${nw('C–A')}</td></tr>
<tr><td><strong>Minor</strong></td><td>${nw('2 3 6 7')}</td><td>major − 1 fret</td><td>${nw('C–E♭')}, ${nw('C–A♭')}</td></tr>
<tr><td><strong>Augmented</strong></td><td>all</td><td>perfect or major + 1 fret</td><td>${nw('C–D♯')}, ${nw('C–G♯')}</td></tr>
<tr><td><strong>Diminished</strong></td><td>all except 1</td><td>perfect or minor − 1 fret</td><td>${nw('C–G♭')}, ${nw('C–B𝄫')}</td></tr>
</table></div>
<p>Counted from the root of a major scale, every scale note is a perfect or major interval. That is why the interval line shows the major-scale notes without ♭ or ♯: 2, 3, 4, 5, 6, maj7.</p>

<h2>Enharmonic intervals</h2>
<p>D♯ and E♭ are the same fret with two names: they are <strong>enharmonic</strong>. Intervals work the same way. The fret distance gives the size, the letters give the name.</p>
<div class="table-wrap"><table>
<tr><th>Frets</th><th>Name</th><th>Other name</th></tr>
${ENH.map(([n, a, b]) => `<tr><td>${n}</td><td>${cap(nmEn(ivq(a)))} ${nw(`(${pairOf('C', ivq(a))})`)}</td><td>${cap(nmEn(ivq(b)))} ${nw(`(${pairOf('C', ivq(b))})`)}</td></tr>`).join('')}
</table></div>
<p>The other names are not mistakes. They appear when a chord or scale needs a particular letter:</p>
<ul>
  <li><strong>♯5 in C+</strong> (C augmented: C – E – G♯): a chord stacked in 3rds needs a G as its 5th, so C–G♯ is an augmented 5th, not a minor 6th.</li>
  <li><strong>♯2 in harmonic minor:</strong> A harmonic minor is A B C D E F G♯. F–G♯ is an augmented 2nd: 3 frets between neighbouring letters. This step gives the scale its typical sound.</li>
  <li><strong>𝄫7 in a diminished 7th chord</strong> (C°7: C – E♭ – G♭ – B𝄫): the 7th must be a B, so C–B𝄫 is a diminished 7th. It sounds like a major 6th (C–A).</li>
  <li><strong>Tritone:</strong> in G7, B up to F is a diminished 5th (B C D E F). F up to B is an augmented 4th (F G A B).</li>
</ul>

<h2>Inverting intervals</h2>
<p>To <strong>invert</strong> an interval, move the lower note up an octave. C–E (C below, E above) becomes E–C (E below, C above). Together the two intervals make one octave.</p>
<ul>
  <li><strong>Numbers add up to 9:</strong> 2nd ↔ 7th, 3rd ↔ 6th, 4th ↔ 5th, unison ↔ octave.</li>
  <li><strong>Quality flips:</strong> major ↔ minor, augmented ↔ diminished. Perfect stays perfect.</li>
  <li><strong>Frets add up to 12.</strong></li>
</ul>
<div class="table-wrap"><table>
<tr><th>Interval</th><th>Frets</th><th>Inversion</th><th>Frets</th></tr>
${invRows().map(([root, iv, inv]) => `<tr><td><strong>${nw(pairOf(root, iv))}</strong> ${nmEn(iv)}</td><td>${iv.semis}</td><td><strong>${nw(`${upperNote(root, iv)}–${root}`)}</strong> ${nmEn(inv)}</td><td>${inv.semis}</td></tr>`).join('')}
</table></div>
<p><strong>On the fretboard:</strong> an interval up and its inversion down reach the same note name. From C on the A string (fret 3), G is a 5th up on the D string (fret 5) and a 4th down on the low E string (fret 3). Use the one closer to your hand.</p>
<figure class="figure">${inversionBoard()}<figcaption>Root C (red). G a 5th up and a 4th down (green)</figcaption></figure>
<div class="tip"><strong>Finding the 6th:</strong> a major 6th up gives the same note name as a minor 3rd down. From C, A is a major 6th up or 3 frets down.</div>

<h2>Melodic and harmonic intervals</h2>
<p>A <strong>melodic interval</strong> plays the two notes one after the other, as in a melody, a sung line or a solo. A <strong>harmonic interval</strong> plays them together, as in a chord or a double stop. The name and the size stay the same.</p>
<div class="tip"><strong>Ear training:</strong> for harmonic intervals, listen for the colour of the whole sound, not for two separate notes. In Explore, “Together only” plays both notes at once.</div>
<ul>
  <li><strong>3rds and 6ths:</strong> sweet, the notes blend</li>
  <li><strong>Minor 2nd and major 7th:</strong> the notes clash, the sound is harsh</li>
  <li><strong>Major 2nd and minor 7th:</strong> the notes rub gently, the sound is tense but mild</li>
  <li><strong>4ths and 5ths:</strong> open, hollow</li>
  <li><strong>Tritone:</strong> restless</li>
  <li><strong>Octave:</strong> almost one note</li>
</ul>`;
}

// Inversion table rows: [root, interval, inversion]
function invRows() {
  return [['C', 'M3'], ['C', 'm3'], ['C', 'P5'], ['C', 'm7'], ['C', 'M7'], ['F', 'A4'], ['C', 'A2']].map(([r, c]) => [r, ivq(c), invert(ivq(c))]);
}

// Root C on the A string; G a 5th up (D string) and a 4th down (low E string)
function inversionBoard() {
  return fretboard({
    from: 1,
    to: 6,
    dots: [
      { string: 1, fret: 3, label: '1', tone: 'root' },
      { string: 2, fret: 5, label: '5', tone: 'accent' },
      { string: 0, fret: 3, label: '5', tone: 'accent' },
    ],
  });
}

function readDe() {
  return `
<p>Ein <strong>Intervall</strong> ist der Abstand zwischen zwei Tönen. Jede Tonleiter und jeder Akkord ist eine Gruppe von Intervallen, gezählt von einem Grundton aus.</p>

<h2>Die Intervallreihe</h2>
<p>Jeder Schritt ist ein Bund (ein Halbton). Von C aus gezählt:</p>
<figure class="figure">${intervalStrip('C')}<figcaption>Oben: Intervall. Unten: der Ton von C aus. Hervorgehoben: der Durakkord, 1 – 3 – 5</figcaption></figure>
<ul>
  <li><strong>Durakkord:</strong> 1 – 3 – 5</li>
  <li><strong>Mollakkord:</strong> 1 – ♭3 – 5. Nur die Terz rückt einen Bund nach unten.</li>
  <li>Eine einfache „7“ im Akkordnamen bedeutet <strong>♭7</strong>. „maj7“ liegt einen Bund höher.</li>
</ul>

<h2>Intervallnamen</h2>
<div class="table-wrap"><table>
<tr><th>Bünde</th><th>Zahl</th><th>Name</th><th>Klang</th></tr>
${INTERVALS.map(iv => `<tr><td>${iv.semis}</td><td><strong>${iv.short}</strong></td><td>${iv.nameDe}</td><td class="muted">${iv.feelDe}</td></tr>`).join('')}
</table></div>
<ul>
  <li>1, 4, 5 und 8 sind <strong>rein</strong>.</li>
  <li>2, 3, 6 und 7 gibt es <strong>groß</strong> und <strong>klein</strong> (klein = einen Bund tiefer).</li>
  <li>♯4/♭5 ist der <strong>Tritonus</strong>: zwei Namen für denselben Bund.</li>
</ul>

<h2>Stabil und spannungsvoll</h2>
<p>Terzen, Quinten, Sexten und Oktaven klingen <strong>stabil</strong>. Sekunden, Septimen und der Tritonus klingen <strong>spannungsvoll</strong> und streben zu einem stabilen Klang. In G7 zieht der Tritonus zwischen B (3) und F (♭7) den Akkord nach C. B geht hoch zu C, F geht hinunter zu E.</p>

<h2>Intervallgriffe auf dem Griffbrett</h2>
<p>Von jedem Ton auf der tiefen E-, A- oder D-Saite aus:</p>
<figure class="figure">${fretboard({ from: 1, to: 7, dots: [{ string: 0, fret: 3, label: '1', tone: 'root' }, { string: 1, fret: 3, label: '4', tone: 'accent' }, { string: 1, fret: 5, label: '5', tone: 'accent' }, { string: 2, fret: 5, label: '8', tone: 'accent' }, { string: 1, fret: 2, label: '3', tone: 'normal' }, { string: 1, fret: 1, label: '♭3', tone: 'ghost' }] })}<figcaption>Grundton G auf der tiefen E-Saite: Quarte, Quinte, Oktave, große Terz und kleine Terz (♭3)</figcaption></figure>
<ul>
  <li><strong>Reine Quarte:</strong> nächste Saite, gleicher Bund</li>
  <li><strong>Reine Quinte:</strong> nächste Saite, +2 Bünde (der Powerchord-Griff)</li>
  <li><strong>Große Terz:</strong> nächste Saite, −1 Bund. <strong>Kleine Terz:</strong> nächste Saite, −2 Bünde.</li>
  <li><strong>Oktave:</strong> zwei Saiten höher, +2 Bünde (+3 von der D-Saite aus, weil der Griff auf die B-Saite wechselt)</li>
</ul>
<div class="tip"><strong>B-Saiten-Regel:</strong> Wenn ein Griff von der G- auf die B-Saite wechselt, rechne einen Bund dazu. Grundton auf der G-Saite → die Quarte auf der B-Saite liegt <strong>+1 Bund</strong> höher, nicht im selben Bund.</div>

<h2>Intervalle hören</h2>
<p>Verknüpfe jedes Intervall mit dem Anfang einer Melodie, die du kennst. Das trainiert dein Gehör und dein Singen, denn jeder Ton, den du singst, ist ein Intervall zum Ton davor:</p>
<ul>${Object.entries(SONGS).map(([s, [, de]]) => `<li><strong>${INTERVALS[s].nameDe}</strong>: ${de}</li>`).join('')}</ul>

<h2>Zahlen über 8</h2>
<p>9, 11 und 13 sind 2, 4 und 6 eine Oktave höher (None, Undezime, Tredezime). Sie kommen in Akkordnamen vor: <strong>Cadd9</strong> = C-Dur + D.</p>

<h2>Qualität und Zahl</h2>
<p>Jeder Intervallname hat zwei Teile: eine <strong>Qualität</strong> und eine <strong>Zahl</strong>.</p>
<ul>
  <li><strong>Zahl:</strong> Zähle die Tonbuchstaben vom unteren bis zum oberen Ton, beide mitgezählt. C–E ist eine Terz (C D E). C–G ist eine Quinte (C D E F G). Kreuze und b ändern die Zahl nicht: C–E♭ und C♯–E sind ebenfalls Terzen.</li>
  <li><strong>Qualität:</strong> die genaue Größe in Bünden.</li>
</ul>
<div class="table-wrap"><table>
<tr><th>Qualität</th><th>Zahlen</th><th>Größe</th><th>Von C aus</th></tr>
<tr><td><strong>Rein</strong></td><td>${nw('1 4 5 8')}</td><td>wie in der Durtonleiter</td><td>${nw('C–F')}, ${nw('C–G')}</td></tr>
<tr><td><strong>Groß</strong></td><td>${nw('2 3 6 7')}</td><td>wie in der Durtonleiter</td><td>${nw('C–E')}, ${nw('C–A')}</td></tr>
<tr><td><strong>Klein</strong></td><td>${nw('2 3 6 7')}</td><td>groß − 1 Bund</td><td>${nw('C–E♭')}, ${nw('C–A♭')}</td></tr>
<tr><td><strong>Übermäßig</strong></td><td>alle</td><td>rein oder groß + 1 Bund</td><td>${nw('C–D♯')}, ${nw('C–G♯')}</td></tr>
<tr><td><strong>Vermindert</strong></td><td>alle außer 1</td><td>rein oder klein − 1 Bund</td><td>${nw('C–G♭')}, ${nw('C–B𝄫')}</td></tr>
</table></div>
<p>Vom Grundton einer Durtonleiter aus gezählt ist jeder Tonleiterton ein reines oder großes Intervall. Deshalb stehen die Töne der Durtonleiter in der Intervallreihe ohne ♭ oder ♯: 2, 3, 4, 5, 6, maj7.</p>

<h2>Enharmonische Intervalle</h2>
<p>D♯ und E♭ liegen im selben Bund und haben zwei Namen: Sie sind <strong>enharmonisch</strong> gleich. Bei Intervallen ist es genauso. Der Bundabstand bestimmt die Größe, die Buchstaben bestimmen den Namen.</p>
<div class="table-wrap"><table>
<tr><th>Bünde</th><th>Name</th><th>Anderer Name</th></tr>
${ENH.map(([n, a, b]) => `<tr><td>${n}</td><td>${cap(nmDe(ivq(a)))} ${nw(`(${pairOf('C', ivq(a))})`)}</td><td>${cap(nmDe(ivq(b)))} ${nw(`(${pairOf('C', ivq(b))})`)}</td></tr>`).join('')}
</table></div>
<p>Die anderen Namen sind keine Fehler. Sie kommen vor, wenn ein Akkord oder eine Tonleiter einen bestimmten Buchstaben braucht:</p>
<ul>
  <li><strong>♯5 in C+</strong> (C übermäßig: C – E – G♯): Ein Akkord aus geschichteten Terzen braucht ein G als Quinte. C–G♯ ist deshalb eine übermäßige Quinte, keine kleine Sexte.</li>
  <li><strong>♯2 in harmonischem Moll:</strong> Harmonisches a-Moll ist A B C D E F G♯. F–G♯ ist eine übermäßige Sekunde: 3 Bünde zwischen benachbarten Buchstaben. Dieser Schritt prägt den typischen Klang der Tonleiter.</li>
  <li><strong>𝄫7 im verminderten Septakkord</strong> (C°7: C – E♭ – G♭ – B𝄫): Die Septime muss auf dem Stammton B stehen. C–B𝄫 ist deshalb eine verminderte Septime. Sie klingt wie eine große Sexte (C–A).</li>
  <li><strong>Tritonus:</strong> In G7 ist B aufwärts bis F eine verminderte Quinte (B C D E F). F aufwärts bis B ist eine übermäßige Quarte (F G A B).</li>
</ul>

<h2>Intervalle umkehren</h2>
<p>Bei der <strong>Umkehrung</strong> eines Intervalls wandert der untere Ton eine Oktave nach oben. Aus C–E (C unten, E oben) wird E–C (E unten, C oben). Zusammen ergeben die beiden Intervalle eine Oktave, deshalb heißen sie auch Komplementärintervalle.</p>
<ul>
  <li><strong>Die Zahlen ergeben zusammen 9:</strong> Sekunde ↔ Septime, Terz ↔ Sexte, Quarte ↔ Quinte, Prime ↔ Oktave.</li>
  <li><strong>Die Qualität kippt:</strong> groß ↔ klein, übermäßig ↔ vermindert. Rein bleibt rein.</li>
  <li><strong>Die Bünde ergeben zusammen 12.</strong></li>
</ul>
<div class="table-wrap"><table>
<tr><th>Intervall</th><th>Bünde</th><th>Umkehrung</th><th>Bünde</th></tr>
${invRows().map(([root, iv, inv]) => `<tr><td><strong>${nw(pairOf(root, iv))}</strong> ${nmDe(iv)}</td><td>${iv.semis}</td><td><strong>${nw(`${upperNote(root, iv)}–${root}`)}</strong> ${nmDe(inv)}</td><td>${inv.semis}</td></tr>`).join('')}
</table></div>
<p><strong>Auf dem Griffbrett:</strong> Ein Intervall aufwärts und seine Umkehrung abwärts führen zum selben Tonnamen. Von C auf der A-Saite (3. Bund) liegt G eine Quinte höher auf der D-Saite (5. Bund) und eine Quarte tiefer auf der tiefen E-Saite (3. Bund). Nimm die Lage, die näher an deiner Hand liegt.</p>
<figure class="figure">${inversionBoard()}<figcaption>Grundton C (rot). G eine Quinte höher und eine Quarte tiefer (grün)</figcaption></figure>
<div class="tip"><strong>Die Sexte finden:</strong> Eine große Sexte aufwärts führt zum selben Tonnamen wie eine kleine Terz abwärts. Von C aus liegt A eine große Sexte höher oder 3 Bünde tiefer.</div>

<h2>Melodische und harmonische Intervalle</h2>
<p>Bei einem <strong>melodischen Intervall</strong> erklingen die zwei Töne nacheinander, wie in einer Melodie, einer gesungenen Linie oder einem Solo. Bei einem <strong>harmonischen Intervall</strong> erklingen sie zusammen, wie in einem Akkord oder einem Doppelgriff. Name und Größe bleiben gleich.</p>
<div class="tip"><strong>Gehörbildung:</strong> Achte bei harmonischen Intervallen auf die Farbe des Gesamtklangs, nicht auf zwei einzelne Töne. Unter „Entdecken“ spielt „Nur zusammen“ beide Töne gleichzeitig.</div>
<ul>
  <li><strong>Terzen und Sexten:</strong> süß, die Töne verschmelzen</li>
  <li><strong>Kleine Sekunde und große Septime:</strong> die Töne prallen aufeinander, der Klang ist scharf</li>
  <li><strong>Große Sekunde und kleine Septime:</strong> die Töne reiben sich leicht, der Klang ist gespannt, aber mild</li>
  <li><strong>Quarten und Quinten:</strong> offen, hohl</li>
  <li><strong>Tritonus:</strong> unruhig</li>
  <li><strong>Oktave:</strong> fast ein einziger Ton</li>
</ul>`;
}

function explore(el) {
  let root = 'C';
  let sel = 7;
  let together = false; // true: both notes at once only (harmonic interval)
  let invCode = 'M3';
  const sound = (a, b) => (together ? playChord([a, b], 0) : playInterval(a, b));
  const render = () => {
    const iv = INTERVALS[sel];
    const x = ivq(invCode);
    const y = invert(x);
    const hi = upperNote(root, x);
    el.innerHTML = `
<p class="muted small">${together ? t('Pick a root, then tap an interval to hear both notes together.', 'Wähle einen Grundton und tippe dann auf ein Intervall, um beide Töne zusammen zu hören.') : t('Pick a root, then tap an interval to hear it: first one note after the other, then both together.', 'Wähle einen Grundton und tippe dann auf ein Intervall, um es zu hören: erst die Töne nacheinander, dann beide zusammen.')}</p>
<div class="control"><div class="control-label">${t('Root', 'Grundton')}</div><div class="chips">${KEYS.map(k => `<button class="chip ${k === root ? 'active' : ''}" data-k="${k}">${k}</button>`).join('')}</div></div>
<div class="seg small" id="sound"><button class="${!together ? 'active' : ''}" data-snd="0">${t('Apart, then together', 'Nacheinander, dann zusammen')}</button><button class="${together ? 'active' : ''}" data-snd="1">${t('Together only', 'Nur zusammen')}</button></div>
<div class="grid-cards">${INTERVALS.map((v, i) => `<button class="mini ${i === sel ? 'maj' : ''}" data-i="${i}"><div class="k">${v.short}</div><div class="v">${intervalNote(root, v)}</div><div class="s">${t(fretsEn(v.semis), fretsDe(v.semis))}</div></button>`).join('')}</div>
<div class="out"><div class="big">${root} → ${intervalNote(root, iv)}</div><div><strong>${ivName(iv)}</strong> · ${t(fretsEn(iv.semis), fretsDe(iv.semis))} · <span class="muted">${ivFeel(iv)}</span></div>${SONGS[iv.semis] ? `<div class="muted small">${t('Sounds like', 'Klingt wie')}: ${song(iv.semis)}</div>` : ''}</div>
<h3>${t('Inversion', 'Umkehrung')}</h3>
<p class="muted small">${t('Pick an interval from the root. Its inversion moves the lower note up an octave.', 'Wähle ein Intervall vom Grundton aus. Bei der Umkehrung wandert der untere Ton eine Oktave nach oben.')}</p>
<div class="control"><div class="control-label">${t('Interval from', 'Intervall von')} ${root}</div><div class="chips">${INV_PICK.map(c => `<button class="chip ${c === invCode ? 'active' : ''}" data-v="${c}">${DEG[c]}</button>`).join('')}</div></div>
<div class="out"><div class="big">${root} → ${hi}</div><div><strong>${Nm(x)}</strong> · ${t(fretsEn(x.semis), fretsDe(x.semis))}</div>
<div class="big" style="margin-top:10px">${hi} → ${root}</div><div><strong>${Nm(y)}</strong> · ${t(fretsEn(y.semis), fretsDe(y.semis))}</div>
<div class="muted small" style="margin-top:8px">${x.num} + ${y.num} = 9 · ${x.semis} + ${y.semis} = 12 ${t('frets', 'Bünde')} · ${flipText(x.q)}</div></div>
<div class="row"><button class="btn secondary" id="play-iv">▶ ${root} → ${hi}</button><button class="btn secondary" id="play-inv">▶ ${hi} → ${root}</button></div>`;
    const base = 48 + pc(root);
    el.querySelectorAll('[data-k]').forEach(b => (b.onclick = () => { root = b.dataset.k; render(); }));
    el.querySelectorAll('[data-snd]').forEach(b => (b.onclick = () => { together = b.dataset.snd === '1'; render(); }));
    el.querySelectorAll('[data-i]').forEach(b => (b.onclick = () => {
      sel = +b.dataset.i;
      sound(base, base + INTERVALS[sel].semis);
      render();
    }));
    el.querySelectorAll('[data-v]').forEach(b => (b.onclick = () => { invCode = b.dataset.v; render(); }));
    el.querySelector('#play-iv').onclick = () => sound(base, base + x.semis);
    el.querySelector('#play-inv').onclick = () => sound(base + x.semis, base + 12);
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
    prompt: t(`What is the <strong>${iv.short}</strong> (${ivNameLow(iv)}) of <strong>${root}</strong>?`, `Welcher Ton ist die <strong>${iv.short}</strong> (${ivNameLow(iv)}) von <strong>${root}</strong>?`),
    options: [...opts],
    answer,
    explain: t(`Count ${fretsEn(iv.semis)} up from ${root}: ${answer}.`, `Zähle ${fretsDe(iv.semis)} von ${root} aufwärts: ${answer}.`),
  };
}

function qFrets() {
  const iv = INTERVALS[rand([3, 4, 5, 7, 9, 10, 11, 12])];
  const answer = `${iv.semis}`;
  const opts = new Set([answer]);
  while (opts.size < 4) opts.add(`${randInt(2, 12)}`);
  return {
    kind: 'choice',
    prompt: t(`How many frets (half steps) is a <strong>${ivNameLow(iv)}</strong>?`, `Wie viele Bünde (Halbtöne) umfasst eine <strong>${ivNameLow(iv)}</strong>?`),
    options: [...opts],
    answer,
    explain: t(`${iv.name} (${iv.short}) = ${fretsEn(iv.semis)}.`, `${iv.nameDe} (${iv.short}) = ${fretsDe(iv.semis)}.`),
  };
}

function qName() {
  const iv = INTERVALS[randInt(1, 12)];
  const opts = new Set([ivName(iv)]);
  while (opts.size < 4) opts.add(ivName(rand(INTERVALS.slice(1))));
  return {
    kind: 'choice',
    prompt: t(`Which interval is <strong>${fretsEn(iv.semis)}</strong>?`, `Welches Intervall umfasst <strong>${fretsDe(iv.semis)}</strong>?`),
    options: [...opts],
    answer: ivName(iv),
    cols: 1,
    explain: t(`${fretsEn(iv.semis)} = ${iv.name} (${iv.short}).`, `${fretsDe(iv.semis)} = ${iv.nameDe} (${iv.short}).`),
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
    prompt: t('Ear training: which interval do you hear?', 'Gehörbildung: Welches Intervall hörst du?'),
    play,
    options: [ivName(iv), ...pool.map(s => ivName(INTERVALS[s]))],
    answer: ivName(iv),
    cols: 1,
    explain: SONGS[semis] ? `${t('Song hook', 'Merkhilfe')}: ${song(semis)}.` : `${ivName(iv)}: ${ivFeel(iv)}.`,
  };
}

function qShape() {
  // [name in a sentence, shape]
  const items = [
    [t('perfect 4th', 'reine Quarte'), t('Next string, same fret', 'Nächste Saite, gleicher Bund')],
    [t('perfect 5th', 'reine Quinte'), t('Next string, +2 frets', 'Nächste Saite, +2 Bünde')],
    [t('octave', 'Oktave'), t('Two strings up, +2 frets', 'Zwei Saiten höher, +2 Bünde')],
    [t('major 3rd', 'große Terz'), t('Next string, −1 fret', 'Nächste Saite, −1 Bund')],
  ];
  const [name, ans] = rand(items);
  return {
    kind: 'choice',
    prompt: t(`Root on the low E string: where is the <strong>${name}</strong>?`, `Grundton auf der tiefen E-Saite: Wo liegt die <strong>${name}</strong>?`),
    options: items.map(i => i[1]),
    answer: ans,
    cols: 1,
    explain: t('These shapes work from the low E, A and D strings. Add one fret when the shape crosses from G to B.', 'Diese Griffe funktionieren von der tiefen E-, A- und D-Saite aus. Rechne einen Bund dazu, wenn der Griff von G nach B wechselt.'),
  };
}

function qQuality() {
  // [name, name in a sentence, formula]
  const items = [
    [t('Major chord', 'Durakkord'), t('major chord', 'Durakkord'), '1 – 3 – 5'],
    [t('Minor chord', 'Mollakkord'), t('minor chord', 'Mollakkord'), '1 – ♭3 – 5'],
    [t('Diminished chord', 'Verminderter Dreiklang'), t('diminished chord', 'verminderter Dreiklang'), '1 – ♭3 – ♭5'],
    [t('Major 7 chord', 'Großer Durseptakkord (maj7)'), t('major 7 chord', 'großer Durseptakkord (maj7)'), '1 – 3 – 5 – maj7'],
  ];
  const [name, inText, ans] = rand(items);
  return {
    kind: 'choice',
    prompt: t(`Which formula is a <strong>${inText}</strong>?`, `Welche Formel hat ein <strong>${inText}</strong>?`),
    options: items.map(i => i[2]),
    answer: ans,
    cols: 1,
    explain: `${name} = ${ans}.`,
  };
}

// ---- Questions: quality, enharmonics, inversion, harmonic hearing
const QUIZ_CODES = ['m2', 'M2', 'A2', 'm3', 'M3', 'P4', 'A4', 'd5', 'P5', 'A5', 'm6', 'M6', 'd7', 'm7', 'M7'];
const ALL_CODES = [...QUIZ_CODES, 'A1', 'd4'];

// Fill a set of interval names up to 4 from random codes
function fillNames(opts) {
  while (opts.size < 4) opts.add(Nm(ivq(rand(QUIZ_CODES))));
  return [...opts];
}

function qInvName() {
  const iv = ivq(rand(QUIZ_CODES));
  const inv = invert(iv);
  const opts = new Set([Nm(inv), Nm(iv)]);
  // Number right, quality not flipped
  const sameNum = ALL_CODES.map(ivq).filter(x => x.num === inv.num && x.code !== inv.code);
  opts.add(Nm(rand(sameNum)));
  const root = rand(['C', 'G', 'D', 'A', 'E', 'F'].filter(r => !hasDouble(upperNote(r, iv))));
  const hi = upperNote(root, iv);
  return {
    kind: 'choice',
    prompt: t(`What is the inversion of ${an(nmEn(iv))} <strong>${nmEn(iv)}</strong>?`, `Was ist die Umkehrung ${nmDeGen(iv).replace(/^der /, 'der <strong>')}</strong>?`),
    options: fillNames(opts),
    answer: Nm(inv),
    cols: 1,
    explain: t(
      `Numbers add up to 9: ${iv.num} → ${inv.num}. Quality: ${flipText(iv.q)}. ${root}–${hi} becomes ${hi}–${root}, ${fretsEn(iv.semis)} → ${fretsEn(inv.semis)}.`,
      `Die Zahlen ergeben 9: ${iv.num} → ${inv.num}. Qualität: ${flipText(iv.q)}. Aus ${root}–${hi} wird ${hi}–${root}, ${fretsDe(iv.semis)} → ${fretsDe(inv.semis)}.`
    ),
  };
}

function qInvFrets() {
  const iv = ivq(rand(QUIZ_CODES));
  const inv = invert(iv);
  const answer = `${inv.semis}`;
  const opts = new Set([answer, `${iv.semis}`]);
  while (opts.size < 4) opts.add(`${randInt(1, 11)}`);
  return {
    kind: 'choice',
    prompt: t(
      `${cap(an(nmEn(iv)))} <strong>${nmEn(iv)}</strong> is ${fretsEn(iv.semis)}. How many frets is its inversion?`,
      `Eine <strong>${nmDe(iv)}</strong> umfasst ${fretsDe(iv.semis)}. Wie viele Bünde umfasst ihre Umkehrung?`
    ),
    options: [...opts],
    answer,
    explain: t(`12 − ${iv.semis} = ${inv.semis}: ${an(nmEn(inv))} ${nmEn(inv)}.`, `12 − ${iv.semis} = ${inv.semis}: eine ${nmDe(inv)}.`),
  };
}

// Augmented or diminished interval from a spelled pair: the letters decide the name
const SPELLED = { A2: 'm3', A4: 'd5', d5: 'A4', A5: 'm6', d7: 'M6' }; // code → enharmonic partner

function qSpelled() {
  const code = rand(Object.keys(SPELLED));
  const iv = ivq(code);
  const partner = ivq(SPELLED[code]);
  const root = rand(KEYS.filter(r => !hasDouble(upperNote(r, iv)) && !hasDouble(upperNote(r, partner))));
  const hi = upperNote(root, iv);
  const letters = Array.from({ length: iv.num }, (_, i) => LETTERS[(LETTERS.indexOf(root[0]) + i) % 7]).join(' ');
  const opts = new Set([Nm(iv), Nm(partner)]);
  shuffle(ALL_CODES.map(ivq).filter(x => x.num === iv.num && x.code !== code)).forEach(x => opts.size < 3 && opts.add(Nm(x)));
  // Size of the perfect/major (augmented) or perfect/minor (diminished) interval it grows from
  const from = ivq((PERFECT_NUMS.includes(iv.num) ? 'P' : iv.q === 'A' ? 'M' : 'm') + iv.num);
  return {
    kind: 'choice',
    prompt: t(`Name the interval <strong>${root}–${hi}</strong> (${hi} above ${root}).`, `Wie heißt das Intervall <strong>${root}–${hi}</strong> (${hi} über ${root})?`),
    options: fillNames(opts),
    answer: Nm(iv),
    cols: 1,
    explain: t(
      `${iv.num} letters (${letters}): a ${NUM_EN[iv.num]}. ${cap(fretsEn(iv.semis))} is 1 fret ${iv.q === 'A' ? 'more' : 'less'} than ${an(nmEn(from))} ${nmEn(from)}: ${nmEn(iv)}. Same frets as the ${nmEn(partner)} ${pairOf(root, partner)}.`,
      `${iv.num} Buchstaben (${letters}): eine ${NUM_DE[iv.num]}. ${cap(fretsDe(iv.semis))} sind 1 Bund ${iv.q === 'A' ? 'mehr' : 'weniger'} als eine ${nmDe(from)}: ${nmDe(iv)}. Gleich viele Bünde wie die ${nmDe(partner)} ${pairOf(root, partner)}.`
    ),
  };
}

// Pairs of names that do not share a size, as distractors
const FALSE_PAIRS = [['M2', 'm3'], ['P4', 'A4'], ['m6', 'M6'], ['d5', 'P5'], ['M3', 'A2']];
const pairText = ([a, b]) => `${Nm(ivq(a))} / ${nm(ivq(b))}`;

function qShared() {
  const [n, a, b] = rand(ENH);
  const others = [...ENH.filter(e => e[0] !== n).map(e => [e[1], e[2]]), ...FALSE_PAIRS];
  const answer = pairText([a, b]);
  return {
    kind: 'choice',
    prompt: t(`Which two interval names both mean <strong>${fretsEn(n)}</strong>?`, `Welche zwei Intervallnamen bedeuten beide <strong>${fretsDe(n)}</strong>?`),
    options: [answer, ...shuffle(others).slice(0, 3).map(pairText)],
    answer,
    cols: 1,
    explain: t(
      `${cap(fretsEn(n))}: ${pairOf('C', ivq(a))} is ${an(nmEn(ivq(a)))} ${nmEn(ivq(a))}, ${pairOf('C', ivq(b))} is ${an(nmEn(ivq(b)))} ${nmEn(ivq(b))}. The letters decide the name.`,
      `${cap(fretsDe(n))}: ${pairOf('C', ivq(a))} ist eine ${nmDe(ivq(a))}, ${pairOf('C', ivq(b))} ist eine ${nmDe(ivq(b))}. Die Buchstaben bestimmen den Namen.`
    ),
  };
}

// Colour of a harmonic interval by size
function colour(semis) {
  if ([3, 4, 8, 9].includes(semis)) return t('3rds and 6ths sound sweet, the notes blend', 'Terzen und Sexten klingen süß, die Töne verschmelzen');
  if ([1, 11].includes(semis)) return t('minor 2nd and major 7th clash, the sound is harsh', 'kleine Sekunde und große Septime prallen aufeinander, der Klang ist scharf');
  if ([2, 10].includes(semis)) return t('major 2nd and minor 7th rub gently, the sound is tense but mild', 'große Sekunde und kleine Septime reiben sich leicht, der Klang ist gespannt, aber mild');
  if ([5, 7].includes(semis)) return t('4ths and 5ths sound open and hollow', 'Quarten und Quinten klingen offen und hohl');
  if (semis === 6) return t('the tritone sounds restless', 'der Tritonus klingt unruhig');
  return t('the octave sounds almost like one note', 'die Oktave klingt fast wie ein einziger Ton');
}

function qEarHarm() {
  const semis = rand(EAR_SET);
  const iv = INTERVALS[semis];
  const base = randInt(45, 57);
  const pool = shuffle(EAR_SET.filter(s => s !== semis)).slice(0, 3);
  return {
    kind: 'choice',
    prompt: t('Ear training: both notes sound together. Which interval is it?', 'Gehörbildung: Beide Töne klingen zusammen. Welches Intervall ist es?'),
    play: () => playChord([base, base + semis], 0),
    options: [ivName(iv), ...pool.map(s => ivName(INTERVALS[s]))],
    answer: ivName(iv),
    cols: 1,
    explain: `${ivName(iv)}: ${colour(semis)}.`,
  };
}

export default {
  id: 'intervals',
  get title() { return t('Intervals', 'Intervalle'); },
  get blurb() { return t('The 1 – ♭2 … 8 line, names, shapes and ear training', 'Die Reihe 1 – ♭2 … 8, Namen, Griffe und Gehörbildung'); },
  read,
  explore,
  questions: [qNoteOf, qNoteOf, qFrets, qName, qEar, qEar, qShape, qQuality, qInvName, qInvFrets, qSpelled, qSpelled, qShared, qEarHarm, qEarHarm],
};
