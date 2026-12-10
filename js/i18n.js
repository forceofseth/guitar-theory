// Site language: English or German. Every user-facing string goes through t(en, de).
// Write note names with English letters (B, B♭, F♯m7); notenames.js shows German names (H, B, Fism7) in German.
import { getPref, setPref } from './store.js';

// Earlier versions had a German-terms switch; carry that choice over.
let current = getPref('lang', getPref('terms', 'en') === 'de' ? 'de' : 'en');

export const lang = () => current;
export const isDe = () => current === 'de';

export function setLang(l) {
  current = l === 'de' ? 'de' : 'en';
  setPref('lang', current);
  if (typeof document !== 'undefined') document.documentElement.lang = current;
}

// Pick the string for the current language.
export const t = (en, de) => (current === 'de' ? de : en);
