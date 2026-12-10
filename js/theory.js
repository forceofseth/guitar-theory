// Core music theory helpers: note spelling, scales, chords, keys, fretboard.

export const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const LETTER_PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

export const SHARP_NAMES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
export const FLAT_NAMES = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];

// Keys a guitarist meets most, in a friendly order
export const KEYS = ['C', 'G', 'D', 'A', 'E', 'B', 'F♯', 'F', 'B♭', 'E♭', 'A♭', 'D♭'];
export const COMMON_KEYS = ['C', 'G', 'D', 'A', 'E', 'F'];

export function pc(name) {
  let p = LETTER_PC[name[0]];
  for (const ch of name.slice(1)) {
    if (ch === '♯' || ch === '#') p += 1;
    else if (ch === '♭' || ch === 'b') p -= 1;
    else if (ch === '𝄪') p += 2;
    else if (ch === '𝄫') p -= 2;
  }
  return ((p % 12) + 12) % 12;
}

// Name for a pitch class when there is no key context (sharps, plus flat alias)
export function plainName(p, withAlias = false) {
  p = ((p % 12) + 12) % 12;
  const s = SHARP_NAMES[p];
  const f = FLAT_NAMES[p];
  return withAlias && s !== f ? `${s}/${f}` : s;
}

// Spell the note `semis` above `root`, using the letter `steps` letters above.
export function spell(root, semis, steps) {
  const li = LETTERS.indexOf(root[0]);
  const letter = LETTERS[(li + steps) % 7];
  const target = (pc(root) + semis) % 12;
  let diff = (target - LETTER_PC[letter] + 12) % 12;
  if (diff > 6) diff -= 12;
  const acc = { 0: '', 1: '♯', 2: '𝄪', '-1': '♭', '-2': '𝄫' }[diff] ?? '';
  return letter + acc;
}

// nameDe / feelDe / labelDe: German names, used through t() from i18n.js
export const INTERVALS = [
  { semis: 0, short: '1', name: 'Root (unison)', steps: 0, feel: 'home', nameDe: 'Grundton (Prime)', feelDe: 'Zuhause' },
  { semis: 1, short: '♭2', name: 'Minor 2nd', steps: 1, feel: 'very tense', nameDe: 'Kleine Sekunde', feelDe: 'sehr spannungsvoll' },
  { semis: 2, short: '2', name: 'Major 2nd', steps: 1, feel: 'open, mild', nameDe: 'Große Sekunde', feelDe: 'offen, mild' },
  { semis: 3, short: '♭3', name: 'Minor 3rd', steps: 2, feel: 'sad, soft', nameDe: 'Kleine Terz', feelDe: 'traurig, weich' },
  { semis: 4, short: '3', name: 'Major 3rd', steps: 2, feel: 'bright, happy', nameDe: 'Große Terz', feelDe: 'hell, fröhlich' },
  { semis: 5, short: '4', name: 'Perfect 4th', steps: 3, feel: 'open, strong', nameDe: 'Reine Quarte', feelDe: 'offen, kräftig' },
  { semis: 6, short: '♯4/♭5', name: 'Tritone', steps: 4, feel: 'very tense', nameDe: 'Tritonus', feelDe: 'sehr spannungsvoll' },
  { semis: 7, short: '5', name: 'Perfect 5th', steps: 4, feel: 'stable, strong', nameDe: 'Reine Quinte', feelDe: 'stabil, kräftig' },
  { semis: 8, short: '♭6', name: 'Minor 6th', steps: 5, feel: 'dark, yearning', nameDe: 'Kleine Sexte', feelDe: 'dunkel, sehnsüchtig' },
  { semis: 9, short: '6', name: 'Major 6th', steps: 5, feel: 'sweet, warm', nameDe: 'Große Sexte', feelDe: 'süß, warm' },
  { semis: 10, short: '♭7', name: 'Minor 7th', steps: 6, feel: 'bluesy', nameDe: 'Kleine Septime', feelDe: 'bluesig' },
  { semis: 11, short: 'maj7', name: 'Major 7th', steps: 6, feel: 'dreamy, tense', nameDe: 'Große Septime', feelDe: 'verträumt, spannungsvoll' },
  { semis: 12, short: '8', name: 'Octave', steps: 7, feel: 'same note, higher', nameDe: 'Oktave', feelDe: 'gleicher Ton, höher' },
];

export function intervalNote(root, iv) {
  return spell(root, iv.semis % 12, iv.steps % 7);
}

export const MAJOR_STEPS = [2, 2, 1, 2, 2, 2, 1];
export const MAJOR_SEMIS = [0, 2, 4, 5, 7, 9, 11];

export function majorScale(root) {
  return MAJOR_SEMIS.map((s, i) => spell(root, s, i));
}

export const CHORD_TYPES = {
  maj: { label: 'Major', labelDe: 'Dur', suffix: '', semis: [0, 4, 7], steps: [0, 2, 4], degrees: ['1', '3', '5'] },
  m: { label: 'Minor', labelDe: 'Moll', suffix: 'm', semis: [0, 3, 7], steps: [0, 2, 4], degrees: ['1', '♭3', '5'] },
  dim: { label: 'Diminished', labelDe: 'Vermindert', suffix: '°', semis: [0, 3, 6], steps: [0, 2, 4], degrees: ['1', '♭3', '♭5'] },
  7: { label: 'Dominant 7', labelDe: 'Dominantseptakkord', suffix: '7', semis: [0, 4, 7, 10], steps: [0, 2, 4, 6], degrees: ['1', '3', '5', '♭7'] },
  maj7: { label: 'Major 7', labelDe: 'Großer Durseptakkord', suffix: 'maj7', semis: [0, 4, 7, 11], steps: [0, 2, 4, 6], degrees: ['1', '3', '5', 'maj7'] },
  m7: { label: 'Minor 7', labelDe: 'Kleiner Mollseptakkord', suffix: 'm7', semis: [0, 3, 7, 10], steps: [0, 2, 4, 6], degrees: ['1', '♭3', '5', '♭7'] },
  6: { label: 'Major 6', labelDe: 'Dur mit Sexte', suffix: '6', semis: [0, 4, 7, 9], steps: [0, 2, 4, 5], degrees: ['1', '3', '5', '6'] },
  aug: { label: 'Augmented', labelDe: 'Übermäßig', suffix: '+', semis: [0, 4, 8], steps: [0, 2, 4], degrees: ['1', '3', '♯5'] },
  5: { label: 'Power chord', labelDe: 'Powerchord', suffix: '5', semis: [0, 7], steps: [0, 4], degrees: ['1', '5'] },
  sus2: { label: 'Sus2', labelDe: 'Sus2', suffix: 'sus2', semis: [0, 2, 7], steps: [0, 1, 4], degrees: ['1', '2', '5'] },
  sus4: { label: 'Sus4', labelDe: 'Sus4', suffix: 'sus4', semis: [0, 5, 7], steps: [0, 3, 4], degrees: ['1', '4', '5'] },
  add9: { label: 'Add9', labelDe: 'Add9', suffix: 'add9', semis: [0, 4, 7, 14], steps: [0, 2, 4, 8], degrees: ['1', '3', '5', '9'] },
  9: { label: 'Dominant 9', labelDe: 'Dominantnonenakkord', suffix: '9', semis: [0, 4, 7, 10, 14], steps: [0, 2, 4, 6, 8], degrees: ['1', '3', '5', '♭7', '9'] },
  dim7: { label: 'Diminished 7', labelDe: 'Verminderter Septakkord', suffix: '°7', semis: [0, 3, 6, 9], steps: [0, 2, 4, 6], degrees: ['1', '♭3', '♭5', '𝄫7'] },
  mMaj7: { label: 'Minor-major 7', labelDe: 'Moll mit großer Septime', suffix: 'm(maj7)', semis: [0, 3, 7, 11], steps: [0, 2, 4, 6], degrees: ['1', '♭3', '5', 'maj7'] },
  m7b5: { label: 'Half-diminished', labelDe: 'Halbvermindert', suffix: 'm7♭5', semis: [0, 3, 6, 10], steps: [0, 2, 4, 6], degrees: ['1', '♭3', '♭5', '♭7'] },
};

// Display order for chord types (object key order puts the numeric keys 5, 6, 7, 9 first).
export const CHORD_ORDER = ['maj', 'm', 'dim', 'aug', '5', 'sus2', 'sus4', '7', 'maj7', 'm7', '6', 'add9', '9', 'm7b5', 'dim7', 'mMaj7'];
// The chord types taught first (topic 4, part 1); the rest are in "More chords".
export const BASIC_CHORDS = ['maj', 'm', 'dim', '7', 'maj7', 'm7', '6', 'm7b5'];

export function chordNotes(root, type) {
  const t = CHORD_TYPES[type];
  return t.semis.map((s, i) => spell(root, s, t.steps[i]));
}

export const NUMERALS = ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'];
export const TRIAD_QUALITY = ['maj', 'm', 'm', 'maj', 'maj', 'm', 'dim'];
export const SEVENTH_QUALITY = ['maj7', 'm7', 'm7', 'maj7', '7', 'm7', 'm7b5'];

export function keyChords(key) {
  const scale = majorScale(key);
  return scale.map((root, i) => ({
    numeral: NUMERALS[i],
    root,
    triad: root + CHORD_TYPES[TRIAD_QUALITY[i]].suffix,
    triadType: TRIAD_QUALITY[i],
    seventh: root + CHORD_TYPES[SEVENTH_QUALITY[i]].suffix,
    seventhType: SEVENTH_QUALITY[i],
  }));
}

// Minor scales and minor keys. Numerals are counted from the minor key's own root.
export const MINOR_SEMIS = [0, 2, 3, 5, 7, 8, 10]; // natural minor (Aeolian)
export const HARMONIC_MINOR_SEMIS = [0, 2, 3, 5, 7, 8, 11];
export const MELODIC_MINOR_SEMIS = [0, 2, 3, 5, 7, 9, 11]; // ascending form
export const MINOR_KEYS = ['A', 'E', 'B', 'F♯', 'C♯', 'G♯', 'D♯', 'D', 'G', 'C', 'F', 'B♭'];
export const MINOR_NUMERALS = ['i', 'ii°', 'III', 'iv', 'v', 'VI', 'VII'];
export const MINOR_TRIAD_QUALITY = ['m', 'dim', 'maj', 'm', 'm', 'maj', 'maj'];
export const MINOR_SEVENTH_QUALITY = ['m7', 'm7b5', 'maj7', 'm7', 'm7', 'maj7', '7'];

export function minorScale(root, semis = MINOR_SEMIS) {
  return semis.map((s, i) => spell(root, s, i));
}

// Chords of a minor key. harmonicV: the v chord becomes major V (and V7), as in harmonic minor.
export function minorKeyChords(key, harmonicV = false) {
  const scale = minorScale(key);
  return scale.map((root, i) => {
    const major5 = harmonicV && i === 4;
    const triadType = major5 ? 'maj' : MINOR_TRIAD_QUALITY[i];
    const seventhType = major5 ? '7' : MINOR_SEVENTH_QUALITY[i];
    return {
      numeral: major5 ? 'V' : MINOR_NUMERALS[i],
      root,
      triad: root + CHORD_TYPES[triadType].suffix,
      triadType,
      seventh: root + CHORD_TYPES[seventhType].suffix,
      seventhType,
    };
  });
}

export function relativeMinor(majorKey) {
  return spell(majorKey, 9, 5);
}
export function relativeMajor(minorKey) {
  return spell(minorKey, 3, 2);
}

export function chordForNumeral(key, numeral) {
  const i = NUMERALS.indexOf(numeral);
  return keyChords(key)[i].triad;
}

// Fretboard: string 0 = low E ... 5 = high E (MIDI numbers for sound)
export const STRINGS = [
  { name: 'E', label: 'Low E', labelDe: 'Tiefe E', midi: 40 },
  { name: 'A', label: 'A', labelDe: 'A', midi: 45 },
  { name: 'D', label: 'D', labelDe: 'D', midi: 50 },
  { name: 'G', label: 'G', labelDe: 'G', midi: 55 },
  { name: 'B', label: 'B', labelDe: 'B', midi: 59 },
  { name: 'E', label: 'High E', labelDe: 'Hohe E', midi: 64 },
];

export function fretPc(string, fret) {
  return (STRINGS[string].midi + fret) % 12;
}
export function fretMidi(string, fret) {
  return STRINGS[string].midi + fret;
}

export function isNatural(p) {
  return !SHARP_NAMES[p].includes('♯');
}

// Fret where a pitch class sits on a string (0-11)
export function fretOf(string, p) {
  return (((p - STRINGS[string].midi) % 12) + 12) % 12;
}

// Root fret on low E for scale pattern 1 (root under the middle finger, needs a fret below)
export function pattern1RootFret(key) {
  let f = fretOf(0, pc(key));
  if (f === 0) f = 12;
  return f;
}

// All scale notes within frets r-1 .. r+2 on every string
export function pattern1(key) {
  const r = pattern1RootFret(key);
  const scale = MAJOR_SEMIS;
  const rootPc = pc(key);
  const dots = [];
  for (let s = 0; s < 6; s++) {
    for (let f = r - 1; f <= r + 2; f++) {
      const rel = (fretPc(s, f) - rootPc + 12) % 12;
      const deg = scale.indexOf(rel);
      if (deg >= 0) dots.push({ string: s, fret: f, degree: deg + 1, finger: f - r + 2 });
    }
  }
  return { rootFret: r, dots };
}

// The five major scale patterns, transcribed in G from the lesson sheet
// "The Major Scale – 5 Patterns" (anyonecanplayguitar.co.uk). Frets per string, low E .. high E.
// Pattern 1 also has F♯ on low E fret 2, as pattern1() does (the sheet leaves it out).
const PATTERNS_IN_G = {
  1: [[2, 3, 5], [2, 3, 5], [2, 4, 5], [2, 4, 5], [3, 5], [2, 3, 5]],
  2: [[5, 7, 8], [5, 7], [4, 5, 7], [4, 5, 7], [5, 7, 8], [5, 7, 8]],
  3: [[7, 8, 10], [7, 9, 10], [7, 9, 10], [7, 9], [7, 8, 10], [7, 8, 10]],
  4: [[10, 12], [9, 10, 12], [9, 10, 12], [9, 11, 12], [10, 12, 13], [10, 12]],
  5: [[12, 14, 15], [12, 14, 15], [12, 14], [11, 12, 14], [12, 13, 15], [12, 14, 15]],
};
// CAGED: the open chord shape each pattern surrounds, and the strings that carry its roots
export const PATTERN_SHAPES = { 1: 'E', 2: 'D', 3: 'C', 4: 'A', 5: 'G' };
export const PATTERN_ROOT_STRINGS = { 1: [0, 2, 5], 2: [2, 4], 3: [1, 4], 4: [1, 3], 5: [0, 3, 5] };

// Pattern n (1-5) of a major key, in the lowest position with no negative frets (always within 0-15).
// dots: {string, fret, degree, finger?}; finger only for pattern 1 (same as pattern1()).
export function majorPattern(key, n) {
  const shape = PATTERNS_IN_G[n];
  const low = Math.min(...shape.flat());
  let d = (pc(key) - pc('G') + 12) % 12;
  while (low + d - 12 >= 0) d -= 12;
  while (low + d < 0) d += 12;
  const rootPc = pc(key);
  const r = 3 + d; // root fret on low E for pattern 1 in this octave
  const dots = [];
  shape.forEach((frets, s) => {
    for (const f0 of frets) {
      const fret = f0 + d;
      const degree = MAJOR_SEMIS.indexOf((fretPc(s, fret) - rootPc + 12) % 12) + 1;
      const dot = { string: s, fret, degree };
      if (n === 1) dot.finger = fret - r + 2;
      dots.push(dot);
    }
  });
  const fretsUsed = dots.map(x => x.fret);
  return { n, from: Math.min(...fretsUsed), to: Math.max(...fretsUsed), dots };
}

// Capo suggestion: open-friendly shape keys
const SHAPE_KEYS = ['C', 'G', 'D', 'A', 'E'];
export function capoOptions(target) {
  const t = pc(target);
  return SHAPE_KEYS.map(shape => ({ shape, capo: (t - pc(shape) + 12) % 12 }))
    .filter(o => o.capo <= 7)
    .sort((a, b) => a.capo - b.capo);
}

// Utility
export function rand(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}
export function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export function randInt(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1));
}
