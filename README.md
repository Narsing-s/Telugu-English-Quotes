# మనసులోని మాటలు — Telugu · English Quotes

A Telugu-first bilingual inspiration and expression app for Android and the web. Discover quotes, explore feelings, save favourites, listen to Telugu speech, create quote artwork and keep a private journal.

## Features

- 13 quote categories with Telugu, English meaning, transliteration, mood and tags.
- Search across Telugu, English, transliteration and tags; category and mood filters.
- Daily featured quote, random discovery, automatic quote rotation and reading streak.
- Favourites, reading history, copy, native share and Telugu speech synthesis.
- Quote Studio exports 1080 × 1350 PNG artwork with selectable palettes and language layouts.
- **Smart Quote Assistant:** free, offline quote matching based on mood and keywords. It uses the existing quote library and does not call a hosted AI model or require an API key.
- **Emotion & Language Lab:** bilingual emotion-to-quote matching, optional browser speech recognition (Telugu/English), Telugu speech playback, starter vocabulary flashcards, regional expression examples and a printable favourites quote book. These tools work without an AI API or paid service.
- **Mood Journal:** private notes stored in the current browser.
- **Personal profile and collections:** local display name and quote folders.
- **Community quote drafts:** create and export your own Telugu-English quote submissions. Drafts are private until you share them.
- **Backup and restore:** export or import profile, journal, collections, drafts and existing app preferences.
- Installable PWA with offline caching of the app and all quote JSON collections.
- Responsive dark/light themes and reduced-motion support.

## Android and web

The same responsive PWA runs on desktop browsers and Android. On Android, open the deployed site in Chrome and choose **Install app** or **Add to Home screen**. It launches in a standalone app window and caches the core experience for offline use.

A native APK is not included in this repository. The PWA avoids paid build infrastructure and keeps one codebase for web and Android.

## Run locally

This is a static application. Serve the repository root with any static web server, or deploy it to Vercel / GitHub Pages. No build step, backend, account, or environment variables are required for the core app.

## Privacy and free-tier boundaries

- Favourites, reading history, streak, profile, journal, collections and quote drafts are stored in browser localStorage.
- Quote data is served from the repository and cached by the service worker.
- The Smart Quote Assistant is a local recommendation/composition helper, not a connected generative AI model.
- Notification permission can be enabled in supported browsers. Reliable scheduled background push notifications require a push service and are not included in this serverless version.
- Cloud account sync and public cross-user community publishing require a backend and are not enabled. Use the built-in backup/export to move your data between devices.
- No analytics or third-party account tracking is added.

## Quality checks

GitHub Actions runs JavaScript syntax checks and validates all 13 quote collections for valid JSON, required fields, category consistency and duplicate IDs.

Run locally with Node.js 20:

```bash
node --check app.js
node --check advanced.js
node tests/validate-quotes.mjs
```

## Daily quote automation

The existing GitHub Actions workflow is retained. It generates 30 quotes across the existing categories. This optional automation currently requires `OPENAI_API_KEY` under repository Settings → Secrets and variables → Actions. The app itself does not need this key.

## Deployment

- **Vercel:** deploy the repository root as a static site; no build command is required.
- **GitHub Pages:** the existing Pages workflow uploads the static repository root, including the advanced module.
- Daily quote commits continue to trigger the Pages workflow after successful generation.

## Project structure

- `index.html`, `styles.css`, `app.js`, `advanced.js`: application UI and interactions
- `quotes/`: existing category JSON data (preserved)
- `manifest.webmanifest`, `sw.js`, `icon.svg`: install and offline support
- `tests/validate-quotes.mjs`: quote collection validation
- `.github/workflows/`: quality validation, daily quote automation and Pages deployment
