# Coin Quest Revision

A revision game for iPhone. Answer questions, collect coins and dress up your coin buddy.

- Sport: AQA A-level PE (7582), Papers 1 and 2
- Psychology: AQA AS (7181), Papers 1 and 2
- Business: OCR Cambridge Technical Level 3, Units 1 and 2

450 questions live in `questions/`, 75 for each exam. The `-more.js` files were written after studying AQA 2023 and 2025 and OCR 2023 and 2025 papers, mark schemes or examiner reports. Each is one line, with the correct answer first. They are original and not official exam board questions. Bonus photos load from Wikipedia, with a link to each photo's credit and licence.

For every update, change the version in both `version.json` and `app.js`. Phones check it each time the game is opened and reload if it is newer.

No build step: GitHub Pages serves the `main` branch as it is.
