// App shell: routing, home screen, topic pages with Read / Learn modes.
import fretboardTopic from './topics/fretboard.js';
import intervals from './topics/intervals.js';
import scale from './topics/scale.js';
import chords from './topics/chords.js';
import keys from './topics/keys.js';
import minor from './topics/minor.js';
import transpose from './topics/transpose.js';
import rhythm from './topics/rhythm.js';
import { mountQuiz } from './quiz.js';
import { getPref, setPref } from './store.js';
import { rand } from './theory.js';
import { t as tr, lang, setLang, isDe } from './i18n.js';
import { setGermanNotes } from './notenames.js';

const TOPICS = [fretboardTopic, intervals, scale, chords, keys, minor, transpose, rhythm];

// Planned topics, shown as a list on the home screen (details in ROADMAP.md)
const LATER = () => [
  tr('Pentatonic scales & blues', 'Pentatonik & Blues'),
  tr('Circle of 5ths', 'Quintenzirkel'),
  tr('Arpeggios', 'Arpeggien'),
  tr('Modes', 'Modi (Kirchentonarten)'),
  tr('Modulation & substitution', 'Modulation & Substitution'),
  tr('Chord ear training', 'Gehörbildung für Akkorde'),
  tr('Reading notation', 'Noten lesen'),
];
const app = document.getElementById('app');
const byId = id => TOPICS.find(t => t.id === id);

// Language (English/German) and theme (light/dark) switches, shown on every page.
// The theme is set before first paint by a script in index.html.
function themeLabel(light) {
  return light ? tr('Switch to dark mode', 'Zum dunklen Modus wechseln') : tr('Switch to light mode', 'Zum hellen Modus wechseln');
}
function controls() {
  const light = document.documentElement.dataset.theme === 'light';
  return `<div class="controls">
<div class="seg mini" role="group" aria-label="${tr('Language', 'Sprache')}">${[['en', 'EN'], ['de', 'DE']].map(([v, l]) => `<button data-lang="${v}" lang="${v}" class="${v === lang() ? 'active' : ''}" aria-pressed="${v === lang()}">${l}</button>`).join('')}</div>
<button class="icon-btn" data-theme-toggle aria-label="${themeLabel(light)}">${light ? '☾' : '☀︎'}</button>
</div>`;
}

function setTheme(t) {
  document.documentElement.dataset.theme = t;
  document.querySelector('meta[name="theme-color"]').content = t === 'light' ? '#f6f4f0' : '#101216';
}

// Delegated, so the controls work after every re-render.
app.addEventListener('click', e => {
  const langBtn = e.target.closest('[data-lang]');
  if (langBtn && langBtn.dataset.lang !== lang()) {
    setLang(langBtn.dataset.lang);
    setGermanNotes(app, isDe());
    const y = window.scrollY;
    render();
    window.scrollTo(0, y);
    return;
  }
  const themeBtn = e.target.closest('[data-theme-toggle]');
  if (themeBtn) {
    const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
    setPref('theme', next);
    setTheme(next);
    app.querySelectorAll('[data-theme-toggle]').forEach(b => {
      b.textContent = next === 'light' ? '☾' : '☀︎';
      b.setAttribute('aria-label', themeLabel(next === 'light'));
    });
  }
});

function topbar(title, extra = '') {
  return `<header class="topbar"><div class="topbar-inner"><div class="topbar-row"><button class="back" onclick="location.hash='#/'" aria-label="${tr('Topics', 'Themen')}">‹</button><div class="topbar-title">${title}</div>${controls()}</div>${extra}</div></header>`;
}

function home() {
  document.title = tr('Guitar Theory', 'Gitarrentheorie');
  app.innerHTML = `<main>
<div class="home-controls">${controls()}</div>
<div class="hero"><h1>${tr('Guitar Theory', 'Gitarrentheorie')}</h1><p>${tr('Read the theory, then switch to Learn mode to practise it. Work through the topics in order.', 'Lies die Theorie und übe sie dann im Modus „Üben“. Arbeite die Themen der Reihe nach durch.')}</p></div>
<div class="topic-list">${TOPICS.map((t, i) => `<a class="topic-card" href="#/t/${t.id}"><div class="topic-num">${i + 1}</div><div class="topic-body"><div class="topic-title">${t.title}</div><div class="topic-blurb">${t.blurb}</div></div></a>`).join('')}</div>
<a class="btn block mixed" href="#/mixed">🎲 ${tr('Mixed quiz (all topics)', 'Gemischtes Quiz (alle Themen)')}</a>
<section class="later"><h2>${tr('Later', 'Später')}</h2><ul>${LATER().map(x => `<li>${x}</li>`).join('')}</ul></section>
</main>`;
}

function topic(t) {
  const idx = TOPICS.indexOf(t);
  let mode = getPref(`mode:${t.id}`, 'read');
  let tab = getPref(`tab:${t.id}`, 'explore');
  document.title = `${t.title} · ${tr('Guitar Theory', 'Gitarrentheorie')}`;

  const render = () => {
    const seg = `<div class="seg" id="mode"><button data-m="read" class="${mode === 'read' ? 'active' : ''}">📖 ${tr('Read', 'Lesen')}</button><button data-m="learn" class="${mode === 'learn' ? 'active' : ''}">🎯 ${tr('Learn', 'Üben')}</button></div>`;
    app.innerHTML = `${topbar(`${idx + 1}. ${t.title}`, seg)}<main id="body"></main>`;
    const body = document.getElementById('body');
    if (mode === 'read') {
      const prev = TOPICS[idx - 1];
      const next = TOPICS[idx + 1];
      body.innerHTML = `<div class="read">${t.read()}</div>
<div class="row" style="margin-top:24px"><button class="btn block" id="golearn">🎯 ${tr('Practise this topic', 'Dieses Thema üben')}</button></div>
<div class="read-nav">${prev ? `<a class="btn secondary" href="#/t/${prev.id}">‹ ${prev.title}</a>` : ''}${next ? `<a class="btn secondary" href="#/t/${next.id}">${next.title} ›</a>` : ''}</div>`;
      body.querySelector('#golearn').onclick = () => setMode('learn');
    } else {
      body.innerHTML = `<div class="seg small" id="tab"><button data-t="explore" class="${tab === 'explore' ? 'active' : ''}">${tr('Explore', 'Entdecken')}</button><button data-t="quiz" class="${tab === 'quiz' ? 'active' : ''}">Quiz</button></div><div id="learn"></div>`;
      const learn = body.querySelector('#learn');
      if (tab === 'explore') t.explore(learn);
      else mountQuiz(learn, () => rand(t.questions)());
      body.querySelectorAll('#tab [data-t]').forEach(b => (b.onclick = () => { tab = b.dataset.t; setPref(`tab:${t.id}`, tab); render(); }));
    }
    app.querySelectorAll('#mode [data-m]').forEach(b => (b.onclick = () => setMode(b.dataset.m)));
  };
  const setMode = m => {
    mode = m;
    setPref(`mode:${t.id}`, m);
    render();
    window.scrollTo(0, 0);
  };
  render();
}

function mixed() {
  document.title = `${tr('Mixed quiz', 'Gemischtes Quiz')} · ${tr('Guitar Theory', 'Gitarrentheorie')}`;
  app.innerHTML = `${topbar(`🎲 ${tr('Mixed quiz', 'Gemischtes Quiz')}`)}<main><p class="muted small" style="margin-top:14px">${tr('Questions from all topics.', 'Fragen aus allen Themen.')}</p><div id="learn"></div></main>`;
  mountQuiz(document.getElementById('learn'), () => {
    const t = rand(TOPICS);
    const q = rand(t.questions)();
    q.prompt = `<span class="tag" style="margin-bottom:6px">${t.title}</span><br>${q.prompt}`;
    return q;
  });
}

// Draw the page for the current URL.
function render() {
  const h = location.hash || '#/';
  const m = h.match(/^#\/t\/([\w-]+)/);
  if (m && byId(m[1])) topic(byId(m[1]));
  else if (h.startsWith('#/mixed')) mixed();
  else home();
}

function route() {
  render();
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', route);
setLang(lang());
setGermanNotes(app, isDe()); // German note names (H, B, Fis …) in the German version
route();

// Offline support when served over https (e.g. GitHub Pages)
if ('serviceWorker' in navigator && location.protocol === 'https:' && location.hostname.endsWith('github.io')) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
