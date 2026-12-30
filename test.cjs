const { chromium } = require("playwright");
(async () => {
  let b = await chromium.launch({ channel: "chrome" });
  try {
    let p = await b.newPage({ reducedMotion: "reduce" });
    p.on("pageerror", console.error);
    p.setDefaultTimeout(4000);
    await p.goto("http://localhost:5188", { waitUntil: "networkidle" });
    for (let [width, height] of [
      [1280, 800],
      [390, 844],
      [320, 640],
      [768, 960],
      [1440, 900],
    ]) {
      await p.setViewportSize({ width, height });
      await p.waitForTimeout(260);
      console.log(width, await p.evaluate(() => document.body.scrollWidth));
      if ([1280, 390].includes(width))
        await p.screenshot({ path: width + ".jpg" });
      if (width === 390) {
        await p.click("#menu");
        await p.click('#links a[href="#projects"]');
        await p.click(".brand");
      }
    }
    await p.click("#arcade");
    await p.click("#start");
    await p.waitForTimeout(900);
    console.log(await p.textContent("#start"));
    await p.keyboard.press("Escape");
    let [file] = await Promise.all([
      p.waitForEvent("download"),
      p.click("[download]"),
    ]);
    console.log(file.suggestedFilename());
    await p.click(".actions .primary");
    await p.screenshot({ path: "work.jpg" });
    for (let btn of await p.locator("#tabs button").all()) {
      await btn.click();
      await p.click(".capture");
      await p.keyboard.press("ArrowRight");
      await p.keyboard.press("Escape");
      await p.click(".try-demo");
      if (await p.locator("form input").count()) await p.fill("input", "Test");
      await p.click("form button");
      console.log(await p.textContent("output"));
    }
  } finally {
    await b.close();
  }
})();
