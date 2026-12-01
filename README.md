# Bayyinah — Quran: The Final Scripture (godalone.in/quran)

This branch is a snapshot of the **live code running at https://godalone.in/quran** (Hostinger), taken on 1 Dec 2026.

- Bayyinah (the AI Quran assistant) is built into this web app. Questions go through `ask-proxy.php` (Gemini, with Groq fallback).
- Answers must follow Dr. Rashad Khalifa's translation, footnotes and appendices (*Quran: The Final Testament*). The doctrine rules live in `app.js` (`DOCTRINE_NOTES`).
- The `main` branch holds the older Vercel version (bayyinah-chi.vercel.app) and is no longer the live site.

## Secrets
API keys and secrets in `ask-proxy.php` and `sync-quran-data.php` are replaced with `REDACTED_SET_ON_SERVER` in this repo. The real values exist only on the Hostinger server — never commit them.

## Updating the live site
1. Back up the file on Hostinger as `<file>.bak-before-<change>-<date>`.
2. Upload the changed file to `public_html/quran/`.
3. Bump the `?v=` version on the changed script in `index.html`.
4. Commit the same change here.
