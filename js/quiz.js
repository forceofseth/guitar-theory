// Quiz engine: multiple choice and tap-the-fretboard questions.
import { fretboard } from './svg.js';
import { record } from './store.js';
import { shuffle } from './theory.js';

const PRAISE = ['Correct!', 'Nice!', 'Spot on!', 'Yes!', 'Exactly!'];
const ENCOURAGE = ['Not quite.', 'Close, but no.', 'Not this time.'];
const pick = a => a[Math.floor(Math.random() * a.length)];

/**
 * nextFn() -> { q, topicId }
 * q.kind 'choice': { prompt, options, answer, explain, visual?, play?, cols? }
 * q.kind 'fret':   { prompt, board:{from,to,dots}, check(s,f), solution:[dots], explain }
 */
export function mountQuiz(el, nextFn) {
  let score = 0;
  let total = 0;
  let streak = 0;

  function head() {
    return `<div class="quiz-head"><span>Score ${score}/${total}</span><span>${streak >= 3 ? `🔥 ${streak} in a row` : ''}</span></div>`;
  }

  function show() {
    const { q, topicId } = nextFn();
    let answered = false;

    const finish = (ok, fbHtml) => {
      answered = true;
      total++;
      if (ok) {
        score++;
        streak++;
      } else streak = 0;
      if (topicId) record(topicId, ok);
      el.querySelector('.quiz-head').outerHTML = head();
      const fb = document.createElement('div');
      fb.className = `feedback ${ok ? 'ok' : 'no'}`;
      fb.innerHTML = `<div class="verdict">${ok ? pick(PRAISE) : pick(ENCOURAGE)}</div>${fbHtml || ''}<div>${q.explain || ''}</div>`;
      el.querySelector('.qbody').appendChild(fb);
      const nx = document.createElement('button');
      nx.className = 'btn block next';
      nx.textContent = 'Next question →';
      nx.onclick = show;
      el.querySelector('.qbody').appendChild(nx);
      nx.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };

    el.innerHTML = `${head()}<div class="qbody"><div class="quiz-q">${q.prompt}</div></div>`;
    const body = el.querySelector('.qbody');

    if (q.play) {
      const pb = document.createElement('button');
      pb.className = 'btn play';
      pb.textContent = '▶ Play';
      pb.style.marginBottom = '12px';
      pb.onclick = q.play;
      body.appendChild(pb);
    }
    if (q.visual) {
      const v = document.createElement('div');
      v.className = 'figure';
      v.innerHTML = q.visual;
      body.appendChild(v);
    }

    if (q.kind === 'choice') {
      const box = document.createElement('div');
      box.className = `options ${q.cols === 1 ? 'one' : ''}`;
      const opts = q.keepOrder ? q.options : shuffle(q.options);
      opts.forEach(o => {
        const b = document.createElement('button');
        b.className = 'opt';
        b.textContent = o;
        b.onclick = () => {
          if (answered) return;
          const ok = o === q.answer;
          box.querySelectorAll('.opt').forEach(x => {
            x.disabled = true;
            if (x.textContent === q.answer) x.classList.add('correct');
          });
          if (!ok) b.classList.add('wrong');
          finish(ok, ok ? '' : `<div>Answer: <strong>${q.answer}</strong></div>`);
        };
        box.appendChild(b);
      });
      body.appendChild(box);
    } else if (q.kind === 'fret') {
      const wrap = document.createElement('div');
      wrap.className = 'figure';
      const draw = extra => {
        wrap.innerHTML = fretboard({ ...q.board, dots: [...(q.board.dots || []), ...(extra || [])], hit: !answered });
      };
      draw();
      wrap.addEventListener('click', e => {
        const t = e.target.closest('.hit');
        if (!t || answered) return;
        const s = +t.dataset.string;
        const f = +t.dataset.fret;
        const ok = q.check(s, f);
        answered = true;
        const sol = (q.solution || []).map(d => ({ ...d, tone: 'good' }));
        draw(ok ? [{ string: s, fret: f, tone: 'good', label: q.tapLabel ? q.tapLabel(s, f) : '' }] : [...sol, { string: s, fret: f, tone: 'bad', label: q.tapLabel ? q.tapLabel(s, f) : '' }]);
        answered = false;
        finish(ok, '');
      });
      body.appendChild(wrap);
      const hint = document.createElement('div');
      hint.className = 'caption';
      hint.textContent = 'Tap a fret on the diagram';
      body.appendChild(hint);
    }
  }

  show();
}
