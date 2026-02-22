# LexiRoot — AI Vocabulary Memory Coach

A vibe-coded app that uses **Google AI Studio (Gemini API)** to generate a daily lesson inspired by **Word Power Made Easy**:

- Teaches **10 new words/day**.
- Focuses on **2–3 roots/day** and **10–15 derived words**.
- Explains **etymology + scenario context + memory hooks**.
- Ends with a **quiz** and a **spaced repetition review plan**.

## Run

```bash
export GEMINI_API_KEY="your_google_ai_studio_key"
export GEMINI_MODEL="gemini-2.0-flash"   # optional
npm start
```

Open `http://localhost:3000`.

## Why this matches your learning goal

The app enforces:
1. Root-first learning (deep structure over rote memorization).
2. Contextual usage (scenario sentence for each word).
3. Retrieval practice (daily assessment questions).
4. Spaced repetition schedule for durable memory.

## Notes

- Uses only Node core modules (no external dependencies).
- API key is read server-side from env vars.
