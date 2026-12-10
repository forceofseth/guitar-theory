import { fretboard, strip } from '../svg.js';
import {
  MINOR_KEYS, MINOR_NUMERALS, MINOR_SEMIS, HARMONIC_MINOR_SEMIS, MELODIC_MINOR_SEMIS, COMMON_KEYS, CHORD_TYPES,
  minorScale, minorKeyChords, relativeMinor, relativeMajor, chordNotes, keyChords, pc, plainName, fretOf, fretPc, fretMidi,
  rand, randInt, shuffle,
} from '../theory.js';
import { playChord, playMelody } from '../audio.js';
import { t, isDe } from '../i18n.js';

const cls = t => (t === 'maj' || t === 'maj7' || t === '7' ? 'maj' : t === 'm' || t === 'm7' ? 'min' : 'dim');

// The three forms of the minor scale: semitones above the root and degree labels.
const FORMS = {
  natural: { semis: MINOR_SEMIS, degrees: ['1', '2', '♭3', '4', '5', '♭6', '♭7'] },
  harmonic: { semis: HARMONIC_MINOR_SEMIS, degrees: ['1', '2', '♭3', '4', '5', '♭6', '7'] },
  melodic: { semis: MELODIC_MINOR_SEMIS, degrees: ['1', '2', '♭3', '4', '5', '6', '7'] },
};
const formName = f => ({
  natural: t('Natural minor', 'Natürliches Moll'),
  harmonic: t('Harmonic minor', 'Harmonisches Moll'),
  melodic: t('Melodic minor', 'Melodisches Moll'),
})[f];

const minorName = k => t(`${k} minor`, `${k.toLowerCase()}-Moll`);
const majorName = k => t(`${k} major`, `${k}-Dur`);

function minorStrip(root, form = 'natural') {
  const { semis, degrees } = FORMS[form];
  const r = pc(root);
  const scale = minorScale(root, semis);
  const cells = [];
  for (let i = 0; i <= 12; i++) {
    const deg = semis.indexOf(i % 12);
    const on = deg >= 0;
    cells.push({ top: on ? scale[deg] : plainName(r + i), bottom: on ? (i === 12 ? '8' : degrees[deg]) : '', on, tone: i % 12 === 0 ? 'root' : '' });
  }
  const idx = [...semis, 12];
  const gaps = [];
  for (let i = 0; i < 7; i++) {
    const d = idx[i + 1] - idx[i];
    gaps.push({ between: [idx[i], idx[i + 1]], text: d === 1 ? t('H', '½') : d === 2 ? t('W', '1') : t('W+H', '1½'), tone: d === 1 ? 'h' : '' });
  }
  return strip(cells, gaps);
}

// Every note of the scale in one position: root on the low E string under the index finger,
// frets root-1 .. root+3 (one finger per fret from the root, plus a stretch back with the index).
function positionDots(key, form = 'natural') {
  const { semis, degrees } = FORMS[form];
  const scale = minorScale(key, semis);
  let r = fretOf(0, pc(key));
  if (r < 2) r += 12;
  const dots = [];
  for (let s = 0; s < 6; s++) {
    for (let f = r - 1; f <= r + 3; f++) {
      const deg = semis.indexOf((fretPc(s, f) - pc(key) + 12) % 12);
      if (deg >= 0) dots.push({ string: s, fret: f, degree: degrees[deg], note: scale[deg], tone: deg === 0 ? 'root' : 'normal' });
    }
  }
  return { rootFret: r, dots };
}

function positionBoard(key, form = 'natural', label = 'degree') {
  const p = positionDots(key, form);
  return fretboard({
    from: p.rootFret - 1,
    to: p.rootFret + 3,
    dots: p.dots.map(d => ({ ...d, label: label === 'note' ? d.note : d.degree })),
  });
}

const chordCards = (key, sev = false, harmonicV = false) =>
  `<div class="grid-cards">${minorKeyChords(key, harmonicV).map(c => `<div class="mini ${cls(sev ? c.seventhType : c.triadType)}"><div class="k">${c.numeral}</div><div class="v"${sev ? ' style="font-size:16px"' : ''}>${sev ? c.seventh : c.triad}</div></div>`).join('')}</div>`;

function relTable() {
  return `<div class="table-wrap"><table><tr><th>${t('Minor key', 'Molltonart')}</th><th>${t('Relative major', 'Parallele Durtonart')}</th><th>${t('Notes', 'Töne')}</th></tr>
${COMMON_KEYS.map(k => relativeMinor(k)).map(m => `<tr><td><strong>${minorName(m)}</strong></td><td>${majorName(relativeMajor(m))}</td><td>${minorScale(m).join(' ')}</td></tr>`).join('')}
</table></div>`;
}

function read() {
  return isDe() ? readDe() : readEn();
}

function readEn() {
  return `
<p>Every major key has a <strong>relative minor</strong> on its 6th note (see <em>Keys & Roman numerals</em>). This topic counts from the minor root: the minor scale, the chords of a minor key, how to tell major from minor, and the two altered forms of the scale, harmonic and melodic minor.</p>

<h2>Natural minor</h2>
<div class="formula">1 – 2 – ♭3 – 4 – 5 – ♭6 – ♭7</div>
<p>The natural minor scale is also called <strong>Aeolian</strong>. Compared with the major scale on the same root, it has a ♭3, a ♭6 and a ♭7. The steps:</p>
<div class="formula">W – H – W – W – H – W – W</div>
<div class="formula">Steps: 2 – 1 – 2 – 2 – 1 – 2 – 2</div>
<figure class="figure">${minorStrip('A')}<figcaption>A natural minor: A B C D E F G, the same notes as C major</figcaption></figure>
<p>A minor uses the notes of C major, started from A. The half steps sit between 2 and ♭3 and between 5 and ♭6.</p>

<h3>Relative major and minor</h3>
<ul>
  <li><strong>Relative major:</strong> 3 frets (a minor 3rd) <strong>up</strong> from the minor root. A minor → C major</li>
  <li><strong>Relative minor:</strong> 3 frets <strong>down</strong> from the major root. G major → E minor</li>
  <li>Both keys have the same key signature. E minor has one sharp (F♯), like G major.</li>
</ul>
${relTable()}

<h3>A natural minor in one position</h3>
<p>Put the root on the low E string at fret 5 under your index finger and play one finger per fret up to fret 8. The B on the G string (fret 4) is a stretch back with the index finger.</p>
<figure class="figure">${positionBoard('A')}<figcaption>A natural minor, frets 4–8. Numbers = degree, red = root (A)</figcaption></figure>
<ul>
  <li>The shape holds the same notes as C major in this position. Over an A minor backing track, the C major scale works, but rest on A, C and E (1, ♭3 and 5).</li>
  <li>Leave out the 2 and the ♭6 (B and F) and the shape becomes the A minor pentatonic box at frets 5–8.</li>
  <li>Move the shape along the neck for other minor keys: root at fret 7 = B minor, fret 10 = D minor, fret 12 = E minor.</li>
</ul>

<h2>The chords of a minor key</h2>
<div class="formula">i – ii° – III – iv – v – VI – VII</div>
<p>Counted from the minor root, the pattern is minor – diminished – Major – minor – minor – Major – Major. These are the chords of the relative major, started from its vi.</p>
<h3>Example: A minor</h3>
${chordCards('A')}
<p>Pop and rock analyses often number from the major scale on the same root instead. They write the same chords as <strong>i – ii° – ♭III – iv – v – ♭VI – ♭VII</strong>. The ♭ shows that the root is a half step lower than in the major key. Am – F – G is then i – ♭VI – ♭VII.</p>

<h3>7th chords</h3>
${chordCards('A', true)}
<ul>
  <li><strong>m7</strong> on i, iv and v</li>
  <li><strong>maj7</strong> on III and VI</li>
  <li><strong>7</strong> (dominant) on VII</li>
  <li><strong>m7♭5</strong> on ii</li>
</ul>
<p>These are the 7th chords of C major (Cmaj7 Dm7 Em7 Fmaj7 G7 Am7 Bm7♭5), started from Am7.</p>

<h2>Major or minor: finding the key</h2>
<p>A major key and its relative minor use the same chords. The <strong>home chord</strong> decides the key:</p>
<ol>
  <li>Find the chord where the song feels at rest. It is often the first chord and usually the last.</li>
  <li>If the home chord is major, the song is in that major key. If it is minor, the song is in that minor key.</li>
  <li>An E or E7 among the chords of C major is a hint towards A minor (see harmonic minor below). It is only a hint: C major songs also use E7 to lead into Am. The home chord decides.</li>
</ol>
<p>Example: C, Am, F and G are the chords of C major and of A minor. C – Am – F – G, ending on C, is in C major. Am – F – C – G, coming to rest on Am, is in A minor.</p>
<div class="tip"><strong>By ear:</strong> sing the note that sounds like the end of the song and find it on the low E string. If it is the root of a minor chord in the song, the song is in that minor key.</div>

<h2>Harmonic minor</h2>
<div class="formula">1 – 2 – ♭3 – 4 – 5 – ♭6 – 7</div>
<p>In natural minor the v chord is minor (Em in A minor). Its 3rd, G, is a whole step below A, so it pulls home weakly. Harmonic minor raises the 7th by a half step: G → G♯.</p>
<figure class="figure">${minorStrip('A', 'harmonic')}<figcaption>A harmonic minor: A B C D E F G♯</figcaption></figure>
<ul>
  <li>v (Em) becomes <strong>V (E)</strong>, and v7 (Em7) becomes <strong>V7 (E7)</strong>.</li>
  <li>G♯ is a half step below A and leads up to it. <strong>V → i</strong> (E7 → Am) pulls home as strongly as V → I in a major key.</li>
  <li>From ♭6 to 7 (F to G♯) is 3 frets: an <strong>augmented 2nd</strong>. This wide step gives harmonic minor its typical sound.</li>
</ul>
<p>In pop and rock, the raised 7th mostly appears only in the V chord. The other chords stay as in natural minor: Am – Dm – E7 – Am = i – iv – V7 – i.</p>

<h3>Melodic minor</h3>
<p>Melodic minor raises the 6th and the 7th: <strong>1 – 2 – ♭3 – 4 – 5 – 6 – 7</strong> (A B C D E F♯ G♯). This removes the augmented 2nd. In classical music this form is used going up, and the scale comes down as natural minor. In jazz it is used the same way in both directions.</p>

<h2>Common minor progressions</h2>
<div class="table-wrap"><table><tr><th>Numerals</th><th>In A minor</th></tr>
<tr><td><strong>i – VI – III – VII</strong></td><td>Am – F – C – G</td></tr>
<tr><td><strong>i – iv – v</strong></td><td>Am – Dm – Em (or Am – Dm – E7 with harmonic V)</td></tr>
<tr><td><strong>i – VII – VI – V</strong></td><td>Am – G – F – E</td></tr>
</table></div>
<ul>
  <li><strong>i – VI – III – VII</strong> uses the same chords as vi – IV – I – V in C major, but it comes to rest on Am.</li>
  <li><strong>i – VII – VI – V</strong> is the <strong>Andalusian cadence</strong>. The bass steps down A – G – F – E, and the last chord is major (E, from harmonic minor).</li>
  <li><strong>Hit the Road Jack</strong> (Ray Charles) loops i – VII – VI – V. The recording is in A♭ minor; chord sheets often write it in A minor as Am – G – F – E7.</li>
</ul>`;
}

function readDe() {
  return `
<p>Jede Durtonart hat auf ihrem 6. Ton eine <strong>parallele Molltonart</strong> (siehe <em>Tonarten & römische Ziffern</em>). Dieses Thema zählt vom Mollgrundton aus: die Molltonleiter, die Akkorde einer Molltonart, wie du Dur und Moll unterscheidest, und die zwei veränderten Formen der Tonleiter, harmonisches und melodisches Moll.</p>

<h2>Natürliches Moll</h2>
<div class="formula">1 – 2 – ♭3 – 4 – 5 – ♭6 – ♭7</div>
<p>Die natürliche Molltonleiter heißt auch <strong>äolisch</strong>. Im Vergleich zur Durtonleiter auf demselben Grundton hat sie eine ♭3, eine ♭6 und eine ♭7. Die Schritte:</p>
<div class="formula">1 – ½ – 1 – 1 – ½ – 1 – 1</div>
<div class="formula">Schritte in Bünden: 2 – 1 – 2 – 2 – 1 – 2 – 2</div>
<figure class="figure">${minorStrip('A')}<figcaption>a-Moll (natürlich): A B C D E F G, dieselben Töne wie C-Dur</figcaption></figure>
<p>a-Moll nutzt die Töne von C-Dur, nur ab A gespielt. Die Halbtöne liegen zwischen 2 und ♭3 und zwischen 5 und ♭6.</p>

<h3>Parallele Dur- und Molltonart</h3>
<ul>
  <li><strong>Parallele Durtonart:</strong> 3 Bünde (eine kleine Terz) <strong>über</strong> dem Mollgrundton. a-Moll → C-Dur</li>
  <li><strong>Parallele Molltonart:</strong> 3 Bünde <strong>unter</strong> dem Durgrundton. G-Dur → e-Moll</li>
  <li>Beide Tonarten haben dieselben Vorzeichen. e-Moll hat ein Kreuz (F♯), wie G-Dur.</li>
</ul>
${relTable()}

<h3>a-Moll (natürlich) in einer Lage</h3>
<p>Setz den Grundton auf der tiefen E-Saite im 5. Bund mit dem Zeigefinger auf und greif bis zum 8. Bund mit einem Finger pro Bund. Das B auf der G-Saite (4. Bund) greifst du mit gestrecktem Zeigefinger.</p>
<figure class="figure">${positionBoard('A')}<figcaption>a-Moll (natürlich), Bünde 4–8. Zahlen = Stufe, rot = Grundton (A)</figcaption></figure>
<ul>
  <li>Die Form enthält in dieser Lage dieselben Töne wie C-Dur. Über einem Backing-Track in a-Moll passt die C-Dur-Tonleiter, aber komm auf A, C und E (1, ♭3 und 5) zur Ruhe.</li>
  <li>Lass die 2 und die ♭6 (B und F) weg, dann wird die Form zur a-Moll-Pentatonik im 5. bis 8. Bund.</li>
  <li>Verschiebe die Form für andere Molltonarten: Grundton im 7. Bund = ${minorName('B')}, 10. Bund = d-Moll, 12. Bund = e-Moll.</li>
</ul>

<h2>Die Akkorde einer Molltonart</h2>
<div class="formula">i – ii° – III – iv – v – VI – VII</div>
<p>Vom Mollgrundton aus gezählt ist das Muster Moll – vermindert – Dur – Moll – Moll – Dur – Dur. Das sind die Akkorde der parallelen Durtonart, ab ihrer vi gezählt.</p>
<h3>Beispiel: a-Moll</h3>
${chordCards('A')}
<p>In Pop- und Rock-Analysen zählt man oft stattdessen von der Durtonleiter auf demselben Grundton. Dann heißen dieselben Akkorde <strong>i – ii° – ♭III – iv – v – ♭VI – ♭VII</strong>. Das ♭ zeigt, dass der Grundton einen Halbton tiefer liegt als in der Durtonart. Am – F – G ist dann i – ♭VI – ♭VII.</p>

<h3>Septakkorde</h3>
${chordCards('A', true)}
<ul>
  <li><strong>m7</strong> (kleiner Mollseptakkord) auf i, iv und v</li>
  <li><strong>maj7</strong> (großer Durseptakkord) auf III und VI</li>
  <li><strong>7</strong> (Dominantseptakkord) auf VII</li>
  <li><strong>m7♭5</strong> (halbverminderter Septakkord) auf ii</li>
</ul>
<p>Das sind die Septakkorde von C-Dur (Cmaj7 Dm7 Em7 Fmaj7 G7 Am7 Bm7♭5), ab Am7 gezählt.</p>

<h2>Dur oder Moll: die Tonart finden</h2>
<p>Eine Durtonart und ihre parallele Molltonart nutzen dieselben Akkorde. Die <strong>Tonika</strong> (der Akkord, auf dem der Song zur Ruhe kommt) entscheidet über die Tonart:</p>
<ol>
  <li>Such den Akkord, auf dem der Song zur Ruhe kommt. Oft ist er der erste Akkord und meistens der letzte.</li>
  <li>Ist die Tonika ein Durakkord, steht der Song in dieser Durtonart. Ist er ein Mollakkord, steht der Song in dieser Molltonart.</li>
  <li>Ein E oder E7 zwischen den Akkorden von C-Dur ist ein Hinweis auf a-Moll (siehe harmonisches Moll unten). Mehr nicht: Auch Songs in C-Dur führen mit E7 zu Am. Die Tonika entscheidet.</li>
</ol>
<p>Beispiel: C, Am, F und G sind die Akkorde von C-Dur und von a-Moll. C – Am – F – G mit Schluss auf C steht in C-Dur. Am – F – C – G, das auf Am zur Ruhe kommt, steht in a-Moll.</p>
<div class="tip"><strong>Nach Gehör:</strong> Sing den Ton, der wie das Ende des Songs klingt, und such ihn auf der tiefen E-Saite. Ist er der Grundton eines Mollakkords im Song, steht der Song in dieser Molltonart.</div>

<h2>Harmonisches Moll</h2>
<div class="formula">1 – 2 – ♭3 – 4 – 5 – ♭6 – 7</div>
<p>Im natürlichen Moll ist der Akkord auf v ein Mollakkord (Em in a-Moll). Seine Terz G liegt einen Ganzton unter A, deshalb zieht er nur schwach zurück. Harmonisches Moll erhöht die 7 um einen Halbton: G → G♯.</p>
<figure class="figure">${minorStrip('A', 'harmonic')}<figcaption>a-Moll (harmonisch): A B C D E F G♯</figcaption></figure>
<ul>
  <li>Aus v (Em) wird <strong>V (E)</strong>, aus v7 (Em7) wird <strong>V7 (E7)</strong>.</li>
  <li>G♯ liegt einen Halbton unter A und führt hinauf zu A (Leitton). <strong>V → i</strong> (E7 → Am) zieht so stark nach Hause wie V → I in Dur.</li>
  <li>Von ♭6 zu 7 (F zu G♯) sind es 3 Bünde: eine <strong>übermäßige Sekunde</strong>. Dieser große Schritt gibt dem harmonischen Moll seinen typischen Klang.</li>
</ul>
<p>Im Pop und Rock taucht die erhöhte 7 meist nur im V-Akkord auf. Die anderen Akkorde bleiben wie im natürlichen Moll: Am – Dm – E7 – Am = i – iv – V7 – i.</p>

<h3>Melodisches Moll</h3>
<p>Melodisches Moll erhöht die 6 und die 7: <strong>1 – 2 – ♭3 – 4 – 5 – 6 – 7</strong> (A B C D E F♯ G♯). Damit fällt die übermäßige Sekunde weg. In der Klassik gilt diese Form aufwärts, abwärts spielt man natürliches Moll. Im Jazz nutzt man sie in beide Richtungen gleich.</p>

<h2>Gängige Akkordfolgen in Moll</h2>
<div class="table-wrap"><table><tr><th>Stufen</th><th>In a-Moll</th></tr>
<tr><td><strong>i – VI – III – VII</strong></td><td>Am – F – C – G</td></tr>
<tr><td><strong>i – iv – v</strong></td><td>Am – Dm – Em (oder Am – Dm – E7 mit harmonischer V)</td></tr>
<tr><td><strong>i – VII – VI – V</strong></td><td>Am – G – F – E</td></tr>
</table></div>
<ul>
  <li><strong>i – VI – III – VII</strong> nutzt dieselben Akkorde wie vi – IV – I – V in C-Dur, kommt aber auf Am zur Ruhe.</li>
  <li><strong>i – VII – VI – V</strong> ist die <strong>andalusische Kadenz</strong>. Der Bass steigt A – G – F – E ab, und der letzte Akkord ist ein Durakkord (E, aus dem harmonischen Moll).</li>
  <li><strong>Hit the Road Jack</strong> (Ray Charles) wiederholt i – VII – VI – V. Die Aufnahme steht in a♭-Moll; Akkordblätter notieren den Song oft in a-Moll als Am – G – F – E7.</li>
</ul>`;
}

function explore(el) {
  let key = 'A';
  let form = 'natural';
  let sev = false;
  let harm = false;
  let label = 'degree';
  const render = () => {
    const { semis, degrees } = FORMS[form];
    const scale = minorScale(key, semis);
    const ch = minorKeyChords(key, harm);
    const rel = relativeMajor(key);
    const p = positionDots(key, form);
    el.innerHTML = `
<p class="muted small">${t('Pick a minor key to see its scale, its chords and its relative major. Tap a chord to hear it.', 'Wähle eine Molltonart, um ihre Tonleiter, ihre Akkorde und ihre parallele Durtonart zu sehen. Tippe auf einen Akkord, um ihn zu hören.')}</p>
<div class="control"><div class="control-label">${t('Minor key', 'Molltonart')}</div><div class="chips">${MINOR_KEYS.map(k => `<button class="chip ${k === key ? 'active' : ''}" data-k="${k}">${k}m</button>`).join('')}</div></div>
<div class="seg small">${[['natural', t('Natural', 'Natürlich')], ['harmonic', t('Harmonic', 'Harmonisch')], ['melodic', t('Melodic', 'Melodisch')]].map(([f, txt]) => `<button data-f="${f}" class="${f === form ? 'active' : ''}">${txt}</button>`).join('')}</div>
<div class="out"><div class="muted small">${formName(form)}: ${minorName(key)}</div><div class="big">${scale.join(' ')}</div><div class="muted small">${degrees.join(' ')}</div>
<div class="muted small" style="margin-top:8px">${t('Relative major', 'Parallele Durtonart')}: <strong>${majorName(rel)}</strong> (${t('same notes as natural minor', 'dieselben Töne wie natürliches Moll')})</div></div>
<div class="figure">${minorStrip(key, form)}</div>
<div class="row"><button class="btn secondary" id="up">▶ ${t('Play scale', 'Tonleiter spielen')}</button></div>
<h3>${t('Chords', 'Akkorde')}</h3>
<div class="seg small"><button class="${!sev ? 'active' : ''}" data-s="0">${t('Triads', 'Dreiklänge')}</button><button class="${sev ? 'active' : ''}" data-s="1">${t('7th chords', 'Septakkorde')}</button></div>
<div class="seg small"><button class="${!harm ? 'active' : ''}" data-h="0">${t('v (natural)', 'v (natürlich)')}</button><button class="${harm ? 'active' : ''}" data-h="1">${t('V (harmonic)', 'V (harmonisch)')}</button></div>
<div class="grid-cards">${ch.map((c, i) => `<button class="mini ${cls(sev ? c.seventhType : c.triadType)}" data-i="${i}"><div class="k">${c.numeral}</div><div class="v" style="${sev ? 'font-size:16px' : ''}">${sev ? c.seventh : c.triad}</div><div class="s">${chordNotes(c.root, sev ? c.seventhType : c.triadType).join(' ')}</div></button>`).join('')}</div>
<p class="caption">${harm
    ? t(`${ch[4].seventh} → ${ch[0].triad}: the raised 7th (${chordNotes(ch[4].root, 'maj')[1]}) leads up to the root.`, `${ch[4].seventh} → ${ch[0].triad}: die erhöhte 7 (${chordNotes(ch[4].root, 'maj')[1]}) führt hinauf zum Grundton.`)
    : t(`Same chords as ${majorName(rel)}, counted from ${ch[0].triad}.`, `Dieselben Akkorde wie ${majorName(rel)}, ab ${ch[0].triad} gezählt.`)}</p>
<h3>${t(`One position: root at fret ${p.rootFret}`, `Eine Lage: Grundton im ${p.rootFret}. Bund`)}</h3>
<div class="seg small">${[['degree', t('Degrees', 'Stufen')], ['note', t('Notes', 'Töne')]].map(([v, txt]) => `<button data-l="${v}" class="${v === label ? 'active' : ''}">${txt}</button>`).join('')}</div>
<div class="figure">${positionBoard(key, form, label)}</div>
<div class="row"><button class="btn secondary" id="pos">▶ ${t('Play position', 'Lage spielen')}</button></div>`;
    el.querySelectorAll('[data-k]').forEach(b => (b.onclick = () => { key = b.dataset.k; render(); }));
    el.querySelectorAll('[data-f]').forEach(b => (b.onclick = () => { form = b.dataset.f; render(); }));
    el.querySelectorAll('[data-s]').forEach(b => (b.onclick = () => { sev = b.dataset.s === '1'; render(); }));
    el.querySelectorAll('[data-h]').forEach(b => (b.onclick = () => { harm = b.dataset.h === '1'; render(); }));
    el.querySelectorAll('[data-l]').forEach(b => (b.onclick = () => { label = b.dataset.l; render(); }));
    el.querySelectorAll('[data-i]').forEach(b => (b.onclick = () => {
      const c = ch[+b.dataset.i];
      const type = CHORD_TYPES[sev ? c.seventhType : c.triadType];
      const base = 48 + pc(c.root);
      playChord([base - 12, ...type.semis.map(s => base + s)]);
    }));
    el.querySelector('#up').onclick = () => {
      const base = 45 + ((pc(key) - 9 + 12) % 12);
      playMelody([...semis, 12].map(s => base + s), 0.3);
    };
    el.querySelector('#pos').onclick = () => {
      const ms = p.dots.map(d => fretMidi(d.string, d.fret)).sort((a, b) => a - b);
      playMelody(ms, 0.24);
    };
  };
  render();
}

// ---- Questions
const QUIZ_KEYS = ['A', 'E', 'B', 'D', 'G', 'C', 'F♯'];

function qDegree() {
  const key = rand(QUIZ_KEYS);
  const scale = minorScale(key);
  const d = randInt(2, 7);
  const answer = scale[d - 1];
  const opts = new Set([answer]);
  // The major-scale note on the same degree is the typical mistake.
  const majorNote = keyChords(key)[d - 1].root;
  if (majorNote !== answer) opts.add(majorNote);
  while (opts.size < 4) opts.add(rand(scale));
  return {
    kind: 'choice',
    prompt: t(`What is note <strong>${FORMS.natural.degrees[d - 1]}</strong> (degree ${d}) of <strong>${key} natural minor</strong>?`, `Was ist der Ton <strong>${FORMS.natural.degrees[d - 1]}</strong> (${d}. Stufe) in <strong>${minorName(key)}</strong> (natürlich)?`),
    options: [...opts],
    answer,
    explain: t(`${key} natural minor: ${scale.join(' ')} (1 2 ♭3 4 5 ♭6 ♭7).`, `${minorName(key)} (natürlich): ${scale.join(' ')} (1 2 ♭3 4 5 ♭6 ♭7).`),
  };
}

function qChordOf() {
  const key = rand(QUIZ_KEYS);
  const i = randInt(1, 6);
  const ch = minorKeyChords(key);
  const answer = ch[i].triad;
  const opts = new Set([answer]);
  // Same root with the other quality is the typical mistake.
  const flip = ch[i].root + (ch[i].triadType === 'maj' ? 'm' : '');
  if (flip !== answer) opts.add(flip);
  while (opts.size < 4) opts.add(rand(ch).triad);
  return {
    kind: 'choice',
    prompt: t(`What is the <strong>${MINOR_NUMERALS[i]}</strong> chord in <strong>${key} minor</strong>?`, `Welcher Akkord ist die <strong>${MINOR_NUMERALS[i]}</strong> in <strong>${minorName(key)}</strong>?`),
    options: [...opts],
    answer,
    explain: `${minorName(key)}: ${ch.map(c => `${c.numeral} ${c.triad}`).join(' · ')}.`,
  };
}

function qNumeralOf() {
  const key = rand(QUIZ_KEYS);
  const i = randInt(1, 6);
  const ch = minorKeyChords(key);
  const answer = MINOR_NUMERALS[i];
  return {
    kind: 'choice',
    prompt: t(`In <strong>${key} minor</strong>, which numeral is <strong>${ch[i].triad}</strong>?`, `Welche Stufe ist <strong>${ch[i].triad}</strong> in <strong>${minorName(key)}</strong>?`),
    options: shuffle(MINOR_NUMERALS.filter(n => n !== answer)).slice(0, 3).concat([answer]),
    answer,
    explain: t(
      `${key} natural minor: ${minorScale(key).join(' ')}. ${ch[i].root} is note ${i + 1}, so ${ch[i].triad} = ${answer}.`,
      `${minorName(key)} (natürlich): ${minorScale(key).join(' ')}. ${ch[i].root} ist der ${i + 1}. Ton, also ist ${ch[i].triad} = ${answer}.`,
    ),
  };
}

function qQuality() {
  const i = randInt(0, 6);
  const names = t(['Major', 'Minor', 'Diminished'], ['Dur', 'Moll', 'Vermindert']);
  const answer = names[{ maj: 0, m: 1, dim: 2 }[minorKeyChords('A')[i].triadType]];
  return {
    kind: 'choice',
    prompt: t(`In a minor key (natural minor), the chord on degree <strong>${i + 1}</strong> is…`, `In einer Molltonart (natürliches Moll) ist der Akkord auf der <strong>${i + 1}.</strong> Stufe…`),
    options: names,
    keepOrder: true,
    cols: 1,
    answer,
    explain: t('i – ii° – III – iv – v – VI – VII: minor – diminished – Major – minor – minor – Major – Major.', 'i – ii° – III – iv – v – VI – VII: Moll – vermindert – Dur – Moll – Moll – Dur – Dur.'),
  };
}

function qRelative() {
  const pair = rand(COMMON_KEYS.concat(['B♭', 'E♭']));
  const minor = relativeMinor(pair);
  const askMajor = Math.random() < 0.5;
  // Distractors: the parallel key (same root, other mode) and keys a 5th away.
  const answer = askMajor ? majorName(pair) : minorName(minor);
  const opts = new Set([answer]);
  if (askMajor) [majorName(minor), majorName(spellUp(minor, 5)), majorName(relativeMajor(spellUp(minor, 7)))].forEach(o => opts.add(o));
  else [minorName(pair), minorName(relativeMinor(spellUp(pair, 7))), minorName(relativeMinor(spellUp(pair, 5)))].forEach(o => opts.add(o));
  return {
    kind: 'choice',
    prompt: askMajor
      ? t(`What is the <strong>relative major</strong> of ${minorName(minor)}?`, `Was ist die <strong>parallele Durtonart</strong> von ${minorName(minor)}?`)
      : t(`What is the <strong>relative minor</strong> of ${majorName(pair)}?`, `Was ist die <strong>parallele Molltonart</strong> von ${majorName(pair)}?`),
    options: [...opts].slice(0, 4),
    answer,
    cols: 1,
    explain: t(
      `The relative major is 3 frets above the minor root: ${minor} → ${pair}. Both use the notes ${majorScaleText(pair)}.`,
      `Die parallele Durtonart liegt 3 Bünde über dem Mollgrundton: ${minor} → ${pair}. Beide nutzen die Töne ${majorScaleText(pair)}.`,
    ),
  };
}
// Major key a perfect 4th (5 semitones, 3 letters) or 5th (7 semitones, 4 letters) above.
const spellUp = (k, semis) => keyChords(k)[semis === 5 ? 3 : 4].root;
const majorScaleText = k => keyChords(k).map(c => c.root).join(' ');

function qHarmonicRaise() {
  const key = rand(['A', 'E', 'D', 'B', 'G', 'C']);
  const nat = minorScale(key);
  const answer = minorScale(key, HARMONIC_MINOR_SEMIS)[6];
  const options = [...new Set([answer, nat[6], minorScale(key, MELODIC_MINOR_SEMIS)[5], chordNotes(key, 'maj')[1]])];
  return {
    kind: 'choice',
    prompt: t(`<strong>Harmonic minor</strong> changes one note of ${key} natural minor. Which note does it use instead?`, `<strong>Harmonisches Moll</strong> ändert einen Ton von ${minorName(key)} (natürlich). Welchen Ton nutzt es stattdessen?`),
    options,
    answer,
    explain: t(
      `Harmonic minor raises the 7th by a half step: ${nat[6]} → ${answer}. ${key} harmonic minor: ${minorScale(key, HARMONIC_MINOR_SEMIS).join(' ')}.`,
      `Harmonisches Moll erhöht die 7 um einen Halbton: ${nat[6]} → ${answer}. ${minorName(key)} (harmonisch): ${minorScale(key, HARMONIC_MINOR_SEMIS).join(' ')}.`,
    ),
  };
}

function qWhyV() {
  const key = rand(['A', 'E', 'D', 'B', 'G']);
  const ch = minorKeyChords(key);
  const V7 = minorKeyChords(key, true)[4].seventh;
  const raised = minorScale(key, HARMONIC_MINOR_SEMIS)[6];
  const answer = t(
    `It is V7 from harmonic minor: ${ch[4].root}'s 3rd is raised to ${raised}, which leads to ${key}`,
    `Er ist der V7-Akkord aus dem harmonischen Moll: Die Terz von ${ch[4].root} wird zu ${raised} erhöht und führt zu ${key}`,
  );
  return {
    kind: 'choice',
    prompt: t(`Why does <strong>${V7}</strong> often appear in songs in ${minorName(key)}?`, `Warum taucht <strong>${V7}</strong> oft in Songs in ${minorName(key)} auf?`),
    options: [
      answer,
      t(`It is the v7 chord of ${key} natural minor`, `Er ist der v7-Akkord von ${minorName(key)} (natürlich)`),
      t(`${ch[4].root} major is the relative major of ${minorName(key)}`, `${majorName(ch[4].root)} ist die parallele Durtonart von ${minorName(key)}`),
      t(`It is the III chord of ${minorName(key)}`, `Er ist der III-Akkord von ${minorName(key)}`),
    ],
    cols: 1,
    answer,
    explain: t(
      `In natural minor the v7 chord is ${ch[4].seventh}. Harmonic minor raises ${ch[6].root} to ${raised}, so v7 becomes ${V7}, and ${V7} → ${ch[0].triad} pulls home strongly. The relative major is ${relativeMajor(key)}, and III is ${ch[2].triad}.`,
      `Im natürlichen Moll ist der v7-Akkord ${ch[4].seventh}. Harmonisches Moll erhöht ${ch[6].root} zu ${raised}, so wird aus v7 ${V7}, und ${V7} → ${ch[0].triad} zieht stark nach Hause. Die parallele Durtonart ist ${majorName(relativeMajor(key))}, III ist ${ch[2].triad}.`,
    ),
  };
}

function qFindKey() {
  const major = rand(COMMON_KEYS);
  const kc = keyChords(major);
  const pool = [kc[0], kc[5], kc[3], kc[4]].map(c => c.triad); // I, vi, IV, V
  const homeMinor = Math.random() < 0.5;
  const home = homeMinor ? kc[5].triad : kc[0].triad;
  const prog = [home, ...shuffle(pool.filter(c => c !== home))];
  const minorKey = kc[5].root;
  const answer = homeMinor ? minorName(minorKey) : majorName(major);
  const options = [majorName(major), minorName(minorKey), majorName(kc[3].root), majorName(kc[4].root)];
  return {
    kind: 'choice',
    prompt: t(
      `A song loops <strong>${prog.join(' – ')}</strong>. It starts on ${home}, ends on ${home} and feels at rest there. Which key is it in?`,
      `Ein Song wiederholt <strong>${prog.join(' – ')}</strong>. Er beginnt und endet auf ${home} und kommt dort zur Ruhe. In welcher Tonart steht er?`,
    ),
    options,
    answer,
    cols: 1,
    explain: t(
      `These are the chords of ${majorName(major)} and of its relative minor, ${minorName(minorKey)}. The home chord decides: ${home} is ${homeMinor ? 'minor' : 'major'}, so the key is ${answer}.`,
      `Das sind die Akkorde von ${majorName(major)} und ihrer parallelen Molltonart ${minorName(minorKey)}. Die Tonika entscheidet: ${home} ist ein ${homeMinor ? 'Mollakkord' : 'Durakkord'}, also steht der Song in ${answer}.`,
    ),
  };
}

export default {
  id: 'minor',
  get title() { return t('Minor keys', 'Molltonarten'); },
  get blurb() { return t('Natural, harmonic and melodic minor, i ii° III iv v VI VII, finding the key', 'Natürliches, harmonisches und melodisches Moll, i ii° III iv v VI VII, die Tonart finden'); },
  read,
  explore,
  questions: [qDegree, qChordOf, qChordOf, qNumeralOf, qQuality, qRelative, qHarmonicRaise, qWhyV, qFindKey, qFindKey],
};
