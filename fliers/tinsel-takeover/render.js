// Renders flier.html to print-ready files in ./build
//   node render.js            (grid version, flier.html)
//   node render.js collage    (collage version, collage.html)
// Outputs:
//   build/tinsel-takeover-print.png  (2550x3300 = 8.5x11in @ 300 DPI)
//   build/tinsel-takeover.pdf        (US Letter, vector text)
//   build/tinsel-takeover-share.jpg  (2550x3300 JPG, smaller file for texting / email / social)
const path = require("path");
const { chromium } = require("playwright");

(async () => {
  const dir = __dirname;
  const name = process.argv[2] || "flier";                       // node render.js collage -> collage.html
  const out = name === "flier" ? "tinsel-takeover" : "tinsel-takeover-" + name;
  const url = "file://" + path.join(dir, name + ".html");
  const browser = await chromium.launch();

  async function shot(scale, file, type) {
    const page = await browser.newPage({ viewport: { width: 816, height: 1056 }, deviceScaleFactor: scale });
    await page.goto(url);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForFunction(() => [...document.images].every((i) => i.complete && i.naturalWidth > 0));
    const el = await page.$("#page");
    await el.screenshot({ path: path.join(dir, "build", file), type, ...(type === "jpeg" ? { quality: 92 } : {}) });
    await page.close();
  }

  await shot(3.125, out + "-print.png", "png");
  await shot(3.125, out + "-share.jpg", "jpeg");

  const page = await browser.newPage({ viewport: { width: 816, height: 1056 } });
  await page.goto(url);
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({ path: path.join(dir, "build", out + ".pdf"), format: "Letter", printBackground: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });

  await browser.close();
  console.log("Rendered to", path.join(dir, "build"));
})();
