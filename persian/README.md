# Alef to Ye — Persian from zero

A Persian (Farsi) study tool for absolute beginners, with 353 bundled
recordings. Open `persian/index.html` in any browser — no server, no build
step, no install, and it works offline. Keep `audio.js` next to it; that file
is the sound.

## What's in it

| Tab | Contents |
| --- | --- |
| **Alphabet** | All 32 letters with isolated / initial / medial / final forms, the seven non-joining letters flagged, an example word each, plus the short-vowel marks that real Persian text leaves out, and a reading warm-up. |
| **Vocabulary** | 166 high-frequency words in 8 themes (people, food, time, numbers, places, things, adjectives, colours, question words), searchable in Persian, transliteration or English. |
| **Verbs & Grammar** | 36 verbs, each conjugated live in present, present-negative, simple past and subjunctive across all six persons, generated from the verb's two stems. Plus 14 grammar cards: word order, pronouns, possessive endings, the ezâfe, `را`, plurals, negation, adjectives, articles, questions, commands, and how spoken Tehrani Persian differs. |
| **Phrases** | 58 everyday phrases in 6 situations, with notes where تعارف (Persian politeness) is doing something English has no equivalent for. |
| **Drill** | Spaced repetition over any mix of the above. Six Leitner boxes (0 / 1 / 3 / 7 / 16 / 45 days), flashcard or multiple-choice, Persian→English, reverse, mixed, or **Listen → English** (audio only, script hidden), "due now" or cram mode. |

## Using the drill

Star (★) words and phrases as you meet them to build a deck, or drill a whole
category from the button at the top of each tab.

* `space` — show the answer (or advance in multiple choice)
* `1` / `2` / `3` — Again / Got it / Easy
* `p` — replay the recording
* `esc` — end the session

Cards you miss drop to box one and come back the same session; cards you know
move up a box and come back later. Progress is kept in the browser's
`localStorage` under `aleftoye.v1` — nothing is sent anywhere, and "Reset all
progress" clears it.

## Conventions

Transliteration uses `â` for the long open vowel of آب *âb*, `kh` for خ,
`gh` for غ and ق, and `'` for the catch in تعارف *ta'ârof*. Word stress
normally falls on the last syllable.

## Audio

Every 🔊 button plays a recording bundled into `audio.js` (353 clips, 4½
minutes, ~1.4 MB of base64 MP3). Nothing is fetched at runtime, so the audio
works offline and in a sandboxed page. The 🐢 button in the header replays
everything at two-thirds speed with the pitch preserved.

The clips were synthesised offline with [Piper](https://github.com/rhasspy/piper),
voice `fa_IR-amir-medium` (trained on a CC0 dataset from datacula.com), by way
of `sherpa-onnx`. It is a neural voice, not a native speaker — good enough to
learn word shapes and rhythm from, not a substitute for hearing real Persian.

Because Persian omits short vowels, a text-to-speech engine can easily say the
wrong word. Every clip was therefore checked before it was generated: each
string was phonemised with espeak-ng, the phonemes were mapped back to this
project's transliteration scheme, and anything that disagreed with the book
form was respelled for the synthesiser until it matched. That is why the
recordings say *kif* for کیف (not *keyf*), *ki* for کی (not *key*), *noh* for
"nine" and *na* for "no" though both are spelled نه, and why the ezâfe is
audible in دستِ راست *dast-e râst* even though the written form has no vowel
there. Displayed text was never changed to suit the synthesiser — only the
input handed to it.
