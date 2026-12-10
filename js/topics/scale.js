import { fretboard, strip } from '../svg.js';
import { KEYS, majorScale, pc, pattern1, fretMidi, fretOf, MAJOR_SEMIS, rand, randInt, shuffle, plainName } from '../theory.js';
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

function oneString(key) {
  const f0 = fretOf(0, pc(key));
  const scale = majorScale(key);
  const dots = MAJOR_SEMIS.concat([12]).map((s, i) => ({ string: 0, fret: f0 + s, label: i === 7 ? scale[0] : scale[i], tone: i % 7 === 0 ? 'root' : 'normal' }));
  return fretboard({ from: f0 === 0 ? 0 : f0 - 1 < 1 ? 1 : f0 - 1, to: Math.min(f0 + 12, 15), dots, fretWidth: 26 });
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

<div class="tip"><strong>When soloing:</strong> say the degrees (1, 2, 3…) as you play, not the finger numbers. Land on a note of the chord that is playing. Over the I chord, that is 1, 3 or 5; the 4 and 7 sound tense and want to move.</div>`;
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

<div class="tip"><strong>Beim Solieren:</strong> Sag beim Spielen die Stufen (1, 2, 3 …), nicht die Fingernummern. Lande auf einem Ton des Akkords, der gerade klingt. Über dem I-Akkord ist das die 1, 3 oder 5; die 4 und die 7 klingen gespannt und wollen weiter.</div>`;
}

function read() {
  return isDe() ? readDe() : readEn();
}

function explore(el) {
  let key = 'G';
  let label = 'degree';
  const render = () => {
    const scale = majorScale(key);
    const p = pattern1(key);
    el.innerHTML = `
<p class="muted small">${t('Pick a key to see its notes, its step pattern and Pattern 1 on the neck.', 'Wähle eine Tonart, um ihre Töne, ihr Schrittmuster und Pattern 1 auf dem Griffbrett zu sehen.')}</p>
<div class="control"><div class="control-label">${t('Key', 'Tonart')}</div><div class="chips">${KEYS.map(k => `<button class="chip ${k === key ? 'active' : ''}" data-k="${k}">${k}</button>`).join('')}</div></div>
<div class="out"><div class="big">${scale.join(' ')}</div><div class="muted small">${scale.filter(n => n.length > 1).length ? `${t('Sharps/flats', 'Vorzeichen')}: ${scale.filter(n => n.length > 1).join(' ')}` : t('No sharps or flats', 'Keine Vorzeichen')}</div></div>
<div class="figure">${scaleStrip(key)}</div>
<h3>${t(`Pattern 1: root at fret ${p.rootFret}`, `Pattern 1: Grundton im ${p.rootFret}. Bund`)}</h3>
<div class="seg small" id="lbl">${[['degree', t('Degrees', 'Stufen')], ['note', t('Notes', 'Töne')], ['finger', t('Fingers', 'Finger')]].map(([v, txt]) => `<button data-l="${v}" class="${v === label ? 'active' : ''}">${txt}</button>`).join('')}</div>
<div class="figure">${pattern1Board(key, label)}</div>
<div class="row"><button class="btn secondary" id="up">▶ ${t('Play scale', 'Tonleiter spielen')}</button><button class="btn secondary" id="p1">▶ ${t('Play Pattern 1', 'Pattern 1 spielen')}</button></div>`;
    el.querySelectorAll('[data-k]').forEach(b => (b.onclick = () => { key = b.dataset.k; render(); }));
    el.querySelectorAll('[data-l]').forEach(b => (b.onclick = () => { label = b.dataset.l; render(); }));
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

export default {
  id: 'scale',
  get title() { return t('Major scale', 'Durtonleiter'); },
  get blurb() { return t('W-W-H-W-W-W-H, any key, Pattern 1', '1-1-½-1-1-1-½, jede Tonart, Pattern 1'); },
  read,
  explore,
  questions: [qDegree, qDegree, qPattern, qInScale, qSharps, qPatternFret, qPatternTap, qPatternTap],
};
