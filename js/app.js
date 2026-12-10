// App shell: routing, home screen, topic pages with Read / Learn modes.
import fretboardTopic from './topics/fretboard.js';
import intervals from './topics/intervals.js';
import scale from './topics/scale.js';
import chords from './topics/chords.js';
import keys from './topics/keys.js';
import transpose from './topics/transpose.js';
import { mountQuiz } from './quiz.js';
import { getPref, setPref, mastery, resetAll } from './store.js';
import { rand } from './theory.js';

const TOPICS = [fretboardTopic, intervals, scale, chords, keys, transpose];
const app = document.getElementById('app');
const byId = id => TOPICS.find(t => t.id === id);

function topbar(title, extra = '') {
  return `<header class="topbar"><div class="topbar-inner"><div class="topbar-row"><button class="back" onclick="location.hash='#/'">‹ Topics</button><div class="topbar-title">${title}</div></div>${extra}</div></header>`;
}

function home() {
  document.title = 'Guitar Theory';
  app.innerHTML = `<main>
<div class="hero"><h1>Guitar Theory</h1><p>Read the theory, then switch to Learn mode to practise it. Work through the topics in order.</p></div>
<div class="topic-list">${TOPICS.map((t, i) => {
    const m = mastery(t.id);
    return `<a class="topic-card" href="#/t/${t.id}"><div class="topic-num">${i + 1}</div><div class="topic-body"><div class="topic-title">${t.title}</div><div class="topic-blurb">${t.blurb}</div><div class="bar"><span style="width:${m.pct}%"></span></div><div class="bar-label">${m.answered ? `${m.pct}% mastered` : 'Not started'}</div></div></a>`;
  }).join('')}</div>
<a class="btn block mixed" href="#/mixed">🎲 Mixed quiz (all topics)</a>
<div class="footer">Progress is saved on this device. <button class="reset" id="reset">Reset progress</button></div>
</main>`;
  document.getElementById('reset').onclick = () => {
    if (confirm('Reset all progress?')) {
      resetAll();
      home();
    }
  };
}

function topic(t) {
  const idx = TOPICS.indexOf(t);
  let mode = getPref(`mode:${t.id}`, 'read');
  let tab = getPref(`tab:${t.id}`, 'explore');
  document.title = `${t.title} · Guitar Theory`;

  const render = () => {
    const seg = `<div class="seg" id="mode"><button data-m="read" class="${mode === 'read' ? 'active' : ''}">📖 Read</button><button data-m="learn" class="${mode === 'learn' ? 'active' : ''}">🎯 Learn</button></div>`;
    app.innerHTML = `${topbar(`${idx + 1}. ${t.title}`, seg)}<main id="body"></main>`;
    const body = document.getElementById('body');
    if (mode === 'read') {
      const prev = TOPICS[idx - 1];
      const next = TOPICS[idx + 1];
      body.innerHTML = `<div class="read">${t.read()}</div>
<div class="row" style="margin-top:24px"><button class="btn block" id="golearn">🎯 Practise this topic</button></div>
<div class="read-nav">${prev ? `<a class="btn secondary" href="#/t/${prev.id}">‹ ${prev.title}</a>` : ''}${next ? `<a class="btn secondary" href="#/t/${next.id}">${next.title} ›</a>` : ''}</div>`;
      body.querySelector('#golearn').onclick = () => setMode('learn');
    } else {
      body.innerHTML = `<div class="seg small" id="tab"><button data-t="explore" class="${tab === 'explore' ? 'active' : ''}">Explore</button><button data-t="quiz" class="${tab === 'quiz' ? 'active' : ''}">Quiz</button></div><div id="learn"></div>`;
      const learn = body.querySelector('#learn');
      if (tab === 'explore') t.explore(learn);
      else mountQuiz(learn, () => ({ q: rand(t.questions)(), topicId: t.id }));
      body.querySelectorAll('[data-t]').forEach(b => (b.onclick = () => { tab = b.dataset.t; setPref(`tab:${t.id}`, tab); render(); }));
    }
    app.querySelectorAll('[data-m]').forEach(b => (b.onclick = () => setMode(b.dataset.m)));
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
  document.title = 'Mixed quiz · Guitar Theory';
  app.innerHTML = `${topbar('🎲 Mixed quiz')}<main><p class="muted small" style="margin-top:14px">Questions from all six topics. Every answer counts toward that topic's progress.</p><div id="learn"></div></main>`;
  mountQuiz(document.getElementById('learn'), () => {
    const t = rand(TOPICS);
    const q = rand(t.questions)();
    q.prompt = `<span class="tag" style="margin-bottom:6px">${t.title}</span><br>${q.prompt}`;
    return { q, topicId: t.id };
  });
}

function route() {
  const h = location.hash || '#/';
  const m = h.match(/^#\/t\/([\w-]+)/);
  if (m && byId(m[1])) topic(byId(m[1]));
  else if (h.startsWith('#/mixed')) mixed();
  else home();
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', route);
route();

// Offline support when served over https (e.g. GitHub Pages)
if ('serviceWorker' in navigator && location.protocol === 'https:' && location.hostname.endsWith('github.io')) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
