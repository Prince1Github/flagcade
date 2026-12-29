# Flagcade

[Play Flagcade](https://prince1github.github.io/flagcade/)

Practice 197 flags in ten-question rounds. Choose Mixed bag, Name the country, Pick the flag, or Type it in. Use A–D or 1–4 for multiple choice. Typed answers accept accents, aliases and unique fragments of at least three letters. Practice missed flags after a round.

Choose Map in the header to start a five-country match. Click or tap the target within three tries to earn a point. After three misses, or when you choose Show me, the map highlights the answer. Sound-enabled play gives a short chime after each guess. The final screen shows your score out of five.

Browse the flag atlas by name or region, open a flag for its trivia, or use the trivia ticker between questions. The question bag, mode, theme and sound preferences use the existing browser storage keys.

## Development

Open `index.html` directly for offline play or run `python -m http.server 8000` from this directory and visit `http://localhost:8000`. GitHub Pages serves the repository root. All runtime assets are local and there is no build step.

- `index.html` defines the page and loads the scripts in dependency order.
- `styles/` contains the arcade theme and map-game styles.
- `src/` contains the shared helpers, settings, quiz, atlas, trivia, hero, map game and app navigation.
- `data/` contains country facts and simplified world boundary paths.
- `assets/` contains the 197 original flag images.

Flag artwork comes from [Flagpedia](https://flagpedia.net/). The map uses [Natural Earth 1:10m country boundaries](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-0-countries/) simplified with shared borders preserved. All 197 Flagcade countries have selectable geometry. Pan and zoom use a locally bundled copy of D3; its license is in `vendor/`.

## Browser checks

Run `npm ci`, `npx playwright install chromium`, then `npm test`. The suite exercises the quiz, missed-flag review, atlas, navigation, and locator rounds at desktop and mobile widths, including keyboard and touch input.
