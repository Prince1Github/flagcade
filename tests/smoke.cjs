const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const { resolve } = require("node:path");
const { pathToFileURL } = require("node:url");
(async () => {
  const browser = await chromium.launch({
    channel: process.env.BROWSER_CHANNEL,
    headless: true,
  });
  try {
    for (const width of [1280, 375, 320]) {
      const page = await browser.newPage({
        viewport: { width, height: 900 },
        hasTouch: width < 600,
      });
      const errors = [];
      page.on("pageerror", (e) => errors.push(String(e)));
      await page.goto(pathToFileURL(resolve(__dirname, "../index.html")).href);
      await page.locator('[data-choice="br"]').click();
      await page.click("#next");
      await page.locator('[data-mode="type"]').click();
      await page.fill(
        "#typed",
        await page.evaluate(() => byId[round.deck[round.index]].name),
      );
      await page.click("#typeForm button");
      assert.match(await page.locator("#feedback").innerText(), /Correct/);
      await page.click('[data-tab="atlas"]');
      assert.equal(await page.locator(".entry").count(), 197);
      await page.selectOption("#region", "Africa");
      assert((await page.locator(".entry").count()) < 197);
      await page.fill("#search", "Algeria");
      await page.click(".entry");
      assert(await page.locator("dialog").isVisible());
      await page.click("dialog button");
      assert.deepEqual(await page.locator("[data-tab]").allTextContents(), [
        "Arcade",
        "Map",
        "Flag atlas",
      ]);
      await page.click('[data-tab="play"]');
      for (let i = 2; i < 10; i++) {
        await page.click("#next");
        await page.fill(
          "#typed",
          i === 2
            ? "unknown"
            : await page.evaluate(() => byId[round.deck[round.index]].name),
        );
        await page.click("#typeForm button");
      }
      await page.click("#next");
      assert.match(await page.locator("#quiz").innerText(), /9 \/ 10 correct/);
      await page.click("#retry");
      await page.fill(
        "#typed",
        await page.evaluate(() => byId[round.deck[0]].name),
      );
      await page.click("#typeForm button");
      await page.click("#next");
      assert.match(await page.locator("#quiz").innerText(), /1 \/ 1 correct/);
      await page.click("#again");
      const quiz = await page.locator("#quiz").innerText();
      await page.click("#theme");
      // Use known coordinates to exercise real border hit-testing.
      await page.evaluate(() => {
        const original = shuffle;
        shuffle = (items) => {
          const result = original(items);
          if (items.length !== 197 || !items.includes("au")) return result;
          return [
            ...result.filter((id) => id !== "au" && id !== "va"),
            "va",
            "au",
          ];
        };
      });
      await page.click('[data-tab="mapGame"]');
      assert.match(await page.locator("#mapTitle").innerText(), /Australia/);
      assert.equal(
        await page.evaluate(() =>
          countries.every((c) =>
            document.querySelector('#mapLand [data-country="' + c.id + '"]'),
          ),
        ),
        true,
      );
      await page.click("#zoomIn");
      await page.waitForFunction(() => d3.zoomTransform($("worldMap")).k > 1.9);
      const map = page.locator("#worldMap");
      await map.focus();
      await page.keyboard.press("ArrowLeft");
      await page.click("#resetMap");
      await page.waitForFunction(() => d3.zoomTransform($("worldMap")).k === 1);
      async function pickAt(x, y) {
        const point = await page.evaluate(
          ([x, y]) => {
            const p = new DOMPoint(x, y).matrixTransform(
              $("mapLand").getScreenCTM(),
            );
            return { x: p.x, y: p.y };
          },
          [x, y],
        );
        if (width < 600) await page.touchscreen.tap(point.x, point.y);
        else await page.mouse.click(point.x, point.y);
      }
      await pickAt(180 - 53, 90 + 10);
      assert.match(await page.locator("#mapStatus").innerText(), /Brazil/);
      await pickAt(180 + 134, 90 + 24);
      assert.match(
        await page.locator("#mapStatus").innerText(),
        /found Australia/,
      );
      await page.click("#backArcade");
      assert.equal(await page.locator("#quiz").innerText(), quiz);
      await page.click("#openMap");
      await page.click("#mapNext");
      assert.match(await page.locator("#mapTitle").innerText(), /Vatican/);
      await page.click("#mapReveal");
      assert.equal(
        await page.evaluate(() => d3.zoomTransform($("worldMap")).k),
        1,
      );
      assert.equal(
        await page.locator("#mapLand .found").getAttribute("data-country"),
        "va",
      );
      for (let r = 3; r <= 5; r++) {
        await page.click("#mapNext");
        assert.match(
          await page.locator("#mapProgress").innerText(),
          /Tries 0\/3/i,
        );
        if (r === 3) {
          const target = await page.locator("#mapTitle").innerText();
          for (let t = 1; t <= 3; t++) {
            await pickAt(
              ...(target.includes("Brazil") ? [314, 114] : [127, 100]),
            );
            assert.match(
              await page.locator("#mapProgress").innerText(),
              new RegExp("Tries " + t + "/3", "i"),
            );
          }
          assert(await page.locator("#mapReveal").isHidden());
        } else await page.click("#mapReveal");
      }
      await page.click("#mapNext");
      assert.match(await page.locator("#mapTitle").innerText(), /1 of 5/);
      await page.click("#mapNext");
      assert.match(
        await page.locator("#mapProgress").innerText(),
        /Round 1\/5/i,
      );
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      assert.deepEqual(errors, []);
      await page.close();
      console.log(
        width +
          "px passed quiz, missed-flag review, atlas, country selection, map zoom and navigation",
      );
    }
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
