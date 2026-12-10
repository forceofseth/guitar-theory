// Progress and preferences saved in the browser (localStorage), with safe fallbacks.
const KEY = 'guitar-theory-v1';
let mem = {};

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return mem;
  }
}
function save(data) {
  mem = data;
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    /* storage unavailable: keep in memory */
  }
}

export function getPref(name, fallback) {
  const d = load();
  return d.prefs?.[name] ?? fallback;
}
export function setPref(name, value) {
  const d = load();
  d.prefs = { ...(d.prefs || {}), [name]: value };
  save(d);
}

const WINDOW = 20;
export function record(topicId, correct) {
  const d = load();
  d.progress = d.progress || {};
  const arr = d.progress[topicId] || [];
  arr.push(correct ? 1 : 0);
  d.progress[topicId] = arr.slice(-WINDOW);
  save(d);
}

// Mastery: share of correct answers in the last 20, scaled down until 20 answers exist
export function mastery(topicId) {
  const arr = load().progress?.[topicId] || [];
  if (!arr.length) return { pct: 0, answered: 0 };
  const correct = arr.reduce((a, b) => a + b, 0);
  return { pct: Math.round((correct / WINDOW) * 100), answered: arr.length };
}

export function resetAll() {
  save({});
}
