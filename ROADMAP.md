# Roadmap: what basic theory is still missing

Compared against the *Absolutely Understand Guitar* (AUG) support package (32 lessons, scale, chord and arpeggio charts).
Page numbers refer to `AUG_Complete_Support_Package_Righty.pdf`. Every new topic follows the site's pattern: Read, Explore, Quiz, in English and German.

## What the site already covers

| AUG lesson | Site topic |
|---|---|
| L2–3 musical alphabet, half/whole steps, how the neck works | 1 Fretboard notes |
| L7 number system, major scale | 3 Major scale |
| L12–13 intervals (simple intervals, names, shapes) | 2 Intervals |
| L4–5 basic chords, L26 triads (major, minor, dim), L27 7th and 6 chords | 4 Chord building |
| L17 + L30 harmonisation of the major key (I ii iii IV V vi vii°) | 5 Keys & Roman numerals |
| L22–23 minor keys, harmonic and melodic minor, finding the key | 6 Minor keys (added Dec 2026) |
| L31 transpositional modulation (partly), capo | 7 Transposing |
| L6, L10 time signatures, note values, counting, strumming | 8 Rhythm & strumming (added Dec 2026) |
| L15 + p. 86–87 major-scale patterns 2–5, CAGED | 3 Major scale (extended Dec 2026) |
| L26–29 aug, power, sus, add9, 9, dim7, inversions, slash chords | 4 Chord building (extended Dec 2026) |
| L12–13 aug/dim intervals, enharmonics, interval inversion, harmonic intervals | 2 Intervals (extended Dec 2026) |

## Still missing, in recommended order

Order follows what helps most right now: soloing over backing tracks, singing while playing, weekly lessons.

### 1. Minor pentatonic, major pentatonic and blues (new topic) – AUG L21, L24–25 (p. 62–63, 68–70, 94–96)
- **Read:**
  - Minor pentatonic 1 ♭3 4 5 ♭7 and major pentatonic 1 2 3 5 6, and why they work over most progressions (no half steps).
  - Relative pair: A minor pentatonic = C major pentatonic, same notes.
  - Box 1 and the 5 boxes.
  - Blues scale: add ♭5. Blue notes.
  - 12-bar blues form in full, with all-dominant-7 harmony (I7 IV7 V7).
- **Explore:** key picker → box 1 to 5 on the neck. Blues-scale toggle. 12-bar blues backing loop (Web Audio) to solo over.
- **Quiz:** notes of a pentatonic, which box, relative major/minor pentatonic, blues-scale degree, chords of a 12-bar blues in a key.

### 2. Circle of 5ths (extend topic 5, Keys) – AUG support page p. 11
- **Read:**
  - The circle clockwise in 5ths, anticlockwise in 4ths.
  - Order of sharps F C G D A E B, and of flats B E A D G C F.
  - Each new sharp is the 7th degree of the new key; each new flat is the 4th degree.
  - Relative minors on the inner ring.
  - Closely related keys are the neighbours (they share 6 of 7 notes and most chords).
- **Explore:** interactive circle. Tap a key → its signature, relative minor, neighbours.
- **Quiz:** key from a key signature, next key clockwise, closely related keys, relative minor.

### 3. Arpeggios (new topic or part of topic 4) – AUG p. 121–127
- **Read:** an arpeggio is a chord played one note at a time. It's the bridge between chords and soloing: target the chord tones.
- **Explore:** major, minor, 7, m7 and maj7 arpeggio shapes in any key, with play.
- **Quiz:** notes of an arpeggio, which chord tone is at a position.

### 4. Modes (new topic) – AUG L18–20, L23 modal music (p. 56–61, 87–93)
- **Read:**
  - Same notes, different home note.
  - The 7 modes with their formulas and characteristic note: Dorian ♮6, Mixolydian ♭7, Lydian ♯4, Phrygian ♭2.
  - Each mode's embedded chord.
  - Modal music vs key music: a Dorian or Mixolydian vamp.
- **Explore:** pick a mode and root → notes, degrees, fingering. Two-chord vamp loop (e.g. Am–D for Dorian) to improvise over.
- **Quiz:** formula of a mode, the mode that starts on degree N, characteristic note, parent major key of a mode.

### 5. Modulation and substitution (extend topic 7, Transposing) – AUG L31 (p. 82–83)
- **Read:**
  - Key change up a half or whole step (last chorus).
  - Pivot chords shared by two keys.
  - Temporary key changes.
  - Substitution: replace a chord with one that shares notes (vi for I, iii for I). The secondary dominant (V of V) as the first borrowed chord.
- **Quiz:** chords two keys share, where a modulation happens, the substitute for a chord.

### 6. Ear training across topics – AUG L1, L6, L19 ("4 ways": think, read, hear, speak)
- Chord quality by ear (major, minor, dim, 7, maj7). Major vs minor key by ear. Hear the home chord of a progression. Hear I–IV–V changes.
- Fits into the existing quizzes as `play` questions.

### Later, or only if wanted
- Reading notation: staff, treble clef, guitar sounds an octave lower, ledger lines, TAB vs staff (AUG L9–10). Useful, but less urgent for playing by ear and chord sheets.
- Harmonics at frets 5, 7 and 12 and why 1–5–8 matter (AUG L8). A short section in topic 1.
- Symmetrical scales (whole tone, diminished), melodic-minor modes, altered scale (AUG L20, p. 97–107): jazz territory.
- Four-part harmony, voice leading, polychords (AUG L28–29).
- Spaced repetition for quiz questions (see CLAUDE.md).

## Suggested order of work

1. Minor pentatonic, major pentatonic and blues
2. Circle of 5ths
3. Arpeggios
4. Modes
5. Modulation and substitution
6. Ear training across topics

The home screen lists these under “Later” / „Später“ (`LATER` in `js/app.js`). Keep both lists in step.
