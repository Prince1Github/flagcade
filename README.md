# Flagcade

Practice 197 country flags in ten-question rounds. [Play Flagcade](https://prince1github.github.io/flagcade/)

## How to play

Choose **Mixed bag** to cycle through all three question types, or pick one to practice on its own.

| Mode | How to answer |
| --- | --- |
| Name the country | Look at a flag and choose one of four country names. |
| Pick the flag | Read a country name and choose its flag from four designs. |
| Type it in | Enter the country name or a unique fragment of at least three letters. Accents and capitalization are optional. |

For multiple-choice questions, tap an answer or press **A–D** or **1–4**. After a round, choose **Practice misses** to try the flags you missed again.

The theme follows your device setting on first visit. Use the moon or sun button in the header to switch themes. Your choice is saved in the current browser.

## Between rounds

- **Flag atlas** lets you search by country or filter by region. Select a flag to see it up close and read its trivia.
- **Trivia ticker** cycles through 197 facts. Use the arrows to browse or pause on a favorite.
- **My stats** tracks accuracy, flags practiced, completed rounds, and your best ten-question score. Progress is saved in the current browser on each device.

The collection covers the 193 UN member states, Palestine, Vatican City, Kosovo, and Taiwan.

## Run it locally

Download the repository and open `index.html` in a browser. The flag images are embedded, so the downloaded copy works offline.

## How it works

Flagcade is a static web app served by GitHub Pages. Its single file contains three familiar pieces:

- **HTML** defines the quiz, atlas, trivia panel, and stats view.
- **CSS** in the `<style>` block controls the arcade theme and mobile layout.
- **JavaScript** in the `<script>` block runs the quiz, checks answers, rotates facts, and saves progress with `localStorage`. The `countries` array contains the flag artwork and trivia. The hero illustration is drawn with Canvas.

To change the app, edit `index.html`, open it locally to test, and push to `main`. GitHub Pages serves the repository root directly.

Flag artwork comes from [Flagpedia](https://flagpedia.net/).
