# Guitar Theory

A mobile website for learning guitar theory. Every topic has two modes:

- **📖 Read**: short explanations with fretboard diagrams and chord charts
- **🎯 Learn**: interactive tools (Explore) and an endless quiz

Switches at the top: **EN | DE** sets the language (English or German), **☀︎ / ☾** switches between light and dark.

## Topics

1. Fretboard notes: root strings E & A, landmarks, octave shapes
2. Intervals: the 1 – ♭2 … 8 line, names, shapes, ear training, augmented/diminished, inversion
3. Major scale: W-W-H-W-W-W-H, any key, Patterns 1–5 and CAGED
4. Chord building: stacking 3rds, triads, 7th and 6 chords, sus/add9/9/dim7, inversions, slash chords
5. Keys & Roman numerals: I ii iii IV V vi vii°, 7th versions, fretboard shortcut
6. Minor keys: natural, harmonic and melodic minor, i ii° III iv v VI VII, finding the key
7. Transposing: songs as numbers, capo, transposer tool
8. Rhythm & strumming: time signatures, note values, counting, strumming patterns, metronome

Planned topics are listed under “Later” on the home screen; see `ROADMAP.md`.

## Tech

Plain HTML, CSS and JavaScript (ES modules), with no build step. Diagrams are drawn as SVG in code, sounds use the Web Audio API, and the last Read/Learn choice per topic is stored in `localStorage`. A service worker caches the site for offline use on GitHub Pages.

## Run locally

```sh
python3 -m http.server 8000
# open http://localhost:8000
```

(ES modules need a web server. Opening `index.html` directly from disk won't work.)

## Deploy on GitHub Pages

Repo → **Settings → Pages** → Source: **Deploy from a branch**, Branch: **main**, folder **/ (root)** → Save.
The site is live at https://forceofseth.github.io/guitar-theory/.

On the phone, open it in Safari and tap **Share → Add to Home Screen**.
