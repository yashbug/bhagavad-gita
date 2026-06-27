# Bhagavad Gita — The Cosmic Dialogue

An immersive, fully-functional web experience for studying the complete Bhagavad Gita —
all **18 chapters** and **700 shlokas**, with authentic Sanskrit, transliteration,
word-by-word meaning, an English translation, and practical life applications.

## ✨ Features

- **All 700 verses, fully functional** — every shloka opens with authentic Devanagari
  Sanskrit, transliteration, word-by-word meaning and a translation. No placeholders.
- **Immersive UI/UX** — parallax artwork hero, cosmic nebula backdrop, drifting golden
  embers, animated mandala chakra, manuscript-style verse reader, scroll reveals,
  reading-progress bar and a cursor light.
- **Ambient temple sound** — a gentle synthesized tanpura-style drone (Web Audio, no
  files) you can toggle from the nav.
- **Chant any verse** — built-in text-to-speech (slow & normal).
- **Smart search** — search across all 700 verses by keyword, life-situation filter,
  or a direct verse number (e.g. `2.47`).
- **Gita Guru** — a rule-based study companion that answers about any verse, chapter or
  feeling, in four voices (teacher / child / student / professional).
- **Your journey is saved** — bookmarks, personal notes, read-progress and badges
  persist in your browser via `localStorage`.
- **Daily shloka**, **quote generator** and an interactive **knowledge map**.
- Fully responsive; respects `prefers-reduced-motion`.

## 📁 Structure

```
bhagavad-gita-project/
├── index.html          # markup / page structure
├── css/
│   └── style.css       # all styling (the immersive look)
├── js/
│   ├── data.js         # CHAPTERS + 5 hand-written deep verses + all 700 verses' data
│   └── app.js          # all application logic
└── img/                # public-domain artwork (Wikimedia Commons)
    ├── hero-chariot.jpg
    ├── chariot-action.jpg
    ├── cosmic-form.jpg
    ├── vishvarupa.jpg
    ├── krishna-flute.jpg
    ├── gita-print.jpg
    └── nebula.jpg
```

## ▶️ Run it

It's a static site — no build step.

- **Easiest:** double-click `index.html` to open it in your browser.
- **Recommended (so `localStorage` + assets behave like production):** serve it locally:
  ```bash
  cd bhagavad-gita-project
  python3 -m http.server 8000
  # then open http://localhost:8000
  ```

## 🙏 Credits & licensing

- **Sanskrit, transliteration, word meanings, English translation (Swami Sivananda):**
  open scholarly data from [github.com/gita/gita](https://github.com/gita/gita).
- **Artwork:** public domain, via [Wikimedia Commons](https://commons.wikimedia.org).
- **Simplified explanations & life applications** are paraphrased for beginner
  accessibility. For scholarly or ritual use, consult authoritative editions and teachers.

Fonts: Fraunces, Cinzel, Cormorant Garamond, Inter, Noto Serif Devanagari (Google Fonts).
