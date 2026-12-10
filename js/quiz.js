// Quiz engine: multiple choice and tap-the-fretboard questions.
import { fretboard } from './svg.js';
import { shuffle } from './theory.js';
import { t } from './i18n.js';


/**
 * nextFn() -> q
 * q.kind 'choice': { prompt, options, answer, explain, visual?, play?, cols? }
 * q.kind 'fret':   { prompt, board:{from,to,dots}, check(s,f), solution:[dots], explain }
 */
export function mountQuiz(el, nextFn) {
  function show() {
    const q = nextFn();
    let answered = false;

    const finish = (ok, fbHtml) => {
      answered = true;
      const fb = document.createElement('div');
      fb.className = `feedback ${ok ? 'ok' : 'no'}`;
      fb.innerHTML = `<div class="verdict">${ok ? t('Correct.', 'Richtig.') : t('Wrong.', 'Falsch.')}</div>${fbHtml || ''}<div>${q.explain || ''}</div>`;
      el.querySelector('.qbody').appendChild(fb);
      const nx = document.createElement('button');
      nx.className = 'btn block next';
      nx.textContent = t('Next question →', 'Nächste Frage →');
      nx.onclick = show;
      el.querySelector('.qbody').appendChild(nx);
      nx.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };

    el.innerHTML = `<div class="qbody"><div class="quiz-q">${q.prompt}</div></div>`;
    const body = el.querySelector('.qbody');

    if (q.play) {
      const pb = document.createElement('button');
      pb.className = 'btn play';
      pb.textContent = t('▶ Play', '▶ Abspielen');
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
        b.dataset.value = o;
        b.onclick = () => {
          if (answered) return;
          const ok = o === q.answer;
          box.querySelectorAll('.opt').forEach(x => {
            x.disabled = true;
            if (x.dataset.value === q.answer) x.classList.add('correct');
          });
          if (!ok) b.classList.add('wrong');
          finish(ok, ok ? '' : `<div>${t('Answer', 'Lösung')}: <strong>${q.answer}</strong></div>`);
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
      hint.textContent = t('Tap a fret on the diagram', 'Tippe auf einen Bund im Diagramm');
      body.appendChild(hint);
    }
  }

  show();
}
