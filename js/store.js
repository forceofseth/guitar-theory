// Preferences saved in the browser (localStorage), with safe fallbacks.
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
