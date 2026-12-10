// German theory terms: when on, English music-theory words in the page are replaced
// with their German names (Major → Dur, 3rd → Terz …). The rest of the text stays English.

// English (lower case) → German. Longer phrases win over shorter ones.
const TERMS = {
  'major chord (dur)': 'Durakkord',
  'minor chord (moll)': 'Mollakkord',
  'relative minor key': 'parallele Molltonart',
  'relative minor': 'parallele Molltonart',
  'root (unison)': 'Grundton (Prime)',
  'come in major and minor (minor': 'come in groß and klein (klein',
  'whole and half steps': 'Ganz- and Halbtöne',
  'as 7 chords': 'as Septakkorde',
  '7th and 6 chords': 'Septakkorde and Sextakkorde',
  'octave root': 'Oktav-Grundton',
  'octave shape': 'Oktavgriff',
  'octave shapes': 'Oktavgriffe',
  'power chord shape': 'Powerchord-Griff',
  'power chord': 'Powerchord',
  'chord name': 'Akkordsymbol',
  'chord names': 'Akkordsymbole',
  'scale pattern': 'Tonleitermuster',
  'scale patterns': 'Tonleitermuster',
  'key of': 'Tonart',
  unison: 'Prime',
  'half-diminished': 'halbvermindert',
  'dominant 7': 'Dominantseptakkord',
  'major 7': 'großer Septakkord',
  'minor 7': 'Moll-Septakkord',
  'major 6': 'Sextakkord',
  'minor 2nd': 'kleine Sekunde',
  'major 2nd': 'große Sekunde',
  'minor 3rd': 'kleine Terz',
  'minor 3rds': 'kleine Terzen',
  'major 3rd': 'große Terz',
  'major 3rds': 'große Terzen',
  'perfect 4th': 'reine Quarte',
  'perfect 5th': 'reine Quinte',
  'minor 6th': 'kleine Sexte',
  'major 6th': 'große Sexte',
  'minor 7th': 'kleine Septime',
  'major 7th': 'große Septime',
  perfect: 'rein',
  tritone: 'Tritonus',
  octave: 'Oktave',
  octaves: 'Oktaven',
  '2nd': 'Sekunde',
  '2nds': 'Sekunden',
  '3rd': 'Terz',
  '3rds': 'Terzen',
  '4th': 'Quarte',
  '4ths': 'Quarten',
  '5th': 'Quinte',
  '5ths': 'Quinten',
  '6th': 'Sexte',
  '6ths': 'Sexten',
  '7th': 'Septime',
  '7ths': 'Septimen',
  '7th note': '7th note',
  '7th chord': 'Septakkord',
  '7th chords': 'Septakkorde',
  '7th-chord': 'Septakkord',
  '7th type': 'Septakkord-Typ',
  '7th chord type': 'Septakkord-Typ',
  '6 chord': 'Sextakkord',
  '6 chords': 'Sextakkorde',
  interval: 'Intervall',
  intervals: 'Intervalle',
  'major chord': 'Durakkord',
  'major chords': 'Durakkorde',
  'minor chord': 'Mollakkord',
  'minor chords': 'Mollakkorde',
  'diminished chord': 'verminderter Akkord',
  'major triad': 'Durdreiklang',
  'minor triad': 'Molldreiklang',
  triad: 'Dreiklang',
  triads: 'Dreiklänge',
  'chord building': 'Akkordaufbau',
  'chord type': 'Akkordtyp',
  'chord types': 'Akkordtypen',
  'chord shape': 'Akkordgriff',
  'chord shapes': 'Akkordgriffe',
  'barre chord': 'Barré-Akkord',
  'barre chords': 'Barré-Akkorde',
  chord: 'Akkord',
  chords: 'Akkorde',
  'major scale': 'Durtonleiter',
  'scale degree': 'Tonleiterstufe',
  'scale degrees': 'Tonleiterstufen',
  'scale notes': 'Tonleitertöne',
  scale: 'Tonleiter',
  scales: 'Tonleitern',
  degree: 'Stufe',
  degrees: 'Stufen',
  'major key': 'Durtonart',
  'major keys': 'Durtonarten',
  'key change': 'Tonartwechsel',
  'key changes': 'Tonartwechsel',
  key: 'Tonart',
  keys: 'Tonarten',
  'roman numeral': 'römische Ziffer',
  'roman numerals': 'römische Ziffern',
  numeral: 'Stufe',
  numerals: 'Stufen',
  'root string': 'Grundtonsaite',
  'root strings': 'Grundtonsaiten',
  root: 'Grundton',
  roots: 'Grundtöne',
  'half step': 'Halbton',
  'half steps': 'Halbtöne',
  'whole step': 'Ganzton',
  'whole steps': 'Ganztöne',
  'natural note': 'Stammton',
  'natural notes': 'Stammtöne',
  sharp: 'Kreuz',
  sharps: 'Kreuze',
  flat: 'b',
  flats: 'b',
  progression: 'Akkordfolge',
  progressions: 'Akkordfolgen',
  transposing: 'Transponieren',
  transpose: 'transponieren',
  dominant: 'Dominante',
  diminished: 'vermindert',
  major: 'Dur',
  minor: 'Moll',
};

const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const WORDS = new RegExp(
  `(?<![\\p{L}\\p{N}])(${Object.keys(TERMS).sort((a, b) => b.length - a.length).map(esc).join('|')})(?![\\p{L}\\p{N}])`,
  'giu'
);
// "C major" → "C-Dur", "A minor" → "a-Moll" (German writes minor keys in lower case).
// Not before a chord word, where "A major triad" means "a major triad".
const NOTE_KEY = /(?<![\p{L}\p{N}])([A-G][♯♭]?) (major|minor)(?! (?:chord|triad|3rd|2nd|6th|7th|key|scale|6|7))(?![\p{L}\p{N}])/gu;

// "I chord" → "I-Akkord"
const NUMERAL_CHORD = /(?<![\p{L}\p{N}])(I|ii|iii|IV|V|vi|vii°) chords?(?![\p{L}\p{N}])/gu;
// "a Akkord" → "an Akkord"
const ARTICLE = /(?<![\p{L}\p{N}])a (?=(?:Akkord|Intervall|Oktav))/gu;

// German adjectives (kleine, große …) get a capital only where the English word had one
// at the start of a sentence: "Major 3rd: …" → "Große Terz: …", "the Roman numerals" → "the römische Ziffern".
function fixCase(src, out, offset, text) {
  if (!/^\p{Lu}/u.test(src) || !/^\p{Ll}/u.test(out) || out === 'b') return out;
  return /(^|[.!?:]\s+)$/.test(text.slice(0, offset)) ? out[0].toUpperCase() + out.slice(1) : out;
}

export function germanTerms(text) {
  return text
    .replace(NOTE_KEY, (_, note, q) => (q === 'major' ? `${note}-Dur` : `${note.toLowerCase()}-Moll`))
    .replace(NUMERAL_CHORD, (m, n) => `${n}-Akkord${m.endsWith('s') ? 'e' : ''}`)
    .replace(WORDS, (m, _g, offset, str) => fixCase(m, TERMS[m.toLowerCase()], offset, str))
    .replace(ARTICLE, 'an ');
}

const SKIP = 'svg, script, style, [data-no-terms]';
const original = new WeakMap(); // text node → English text, to switch back without a re-render
const shown = new WeakMap(); // text node → German text we set

function translate(node) {
  if (node.nodeType === Node.TEXT_NODE) {
    if (node.parentElement?.closest(SKIP)) return;
    if (shown.get(node) === node.nodeValue) return;
    const t = germanTerms(node.nodeValue);
    if (t === node.nodeValue) return;
    original.set(node, node.nodeValue);
    shown.set(node, t);
    node.nodeValue = t;
    return;
  }
  if (node.nodeType !== Node.ELEMENT_NODE || node.closest(SKIP)) return;
  textNodes(node).forEach(translate);
}

function textNodes(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const out = [];
  while (walker.nextNode()) out.push(walker.currentNode);
  return out;
}

let observer = null;

// Turn German terms on or off for everything inside `root`, including later changes.
export function setGermanTerms(root, on) {
  observer?.disconnect();
  observer = null;
  if (!on) {
    for (const n of textNodes(root)) {
      if (original.has(n) && shown.get(n) === n.nodeValue) n.nodeValue = original.get(n);
      original.delete(n);
      shown.delete(n);
    }
    return;
  }
  translate(root);
  observer = new MutationObserver(list => {
    for (const m of list) {
      if (m.type === 'characterData') translate(m.target);
      else m.addedNodes.forEach(translate);
    }
  });
  observer.observe(root, { childList: true, subtree: true, characterData: true });
}
