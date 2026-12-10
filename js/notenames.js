// German note names for the German version: B → H, B♭ → B, F♯ → Fis, E♭ → Es, D♭ → Des …
// Content is written with English letters; germanNotes() converts note and chord-symbol tokens
// for display, and setGermanNotes() applies it to everything rendered into the app (incl. SVG).

const ACC = '(𝄪|♯♯|♯|𝄫|♭♭|♭)?';

// German name for a letter plus accidental, e.g. ('B', '♭') → 'B', ('F', '♯') → 'Fis'.
export function germanNote(letter, acc = '') {
  const L = letter.toUpperCase() === 'B' ? 'H' : letter.toUpperCase();
  const sharps = acc === '𝄪' || acc === '♯♯' ? 2 : acc === '♯' ? 1 : 0;
  const flats = acc === '𝄫' || acc === '♭♭' ? 2 : acc === '♭' ? 1 : 0;
  let name;
  if (sharps) name = L + 'is'.repeat(sharps);
  else if (flats === 1) name = { H: 'B', E: 'Es', A: 'As' }[L] || L + 'es';
  else if (flats === 2) name = { H: 'Heses', E: 'Eses', A: 'Ases' }[L] || L + 'eses';
  else name = L;
  return letter === letter.toLowerCase() ? name.toLowerCase() : name;
}

// A note or chord root: a capital letter A–G (+ accidental) standing alone or followed by a chord
// suffix (m, maj, dim, aug, sus, add, digits, °, +, /, -). Words like "Bund" or "Am Ende" are left alone:
// only B and accidentals change, and they must not be followed by another letter (except chord suffixes).
const ROOT = new RegExp(`(?<![\\p{L}\\p{N}])(?<!z\\.\\s?)([A-G])${ACC}(?=$|[^\\p{L}]|m(?!\\p{Ll}{3})|maj|dim|aug|sus|add)`, 'gu');
// Minor keys are written in lower case in German: "f♯-Moll" → "fis-Moll", "b-Moll" → "h-Moll".
const MINOR_KEY = new RegExp(`(?<![\\p{L}\\p{N}])([a-g])${ACC}(?=-Moll)`, 'gu');

export function germanNotes(text) {
  return text.replace(MINOR_KEY, (_, l, a) => germanNote(l, a || '')).replace(ROOT, (_, l, a) => germanNote(l, a || ''));
}

// Text already converted, so a node is never converted twice (B♭ → B must not become H).
// Our own change of nodeValue triggers the observer again; this map makes that a no-op.
const done = new WeakMap();

function convert(node) {
  if (node.nodeType === Node.TEXT_NODE) {
    if (done.get(node) === node.nodeValue) return;
    if (node.parentElement?.closest('script, style, [data-no-notes]')) return;
    const v = germanNotes(node.nodeValue);
    done.set(node, v);
    if (v !== node.nodeValue) node.nodeValue = v;
    return;
  }
  if (node.nodeType !== Node.ELEMENT_NODE || node.closest('[data-no-notes]')) return;
  const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
  const texts = [];
  while (walker.nextNode()) texts.push(walker.currentNode);
  texts.forEach(convert);
}

let observer = null;

// Turn German note names on or off for `root` and everything later rendered into it.
// Switching off only stops converting; the caller re-renders the page in English.
export function setGermanNotes(root, on) {
  observer?.disconnect();
  observer = null;
  if (!on) return;
  convert(root);
  observer = new MutationObserver(list => {
    for (const m of list) {
      if (m.type === 'characterData') convert(m.target);
      else m.addedNodes.forEach(convert);
    }
  });
  observer.observe(root, { childList: true, subtree: true, characterData: true });
}
