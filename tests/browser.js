import { chromium } from "playwright";
import assert from "node:assert/strict";
import { server } from "./server.js";
let browser;
try {
  browser = await chromium.launch();
  for (const width of [1366, 360]) {
    const page = await browser.newPage({ viewport: { width, height: 840 } });
    page.setDefaultTimeout(3500);
    const errors = [];
    // Stand-in for the visit counter, so tests never reach the real one.
    await page.route("https://gc.zgo.at/**", (route) =>
      route.fulfill({
        contentType: "text/javascript",
        body: `window.goatcounter = { count: (hit) => {
          const all = JSON.parse(sessionStorage.hits || "[]");
          sessionStorage.hits = JSON.stringify([...all, hit]);
        } };`,
      }),
    );
    page.on("pageerror", (e) => errors.push(e.message));
    const check = async (selector) => {
      // The current link sits inside the closed side menu on phones.
      await page.waitForSelector(selector, {
        state: selector.includes("aria-current") ? "attached" : "visible",
      });
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        ),
        false,
        selector,
      );
    };
    // Phones reach every page through the side menu.
    const go = async (id) => {
      if (width === 360) await page.click("#menuBtn");
      await page.click("#" + id);
      if (width === 360)
        assert.equal(await page.locator("#menu:popover-open").count(), 0);
    };
    await page.goto("http://127.0.0.1:" + server.address().port);
    await check("#district");
    assert.equal(await page.locator("#district option").count(), 26);
    assert.equal(await page.locator("#third option").count(), 11);
    assert.equal(await page.locator("#year,#compareYear").count(), 0);
    const choose = (id, value) => page.selectOption("#" + id, value);
    await choose("district", "Galle");
    await page.fill("#score", "1.60041");
    await page.click("#continue");
    assert.match(await page.innerText("#invalid"), /four/);
    await page.fill("#score", "1.6004");
    await page.click("#continue");
    for (const name of ["mainGrade", "sft", "thirdGrade"])
      await page.check('[name="' + name + '"][value="S"]');
    await page.fill("#cgp", "30");
    await page.click("#continue");
    await check("#choices .choice");
    // The picture must list the same programmes as the page, in the same order.
    const sameAsPage = async () => {
      await page.click("#shareOpen");
      await page.waitForSelector("#shareImage:not([hidden])");
      const cards = await page
        .locator(".choice .mark")
        .evaluateAll((marks) =>
          marks.slice(0, 10).map((m) => m.getAttribute("data-save")),
        );
      const alt = await page.getAttribute("#shareImage", "alt");
      assert.deepEqual(alt.match(/\b\d{3}[A-Z]+\b/g), cards);
    };
    for (const sort of ["name", "marginAsc", ""]) {
      await choose("order", sort);
      await sameAsPage();
      if (sort) await page.click("#share form button");
    }
    const [picture] = await Promise.all([
      page.waitForEvent("download"),
      page.click("#shareSave"),
    ]);
    assert.equal(picture.suggestedFilename(), "uniscope-results.png");
    assert.equal(
      await page.evaluate(async () => {
        const image = /** @type {any} */ (
          document.getElementById("shareImage")
        );
        await image.decode();
        return image.naturalWidth;
      }),
      1080,
    );
    await page.click("#share form button");
    await choose("area", "core");
    assert.equal(
      await page.innerText("#count"),
      "18 programmes · 12 institutions",
    );
    await page.fill("#keyword", "102F");
    assert.equal(await page.locator(".choice").count(), 1);
    assert.match(await page.innerText(".choice"), /0.0000 · Met/);
    await page.click(".mark");
    await page.click(".detailsLink");
    await check(".checks");
    assert.match(await page.innerText("#view"), /1.5255/);
    await page.goBack();
    await check("#area");
    assert.equal(await page.inputValue("#keyword"), "102F");
    await go("saved");
    await check("#saved[aria-current]");
    assert.equal(await page.locator(".choice").count(), 1);
    await go("browse");
    await check("#browse[aria-current]");
    assert.equal(await page.locator(".choice").count(), 67);
    assert.equal(await page.locator(".offTag").count(), 7);
    await go("compare");
    await check("#focusDistrict");
    assert.equal(
      await page.locator("#comparisonBody > .scroll tbody tr").count(),
      25,
    );
    await go("check");
    await page.click('a[href="#check"].inline');
    await check("#score");
    assert.equal(await page.inputValue("#score"), "1.6004");
    await choose("stream", "bst");
    await choose("third", "math");
    await page.click("#continue");
    assert.equal(await page.inputValue('[name="mainGrade"]:checked'), "");
    await page.click("#continue");
    await check("#choices");
    await page.click("#reset");
    await check("#score");
    assert.equal(await page.inputValue("#score"), "");
    if (width === 360) {
      const sample = await browser.newPage({
        viewport: { width: 900, height: 580 },
      });
      await sample.setContent(
        '<body style="font:28px/1.8 Arial;margin:46px">G.C.E. Advanced Level Examination<br>District : Galle<br>Z-Score : 1.6004<br>65 Engineering Technology : A<br>67 Science for Technology : B<br>20 Information and Communication Technology : C<br>12 Common General Test : 65</body>',
      );
      const file = {
        name: "results.png",
        mimeType: "image/png",
        buffer: await sample.screenshot(),
      };
      await sample.close();
      const requests = [];
      page.on("request", (r) => requests.push([r.method(), r.url()]));
      await page.fill("#score", "0.75");
      await page.setInputFiles("#sheet", file);
      await page.click("#scan");
      await page.waitForFunction(() =>
        document.querySelector("#scanInfo").textContent.includes("cancelled"),
      );
      assert.equal(await page.inputValue("#score"), "0.75");
      await page.setInputFiles("#sheet", file);
      await page.waitForSelector("#reviewSheet[open]", { timeout: 30000 });
      assert.equal(await page.inputValue("#score"), "0.75");
      await page.click("#apply");
      assert.equal(await page.inputValue("#score"), "1.6004");
      assert.equal(await page.inputValue("#district"), "Galle");
      assert.equal(await page.inputValue("#stream"), "et");
      assert.equal(await page.inputValue("#third"), "ict");
      await page.click("#continue");
      assert.equal(await page.inputValue("#cgp"), "65");
      for (const [id, grade] of Object.entries({
        mainGrade: "A",
        sft: "B",
        thirdGrade: "C",
      }))
        assert.equal(
          await page.inputValue('[name="' + id + '"]:checked'),
          grade,
        );
      await page.check('[name="thirdGrade"][value="A"]');
      await page.click("#continue");
      await check("#choices");
      assert.match(await page.innerText(".heading"), /ICT \(A\)/);
      assert.ok(
        requests.every(
          ([method, url]) =>
            method === "GET" && url.startsWith("http://127.0.0.1:"),
        ),
      );
    }
    // Language switch keeps answers, survives reload and restores English.
    await go("check");
    await page.click("#language");
    assert.equal(await page.innerText("#browse"), "උපාධි පාඨමාලා");
    assert.doesNotMatch(await page.innerText(".lead"), /[\u0d80-\u0dff]/);
    await page.click('[data-district="Matara"]');
    assert.equal(await page.inputValue("#district"), "Matara");
    await check("#district");
    await page.reload();
    await check("#district");
    assert.equal(await page.innerText("#browse"), "උපාධි පාඨමාලා");
    await go("browse");
    await check("#choices .choice");
    await page.click("#language");
    assert.equal(await page.innerText("#browse"), "Degree programmes");
    assert.doesNotMatch(await page.innerText("body > main"), /[\u0d80-\u0dff]/);
    const hits = JSON.parse(await page.evaluate(() => sessionStorage.hits));
    const allowed = [
      "/check",
      "/results",
      "/programmes",
      "/compare",
      "/saved",
      "/degree",
      "check-completed",
      "share-results",
      "scan-result-sheet",
      "switch-to-sinhala",
    ];
    for (const hit of hits) {
      assert.deepEqual(Object.keys(hit).sort(), ["event", "path", "title"]);
      assert.ok(allowed.includes(hit.path), hit.path);
      assert.equal(hit.title, hit.path.replace("/", ""));
    }
    const counted = new Set(hits.map((hit) => hit.path));
    for (const path of allowed)
      if (path !== "scan-result-sheet") assert.ok(counted.has(path), path);
    assert.deepEqual(errors, []);
    await page.close();
    console.log("Browser flow passed at " + width + "px");
  }
} finally {
  await browser?.close();
  server.close();
}
