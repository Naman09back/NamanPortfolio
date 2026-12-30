const { chromium, webkit } = require("playwright");
const assert = require("node:assert/strict");
async function check(engine, url) {
  const browser = await engine.launch(
    engine === chromium ? { channel: "chrome" } : {},
  );
  try {
    const p = await browser.newPage({
      hasTouch: true,
      isMobile: true,
      reducedMotion: "reduce",
    });
    p.setDefaultTimeout(4200);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.addInitScript(() =>
      Object.defineProperty(navigator, "clipboard", {
        value: { writeText: async (t) => (window.copied = t) },
      }),
    );
    await p.goto(url, { waitUntil: "networkidle" });
    const tap = (s) => p.locator(s).tap();
    const fits = async () =>
      assert(
        await p.evaluate(
          () =>
            document.documentElement.scrollWidth <= innerWidth &&
            document.body.scrollWidth <= innerWidth &&
            innerWidth === Math.round(visualViewport.width),
        ),
        "page overflow",
      );
    for (const [width, height] of [
      [320, 568],
      [568, 320],
      [375, 667],
      [390, 844],
      [412, 915],
      [844, 390],
      [768, 1024],
      [1024, 768],
    ]) {
      console.log(engine.name(), width, height);
      await p.setViewportSize({ width, height });
      await p.waitForTimeout(110);
      await fits();
      if (width === 320 || width === 390)
        await p.screenshot({ path: engine.name() + width + ".jpg" });
      await tap("#arcade");
      assert(
        await p
          .locator("dialog[open]")
          .evaluate(
            (d) =>
              d.scrollHeight <= d.clientHeight + 1 &&
              d.scrollWidth <= d.clientWidth + 1,
          ),
        "game clipped",
      );
      await tap("#start");
      await tap("#game");
      await tap("#close");
      if (await p.isVisible("#menu")) await tap("#menu");
      await tap('#links a[href="#projects"]');
      assert(!(await p.locator("#links.open").count()));
      for (let n = 0; n < 5; n++) {
        await tap("#tabs button:nth-child(" + (n + 1) + ")");
        await tap(".capture");
        await tap(".next");
        await tap(".zoom");
        await tap(".dismiss");
        await tap(".try-demo");
        if (n === 2) await p.fill("form input", "a".repeat(60));
        let prev = await p.textContent("output");
        await tap("form button");
        assert.notEqual(prev, await p.textContent("output"));
        await fits();
      }
      await tap(".talk");
      for (let [name, t] of [
        ["phone number", "+919302752700"],
        ["email", "pathaknaman444@gmail.com"],
      ]) {
        await tap('[aria-label="Copy ' + name + '"]');
        assert.equal(await p.evaluate(() => window.copied), t);
      }
      if (width === 320 || width === 390)
        await p.screenshot({ path: engine.name() + width + "contact.jpg" });
      await tap("footer a");
    }
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}
(async () => {
  const s = await (await import("vite")).preview({ preview: { port: 5191 } });
  try {
    let results = await Promise.allSettled(
      [chromium, webkit].map((e) => check(e, s.resolvedUrls.local[0])),
    );
    for (let r of results)
      if (r.status === "rejected") {
        console.error(r.reason);
        process.exitCode = 1;
      }
  } finally {
    await s.close();
  }
})();
