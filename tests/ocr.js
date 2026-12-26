// Reads generated look-alikes of the official results page, wide and phone layouts.
// All details are invented. Pass image paths to print readings for real sheets instead.
import { chromium } from "playwright";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { server } from "./server.js";

const s = JSON.parse(readFileSync("public/data/subjects.json", "utf8"));
const label = (id) => s.al[id].label.toUpperCase().replace(" AND ", " & ");
const cases = s.third.flatMap((third, i) =>
  [true, false].map((phone, j) => {
    const pick = (n) => "ABCSF"[(i + n + j * 2) % 5];
    return {
      phone,
      overlay: i % 3,
      quality: [45, 65, 85][i % 3],
      want: {
        district: "",
        score: (i % 4 ? "" : "-") + (0.1234 + i * 0.2057).toFixed(4),
        stream: i % 2 ? "bst" : "et",
        third,
        mainGrade: pick(0),
        sft: pick(1),
        thirdGrade: pick(3),
        cgp: "",
      },
    };
  }),
);
function html({ phone, overlay, want }) {
  const fields = [
    ["Name", "EXAMPLE STUDENT NAME"],
    ["Index Number", "1234567"],
    ["NIC Number", "200012345678"],
    ["District Rank", "94"],
    ["Island Rank", "1194"],
    ["Z-Score", want.score],
    ["Subject Stream", label(want.stream)],
  ];
  const grades = [
    [label(want.third), want.thirdGrade],
    [label(want.stream), want.mainGrade],
    [label("sft"), want.sft],
    ["GENERAL ENGLISH", "Absent"],
  ];
  const badge = (g) =>
    `<span style="background:#e6e8e8;padding:4px 9px;font-size:.85em;border-radius:3px">${g}</span>`;
  const body = phone
    ? fields.map(([k, v]) => `<p><b>${k}</b></p><p>${v}</p>`).join("") +
      grades.map(([k, g]) => `<p>❯ &nbsp;${k}</p><p>${badge(g)}</p>`).join("") +
      `<i style="position:absolute;right:12px;top:${1130 + overlay * 75}px;width:100px;height:100px;border-radius:50%;background:#444"></i>`
    : `<div style="display:flex;gap:60px"><table>${fields.map(([k, v]) => `<tr><td style="width:180px;padding:12px 0"><b>${k}</b><td>${v}`).join("")}</table><table>${grades.map(([k, g]) => `<tr><td style="width:360px;padding:12px 0">❯ &nbsp;${k}<td style="padding:12px">${badge(g)}`).join("")}</table></div>`;
  return `<body style="margin:0;padding:20px 60px;position:relative;color:#495057;font:${phone ? "28px" : "23px"}/1.45 Roboto,Arial;${phone ? "text-align:center" : ""}">${body}`;
}

const browser = await chromium.launch();
const failures = [];
const files = process.argv.slice(2);
const real = files.length > 0;
const queue = real ? files : cases;
async function work() {
  const page = await browser.newPage();
  await page.goto("http://127.0.0.1:" + server.address().port);
  await page.waitForSelector("#district");
  for (let item; (item = queue.shift());) {
    let image;
    if (typeof item === "string") image = readFileSync(item);
    else {
      const sheet = await browser.newPage({
        viewport: { width: item.phone ? 720 : 1440, height: 700 },
      });
      await sheet.setContent(html(item));
      image = await sheet.screenshot({
        type: "jpeg",
        quality: item.quality,
        fullPage: true,
      });
      await sheet.close();
    }
    const { text, found } = await page.evaluate(
      async (data) => {
        const load = (path) => import(path);
        const { readSheet, extractSheet } = await load("/sheet.js");
        const all = await (await load("/finder.js")).loadData();
        const blob = await (await fetch(data)).blob();
        const text = await readSheet(
          new File([blob], "sheet.jpg", { type: "image/jpeg" }),
          new AbortController().signal,
          () => {},
          all.subjects,
        );
        return { text, found: extractSheet(text, all) };
      },
      "data:image/jpeg;base64," + image.toString("base64"),
    );
    if (typeof item === "string") console.log(item, found);
    else
      try {
        assert.deepEqual(found, item.want);
      } catch {
        failures.push({ phone: item.phone, want: item.want, found, text });
      }
  }
}
try {
  const total = queue.length;
  await Promise.all([work(), work(), work()]);
  if (!real) {
    for (const f of failures) console.log(f);
    console.log(total - failures.length + "/" + total + " sheets read exactly");
    // A blank asks the student to fill it in. A wrong value is never acceptable.
    for (const { want, found } of failures)
      for (const key of Object.keys(want))
        assert.ok(["", want[key]].includes(found[key]), key);
    assert.ok(failures.length <= 2);
  }
} finally {
  await browser.close();
  server.close();
}
