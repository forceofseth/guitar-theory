import { fretboard } from '../svg.js';
import { KEYS, COMMON_KEYS, NUMERALS, keyChords, majorScale, CHORD_TYPES, chordNotes, pc, fretOf, rand, randInt, shuffle } from '../theory.js';
import { playChord } from '../audio.js';
import { t, isDe } from '../i18n.js';

const cls = t => (t === 'maj' || t === 'maj7' || t === '7' ? 'maj' : t === 'm' || t === 'm7' ? 'min' : 'dim');

function keyTable(keys) {
  return `<div class="table-wrap"><table><tr><th>${t('Key', 'Tonart')}</th>${NUMERALS.slice(0, 6).map(n => `<th>${n}</th>`).join('')}</tr>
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
  return isDe() ? readDe() : readEn();
}

function readEn() {
  return `
<p>A <strong>key</strong> is one major scale and the 7 chords built from it. Roman numerals name each chord by its <strong>position</strong> in the key instead of its letter. With numerals you can see how a song is built and move it to any key.</p>

<h2>The seven chords of a major key</h2>
<div class="formula">I – ii – iii – IV – V – vi – vii°</div>
<ul>
  <li><strong>Uppercase</strong> = major (I, IV, V)</li>
  <li><strong>Lowercase</strong> = minor (ii, iii, vi)</li>
  <li><strong>°</strong> = diminished (vii°)</li>
</ul>
<div class="tip"><strong>Memorise:</strong> Major – minor – minor – Major – Major – minor – diminished. The pattern is the same in every major key.</div>

<h2>Example: C major</h2>
<div class="grid-cards">${keyChords('C').map(c => `<div class="mini ${cls(c.triadType)}"><div class="k">${c.numeral}</div><div class="v">${c.triad}</div></div>`).join('')}</div>
<p>These chords come from stacking 3rds on each note of the scale (see <em>Chord building</em>).</p>

<h2>Find the chords of any key</h2>
<ol>
  <li>Write out the scale notes: D major = D E F♯ G A B C♯</li>
  <li>Apply the formula: <strong>D – Em – F♯m – G – A – Bm – C♯°</strong></li>
</ol>

<h3>The common guitar keys</h3>
${keyTable(COMMON_KEYS)}
<p class="caption">vii° is left out because it is rare in pop.</p>

<h2>7th chords in a key</h2>
<p>Stack one more 3rd on each chord. Each chord in the key then has a fixed 7th type:</p>
<div class="grid-cards">${keyChords('C').map(c => `<div class="mini ${cls(c.seventhType)}"><div class="k">${c.numeral}</div><div class="v" style="font-size:16px">${c.seventh}</div></div>`).join('')}</div>
<ul>
  <li><strong>maj7</strong> on I and IV</li>
  <li><strong>7</strong> (dominant) only on <strong>V</strong>. Its tension pulls back to I (G7 → C)</li>
  <li><strong>m7</strong> on ii, iii and vi</li>
  <li><strong>6</strong> mostly on <strong>I</strong> (and sometimes IV), as a settled alternative to maj7</li>
</ul>

<h2>Fretboard shortcut</h2>
<p>With the root of I on the low E string, the other roots sit at fixed positions:</p>
<figure class="figure">${shortcutBoard()}<figcaption>Key of G (I at fret 3). Red = I, green = IV and V, yellow = minor chords</figcaption></figure>
<ul>
  <li><strong>IV</strong>: same fret, A string</li>
  <li><strong>V</strong>: 2 frets higher, A string</li>
  <li><strong>ii</strong>: 2 frets higher, low E (minor)</li>
  <li><strong>vi</strong>: 2 frets higher than V, A string (minor), or 3 frets <em>below</em> I on the low E (when I is at fret 3 or higher)</li>
</ul>
<p>With barre chords (E- or Em-shape on the low E, A- or Am-shape on the A string), this works in every key.</p>

<h2>Songs as numbers</h2>
<p>Many pop songs use only <strong>I, IV, V and vi</strong>:</p>
<ul>
  <li><strong>Let It Be:</strong> C – G – Am – F = <strong>I – V – vi – IV</strong></li>
  <li><strong>Riptide:</strong> Am – G – C = <strong>vi – V – I</strong> (C shapes; the recording uses capo 1, so it sounds in D♭)</li>
  <li><strong>12-bar blues:</strong> I – IV – V, often all as 7 chords</li>
</ul>

<h2>Relative minor</h2>
<p>The <strong>vi</strong> chord is the home chord of the relative minor key. The relative minor uses the same notes as the major key. C major ↔ A minor, G major ↔ E minor. A song that uses the chords of C and comes to rest on Am is in A minor. Riptide starts on Am (vi) for a darker colour, but it comes to rest on C, so it is in C major.</p>`;
}

function readDe() {
  return `
<p>Eine <strong>Tonart</strong> besteht aus einer Durtonleiter und den 7 Akkorden, die darauf aufbauen. Römische Ziffern benennen jeden Akkord nach seiner <strong>Stufe</strong> in der Tonart statt nach seinem Buchstaben. Mit den Ziffern siehst du, wie ein Song aufgebaut ist, und kannst ihn in jede Tonart übertragen.</p>

<h2>Die sieben Akkorde einer Durtonart</h2>
<div class="formula">I – ii – iii – IV – V – vi – vii°</div>
<ul>
  <li><strong>Großbuchstaben</strong> = Dur (I, IV, V)</li>
  <li><strong>Kleinbuchstaben</strong> = Moll (ii, iii, vi)</li>
  <li><strong>°</strong> = vermindert (vii°)</li>
</ul>
<div class="tip"><strong>Merke:</strong> Dur – Moll – Moll – Dur – Dur – Moll – vermindert. Das Muster ist in jeder Durtonart gleich.</div>

<h2>Beispiel: C-Dur</h2>
<div class="grid-cards">${keyChords('C').map(c => `<div class="mini ${cls(c.triadType)}"><div class="k">${c.numeral}</div><div class="v">${c.triad}</div></div>`).join('')}</div>
<p>Diese Akkorde entstehen, wenn du auf jedem Ton der Tonleiter Terzen schichtest (siehe <em>Akkordaufbau</em>).</p>

<h2>Die Akkorde jeder Tonart finden</h2>
<ol>
  <li>Schreib die Töne der Tonleiter auf: D-Dur = D E F♯ G A B C♯</li>
  <li>Wende die Formel an: <strong>D – Em – F♯m – G – A – Bm – C♯°</strong></li>
</ol>

<h3>Die gängigen Gitarrentonarten</h3>
${keyTable(COMMON_KEYS)}
<p class="caption">vii° fehlt hier, weil der Akkord im Pop selten ist.</p>

<h2>Septakkorde in einer Tonart</h2>
<p>Schichte auf jeden Akkord eine weitere Terz. Jeder Akkord der Tonart hat dann einen festen Septakkord-Typ:</p>
<div class="grid-cards">${keyChords('C').map(c => `<div class="mini ${cls(c.seventhType)}"><div class="k">${c.numeral}</div><div class="v" style="font-size:16px">${c.seventh}</div></div>`).join('')}</div>
<ul>
  <li><strong>maj7</strong> (großer Durseptakkord) auf I und IV</li>
  <li><strong>7</strong> (Dominantseptakkord) nur auf <strong>V</strong>. Seine Spannung zieht zurück zur I (G7 → C)</li>
  <li><strong>m7</strong> (kleiner Mollseptakkord) auf ii, iii und vi</li>
  <li><strong>6</strong> (Akkord mit Sexte) meist auf <strong>I</strong> (und manchmal auf IV), als ruhige Alternative zu maj7</li>
</ul>

<h2>Griffbrett-Abkürzung</h2>
<p>Liegt der Grundton der I auf der tiefen E-Saite, liegen die anderen Grundtöne an festen Stellen:</p>
<figure class="figure">${shortcutBoard()}<figcaption>G-Dur (I im 3. Bund). Rot = I, grün = IV und V, gelb = Mollakkorde</figcaption></figure>
<ul>
  <li><strong>IV</strong>: gleicher Bund, A-Saite</li>
  <li><strong>V</strong>: 2 Bünde höher, A-Saite</li>
  <li><strong>ii</strong>: 2 Bünde höher, tiefe E-Saite (Moll)</li>
  <li><strong>vi</strong>: 2 Bünde höher als V, A-Saite (Moll), oder 3 Bünde <em>unter</em> der I auf der tiefen E-Saite (wenn die I im 3. Bund oder höher liegt)</li>
</ul>
<p>Mit Barré-Akkorden (E- oder Em-Form auf der tiefen E-Saite, A- oder Am-Form auf der A-Saite) funktioniert das in jeder Tonart.</p>

<h2>Songs als Zahlen</h2>
<p>Viele Popsongs nutzen nur <strong>I, IV, V und vi</strong>:</p>
<ul>
  <li><strong>Let It Be:</strong> C – G – Am – F = <strong>I – V – vi – IV</strong></li>
  <li><strong>Riptide:</strong> Am – G – C = <strong>vi – V – I</strong> (C-Griffe; die Aufnahme nutzt Capo 1, deshalb klingt sie in D♭-Dur)</li>
  <li><strong>12-Takt-Blues:</strong> I – IV – V, oft alle als Septakkorde</li>
</ul>

<h2>Parallele Molltonart</h2>
<p>Der <strong>vi</strong>-Akkord ist der Grundakkord der parallelen Molltonart. Die parallele Molltonart nutzt dieselben Töne wie die Durtonart. C-Dur ↔ a-Moll, G-Dur ↔ e-Moll. Ein Song, der die Akkorde von C-Dur nutzt und auf Am zur Ruhe kommt, steht in a-Moll. Riptide beginnt für eine dunklere Färbung auf Am (vi), kommt aber auf C zur Ruhe und steht deshalb in C-Dur.</p>`;
}

function explore(el) {
  let key = 'G';
  let sev = false;
  const render = () => {
    const ch = keyChords(key);
    el.innerHTML = `
<p class="muted small">${t('Pick a key to see its chords. Tap a chord to hear it.', 'Wähle eine Tonart, um ihre Akkorde zu sehen. Tippe auf einen Akkord, um ihn zu hören.')}</p>
<div class="control"><div class="control-label">${t('Key', 'Tonart')}</div><div class="chips">${KEYS.map(k => `<button class="chip ${k === key ? 'active' : ''}" data-k="${k}">${k}</button>`).join('')}</div></div>
<div class="seg small" id="sev"><button class="${!sev ? 'active' : ''}" data-s="0">${t('Triads', 'Dreiklänge')}</button><button class="${sev ? 'active' : ''}" data-s="1">${t('7th chords', 'Septakkorde')}</button></div>
<div class="grid-cards">${ch.map((c, i) => `<button class="mini ${cls(sev ? c.seventhType : c.triadType)}" data-i="${i}"><div class="k">${c.numeral}</div><div class="v" style="${sev ? 'font-size:16px' : ''}">${sev ? c.seventh : c.triad}</div><div class="s">${chordNotes(c.root, sev ? c.seventhType : c.triadType).join(' ')}</div></button>`).join('')}</div>
<div class="out"><div class="muted small">${t('Scale', 'Tonleiter')}</div><div class="big" style="font-size:18px">${majorScale(key).join(' ')}</div>
<div class="muted small" style="margin-top:8px">${t('Relative minor', 'Parallele Molltonart')}: <strong>${ch[5].triad}</strong> · ${t('Dominant', 'Dominante')}: <strong>${ch[4].root}7</strong> → ${ch[0].triad}</div></div>
<h3>${t('Roots on the neck', 'Grundtöne auf dem Griffbrett')}</h3>
<div class="figure">${rootsBoard(key)}</div>
<p class="caption">${t('I on the low E (red). IV and V on the A string. ii and vi in yellow.', 'I auf der tiefen E-Saite (rot). IV und V auf der A-Saite. ii und vi in Gelb.')}</p>`;
    el.querySelectorAll('[data-k]').forEach(b => (b.onclick = () => { key = b.dataset.k; render(); }));
    el.querySelectorAll('[data-s]').forEach(b => (b.onclick = () => { sev = b.dataset.s === '1'; render(); }));
    el.querySelectorAll('[data-i]').forEach(b => (b.onclick = () => {
      const c = ch[+b.dataset.i];
      const type = CHORD_TYPES[sev ? c.seventhType : c.triadType];
      const base = 48 + pc(c.root);
      playChord([base - 12, ...type.semis.map(s => base + s)]);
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
const keyName = k => t(k, `${k}-Dur`);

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
    prompt: t(`What is the <strong>${NUMERALS[i]}</strong> chord in the key of <strong>${key}</strong>?`, `Welcher Akkord ist die <strong>${NUMERALS[i]}</strong> in <strong>${key}-Dur</strong>?`),
    options: [...opts],
    answer,
    explain: `${keyName(key)}: ${ch.map(c => `${c.numeral} ${c.triad}`).join(' · ')}.`,
  };
}

function qNumeralOf() {
  const key = rand(COMMON_KEYS);
  const i = randInt(1, 5);
  const ch = keyChords(key);
  return {
    kind: 'choice',
    prompt: t(`In the key of <strong>${key}</strong>, which numeral is <strong>${ch[i].triad}</strong>?`, `Welche Stufe ist <strong>${ch[i].triad}</strong> in <strong>${key}-Dur</strong>?`),
    options: shuffle(NUMERALS.slice(0, 6).filter(n => n !== NUMERALS[i])).slice(0, 3).concat([NUMERALS[i]]),
    answer: NUMERALS[i],
    explain: t(
      `${key} major: ${majorScale(key).join(' ')}. ${ch[i].root} is note ${i + 1}, so ${ch[i].triad} = ${NUMERALS[i]}.`,
      `${key}-Dur: ${majorScale(key).join(' ')}. ${ch[i].root} ist der ${i + 1}. Ton, also ist ${ch[i].triad} = ${NUMERALS[i]}.`,
    ),
  };
}

function qQualityOf() {
  const i = randInt(0, 6);
  const names = t(['Major', 'Minor', 'Diminished'], ['Dur', 'Moll', 'Vermindert']);
  const quality = names[[0, 1, 1, 0, 0, 1, 2][i]];
  return {
    kind: 'choice',
    prompt: t(`In any major key, the <strong>${NUMERALS[i].replace('°', '')}</strong> chord is…`, `In jeder Durtonart ist der Akkord auf <strong>${NUMERALS[i].replace('°', '')}</strong>…`),
    options: names,
    keepOrder: true,
    cols: 1,
    answer: quality,
    explain: t('Major – minor – minor – Major – Major – minor – diminished.', 'Dur – Moll – Moll – Dur – Dur – Moll – vermindert.'),
  };
}

function qDominant() {
  const key = rand(COMMON_KEYS);
  const ch = keyChords(key);
  const answer = ch[4].seventh;
  return {
    kind: 'choice',
    prompt: t(`Which <strong>dominant 7</strong> chord pulls home to <strong>${key}</strong>?`, `Welcher <strong>Dominantseptakkord</strong> zieht nach <strong>${key}</strong> zurück?`),
    options: [answer, ch[3].root + '7', ch[1].root + '7', ch[5].root + '7'],
    answer,
    explain: t(`The V chord gets the dominant 7: ${answer} → ${key}.`, `Auf der V steht der Dominantseptakkord: ${answer} → ${key}.`),
  };
}

function qSeventhType() {
  const i = randInt(0, 5);
  const label = { maj7: 'maj7', m7: 'm7', 7: t('7 (dominant)', '7 (Dominantseptakkord)') };
  const key = keyChords('C')[i];
  return {
    kind: 'choice',
    prompt: t(`In a major key, which 7th chord type is built on <strong>${NUMERALS[i]}</strong>?`, `Welcher Septakkord-Typ steht in einer Durtonart auf <strong>${NUMERALS[i]}</strong>?`),
    options: [label.maj7, label.m7, label[7]],
    keepOrder: true,
    cols: 1,
    answer: label[key.seventhType],
    explain: t('maj7 on I and IV, 7 on V, m7 on ii, iii and vi. In C: Cmaj7, Dm7, Em7, Fmaj7, G7, Am7.', 'maj7 auf I und IV, 7 auf V, m7 auf ii, iii und vi. In C-Dur: Cmaj7, Dm7, Em7, Fmaj7, G7, Am7.'),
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
    prompt: t(`What is the <strong>relative minor</strong> of ${key} major?`, `Was ist die <strong>parallele Molltonart</strong> von ${key}-Dur?`),
    options: [...opts].slice(0, 4).includes(answer) ? [...opts].slice(0, 4) : [answer, ...[...opts].slice(0, 3)],
    answer,
    explain: t(`The relative minor is the vi chord: ${answer}.`, `Der Grundakkord der parallelen Molltonart ist der vi-Akkord: ${answer}.`),
  };
}

export default {
  id: 'keys',
  get title() { return t('Keys & Roman numerals', 'Tonarten & römische Ziffern'); },
  get blurb() { return t('I ii iii IV V vi vii°, 7th chords, fretboard shortcut', 'I ii iii IV V vi vii°, Septakkorde, Griffbrett-Abkürzung'); },
  read,
  explore,
  questions: [qChordOf, qChordOf, qNumeralOf, qNumeralOf, qQualityOf, qDominant, qSeventhType, qRelMinor],
};
