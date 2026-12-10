# Guitar Theory site: project handoff

Context for Claude Code. This file is read automatically at the start of a session.

## What this is

A mobile-first website for learning guitar music theory, built for one learner (Lukas, guitarist since May 2026, takes weekly lessons, solos with major scales over backing tracks, sings while playing). Hosted on **GitHub Pages** from this repo (`guitar-theory`). Content languages: **English and German** (switch on every page).

Every topic has two modes, switched with a toggle at the top of the topic page:
- **📖 Read**: scrollable theory with static diagrams (fretboards, chord charts, note strips)
- **🎯 Learn**: two tabs, **Explore** (interactive tools with sound) and **Quiz** (endless questions, no score or progress tracking)

The home screen lists the topics, plus a **Mixed quiz** across all topics.

Every page has two switches at the top right:
- **EN | DE**: language of the whole site. German uses standard German theory terms (Dur, Moll, Terz, Tonart, Akkord mit Sexte …), informal *du* and ß. Note names and chord symbols stay English in both languages (B, B♭, F♯m7, never H/Es/Fis).
- **☀︎ / ☾**: light or dark theme. Without a choice it follows the system setting.

## Current status

- [x] Site built and tested in a 390px mobile viewport (dark and light), no console errors
- [x] All quiz generators checked: the correct answer is always among the options, no duplicate options, fretboard-tap solutions pass their own check
- [x] Files unpacked into this repo folder
- [ ] **Not yet committed or pushed**
- [ ] **GitHub Pages not yet enabled**

## Next steps

1. Check the files are in the repo root (`index.html` at the top level), then commit and push:
   ```sh
   git add .
   git commit -m "Add guitar theory site"
   git push
   ```
2. Enable Pages: repo → Settings → Pages → Deploy from a branch → `main` / `/ (root)`.
   With `gh`: `gh api -X POST repos/{owner}/guitar-theory/pages -f "source[branch]=main" -f "source[path]=/"`
3. Open `https://<username>.github.io/guitar-theory/` on the phone → Share → Add to Home Screen.
4. After any change to cached files, bump `CACHE` in `sw.js` (e.g. `guitar-theory-v2`) so phones get the update.

## Topics (in order)

| # | id | Read covers | Explore | Quiz question types |
|---|---|---|---|---|
| 1 | `fretboard` | Musical alphabet (no sharp between B–C, E–F), natural notes on the root strings low E and A, landmarks (3/5/7/9/12), octave shapes: E/A → 2 strings up +2 frets; D/G → 2 strings up +3 frets (B-string shift); low E = high E same fret | Pick a note → every position on frets 0–12; tap any fret to hear and name it | Name the note at a fret, tap a note on a string, tap the octave, 1 vs 2 frets between letters, low E → high E |
| 2 | `intervals` | The 1 – ♭2 – 2 – ♭3 – 3 – 4 – ♯4/♭5 – 5 – ♭6 – 6 – ♭7 – maj7 – 8 line (Dur = 1-3-5, Moll = 1-♭3-5), names, stable vs tense, fretboard shapes, song references for ear training, 9/11/13 | Pick a root, tap an interval to hear it | Note of an interval, frets per interval, interval name, ear training (audio), shapes, chord formulas |
| 3 | `scale` | W-W-H-W-W-W-H = 2-2-1-2-2-2-1 = frets 0-2-4-5-7-9-11-12, C and G strips, key table, one-string view, **Pattern 1** (root on low E under middle finger, frets r−1…r+2; fingering matches Lukas' sheet from anyonecanplayguitar.co.uk) | Pick a key → notes, strip, Pattern 1 labelled by degree/note/finger, play scale | Nth degree, complete the pattern, which note is in the key, sharps/flats per key, Pattern 1 root fret, tap a degree in Pattern 1 |
| 4 | `chords` | Stacking 3rds, major 4+3 / minor 3+4 / dim 3+3, 7th chords (maj7, 7, m7, m7♭5), 6 chords, chord charts C/Cmaj7/C7, G/G6/G7, Am7, Em7, Dm7, Fmaj7, E7, A7 | Any root × 8 chord types → notes with degrees, chart if an open shape exists, play | Chord notes, formula → type, how 3rds stack, note that makes X into X6/X7/Xmaj7, stack 3rds in a key |
| 5 | `keys` | I ii iii IV V vi vii° (Major-minor-minor-Major-Major-minor-dim), common-key table (C G D A E F), 7th per degree (maj7 on I/IV, 7 on V, m7 on ii/iii/vi), fretboard shortcut (IV same fret on A, V +2 on A, ii +2 on E, vi +4 on A), songs as numbers (Let It Be = I-V-vi-IV, Riptide = vi-V-I), relative minor | Pick a key → chord cards (triads/7ths toggle), tap to hear, roots on the neck | Chord for a numeral, numeral for a chord, quality per numeral, dominant 7, 7th type per numeral, relative minor |
| 6 | `transpose` | Nashville numbers, transposing table, capo math (each fret = +½ step), barre shapes, common progressions, choosing a key for your voice | Build a progression from numerals or presets, original + new key, capo suggestions, play | Progression in a key, capo + shape → key, chords → numbers, move a chord to a new key |

## Tech and structure

Plain HTML/CSS/JS with ES modules. **No build step, no dependencies.** ES modules need a web server:

```sh
python3 -m http.server 8000   # then open http://localhost:8000
```

```
index.html               shell, loads js/app.js as a module
css/style.css            all styles; CSS variables, dark default + light via :root[data-theme="light"]
                         (index.html sets data-theme before first paint from the saved pref or the system setting)
js/app.js                hash router (#/, #/t/<topicId>, #/mixed), home, topic page, Read/Learn toggle,
                         language and theme switches (language switch re-renders the page, keeps scroll)
js/i18n.js               lang(), isDe(), setLang(), t(en, de): every user-facing string goes through t()
js/theory.js             music engine: spell() (correct letter spelling, e.g. F♯ not G♭ in G major),
                         majorScale, INTERVALS, CHORD_TYPES, keyChords, pattern1, capoOptions, STRINGS (MIDI 40..64)
js/svg.js                SVG string builders: fretboard() (high e on top, optional tap targets .hit[data-string][data-fret]),
                         chordChart() (vertical, frets low E..high E, -1 = muted), strip() (half-step boxes)
js/audio.js              Web Audio pluck synth: playNote, playMelody, playChord, playInterval
js/store.js              localStorage (try/catch, in-memory fallback): prefs (last mode/tab per topic, theme, lang)
js/quiz.js               mountQuiz(el, nextFn): 'choice' and 'fret' (tap the fretboard) questions, feedback
js/topics/*.js           one module per topic: export default { id, title, blurb, read(), explore(el), questions: [fn] }
sw.js                    offline cache (registered only on *.github.io over https); bump CACHE on changes
manifest.webmanifest, icon.svg, icon-180.png, icon-512.png    Add-to-Home-Screen support
.nojekyll                stops GitHub Pages from running Jekyll
```

### Conventions

- String index 0 = low E … 5 = high E. Fretboard diagrams draw high e on top, like most scale charts.
- Use the real music symbols ♯ ♭ ° in note and chord names, not `#` or `b`.
- Every new user-facing string needs English and German: `t('…', '…')`; long Read HTML as `readEn()` / `readDe()`; topic `title`/`blurb` as getters. German names for intervals, chord types and strings are in `theory.js` (`nameDe`, `feelDe`, `labelDe`). Quiz code compares values, never displayed text (options carry `data-value`).
- German step pattern is written 1 – 1 – ½ – 1 – 1 – 1 – ½ (not W/H, which would clash with note names).
- A question generator returns `{ kind: 'choice', prompt, options, answer, explain, cols?, keepOrder?, play?, visual? }` or `{ kind: 'fret', prompt, board: {from, to, dots}, check(s, f), solution, explain, tapLabel? }`. Options are shuffled unless `keepOrder`.
- Dot tones in `fretboard()`: `root` (red), `accent` (green), `normal`, `amber`, `ghost`, `good`, `bad`.
- A new topic is a new file in `js/topics/`, added to the `TOPICS` array in `app.js` and to `FILES` in `sw.js`.

### Testing

Check all question generators in Node (no DOM needed):

```js
// node test.mjs  (runs every quiz generator in English and German)
globalThis.window = {};
const { setLang } = await import('./js/i18n.js');
for (const lang of ['en', 'de']) {
  setLang(lang);
  for (const m of ['fretboard','intervals','scale','chords','keys','transpose']) {
    const t = (await import(`./js/topics/${m}.js`)).default;
    t.read();
    for (const g of t.questions) for (let i = 0; i < 300; i++) {
      const q = g();
      if (q.kind === 'choice' && (!q.options.includes(q.answer) || new Set(q.options).size !== q.options.length))
        throw new Error(`${lang} ${m}.${g.name}`);
      if (q.kind === 'fret' && !q.solution.every(s => q.check(s.string, s.fret))) throw new Error(`${lang} ${m}.${g.name}`);
    }
    console.log(lang, m, 'ok');
  }
}
```

For visual checks, use Playwright at 390×844 in both color schemes.

## Ideas for later

- Minor pentatonic + relative minor topic (soloing over a looper)
- Rhythm basics (4/4, quarter/eighth/sixteenth notes, strumming)
- More scale patterns (2–5 from the same sheet)
- Progress per topic (removed Dec 2026; the last-20 mastery bars are in git history), maybe as spaced repetition
