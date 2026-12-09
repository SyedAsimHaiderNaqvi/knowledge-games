# Word Duel + Swipe: Fact or Cap

Plain HTML, CSS and JS. No server, no build step.

## Deploy on Vercel via GitHub
1. Create a GitHub repo and push the contents of this folder (index.html at the repo root).
2. On vercel.com choose Add New > Project, import the repo.
3. Framework Preset: Other. Leave Build Command and Output Directory empty. Deploy.
4. Games live at /word-duel/ and /swipe-fact-or-cap/.

## Files per game
- index.html: page
- style.css: styles
- data.js: built-in questions or words (add more here)
- game.js: game logic, live loading, shuffling

## Where the internet content comes from
- Swipe: Open Trivia DB (opentdb.com), true/false questions, loaded in the browser.
- Word Duel: Datamuse (api.datamuse.com), 5-letter words with definitions by topic.
If either is unreachable the games use the built-in lists.
