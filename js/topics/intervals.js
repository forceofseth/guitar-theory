import { fretboard, strip } from '../svg.js';
import { INTERVALS, KEYS, intervalNote, pc, rand, randInt, shuffle } from '../theory.js';
import { playInterval } from '../audio.js';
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
<p>9, 11 and 13 are 2, 4 and 6 one octave higher. They appear in chord names: <strong>Cadd9</strong> = C major + D.</p>`;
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
<p>9, 11 und 13 sind 2, 4 und 6 eine Oktave höher (None, Undezime, Tredezime). Sie kommen in Akkordnamen vor: <strong>Cadd9</strong> = C-Dur + D.</p>`;
}

function explore(el) {
  let root = 'C';
  let sel = 7;
  const render = () => {
    const iv = INTERVALS[sel];
    el.innerHTML = `
<p class="muted small">${t('Pick a root, then tap an interval to hear it: first one note after the other, then both together.', 'Wähle einen Grundton und tippe dann auf ein Intervall, um es zu hören: erst die Töne nacheinander, dann beide zusammen.')}</p>
<div class="control"><div class="control-label">${t('Root', 'Grundton')}</div><div class="chips">${KEYS.map(k => `<button class="chip ${k === root ? 'active' : ''}" data-k="${k}">${k}</button>`).join('')}</div></div>
<div class="grid-cards">${INTERVALS.map((v, i) => `<button class="mini ${i === sel ? 'maj' : ''}" data-i="${i}"><div class="k">${v.short}</div><div class="v">${intervalNote(root, v)}</div><div class="s">${t(fretsEn(v.semis), fretsDe(v.semis))}</div></button>`).join('')}</div>
<div class="out"><div class="big">${root} → ${intervalNote(root, iv)}</div><div><strong>${ivName(iv)}</strong> · ${t(fretsEn(iv.semis), fretsDe(iv.semis))} · <span class="muted">${ivFeel(iv)}</span></div>${SONGS[iv.semis] ? `<div class="muted small">${t('Sounds like', 'Klingt wie')}: ${song(iv.semis)}</div>` : ''}</div>`;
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

export default {
  id: 'intervals',
  get title() { return t('Intervals', 'Intervalle'); },
  get blurb() { return t('The 1 – ♭2 … 8 line, names, shapes and ear training', 'Die Reihe 1 – ♭2 … 8, Namen, Griffe und Gehörbildung'); },
  read,
  explore,
  questions: [qNoteOf, qNoteOf, qFrets, qName, qEar, qEar, qShape, qQuality],
};
