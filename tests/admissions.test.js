import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  analyse,
  summary,
  latestTwo,
  historical,
  validate,
} from "../public/finder.js";
import { compare, scaled } from "../public/technology.mjs";
const read = (name) =>
  JSON.parse(readFileSync("public/data/" + name + ".json"));
const subjects = read("subjects"),
  districts = read("districts").order,
  schools = read("institutions"),
  releases = latestTwo(read("releases"));
const books = releases.map((r) =>
  validate(read(r.file), r, districts, schools),
);
const data = { books, subjects };
const al = (main = "et", third = "ict", grade = "C") => [
  { id: main, grade },
  { id: "sft", grade },
  { id: third, grade },
];
const student = {
  district: "Galle",
  z: "1.6004",
  al: al(),
  ol: { math: "C", eng: "C", sci: "C", sin: "C" },
  oneSitting: true,
  attempts: 1,
  historyClear: true,
  examEligible: true,
  olEvidenceReady: true,
  cgp: 30,
  priorValidCGP: false,
};
const get = (code, patch = {}) =>
  analyse(data, { ...student, ...patch }).find((x) => x.code === code);
test("25 districts × 22 valid combinations, unique choices and no readiness bypass", () => {
  let n = 0;
  for (const main of subjects.main)
    for (const third of subjects.third)
      for (const district of districts) {
        const rows = analyse(data, {
          ...student,
          district,
          al: al(main, third),
          z: "3.9000",
        });
        assert.equal(rows.length, 67);
        assert.equal(new Set(rows.map((r) => r.code)).size, rows.length);
        for (const i of [0, 1]) {
          const active = rows.filter((x) => x.years[i].off);
          assert.equal(active.length, i ? 60 : 66);
          for (const x of active) {
            const y = x.years[i];
            assert.equal(y.comparison.mark ?? "NQC", y.off.cutoffs[district]);
            assert.equal(
              y.state === "eligible",
              y.row.readiness === "pass" && y.course.type !== "review",
            );
            if (x.id === "038" || x.id === "104")
              assert.equal(y.state === "eligible", third === "ict");
            if (x.id === "026")
              assert.equal(y.state === "eligible", third === "math");
            if (["102", "103"].includes(x.id))
              assert.equal(
                y.state === "eligible",
                x.id === (main === "et" ? "102" : "103"),
              );
          }
        }
        n++;
      }
  assert.equal(n, 550);
});
test("numeric pairs, exact equality, negative values, zero, limited data and NQC", () => {
  const make = (mark) =>
    mark === null
      ? { status: "no_row" }
      : mark === "NQC"
        ? { status: "nqc" }
        : { status: scaled(mark) <= 0 ? "met" : "above", mark };
  for (const [a, b, key] of [
    ["0.0000", "-0.0001", "both"],
    ["0.1000", "0.0000", "latest"],
    ["0.0000", "0.0001", "previous"],
    ["1.0000", "1.1000", "above"],
    ["NQC", "0.0000", "limited"],
    [null, "-0.0701", "limited"],
    [null, "NQC", "none"],
  ]) {
    const h = historical(make(a), make(b));
    assert.equal(h.category, key);
    if (!make(a).mark || !make(b).mark) assert.equal(h.change, null);
  }
  const x = get("102F");
  assert.equal(x.change, 749);
  assert.equal(x.latest.comparison.gap10000, 0);
  assert.equal(get("102F", { z: "1.6003" }).category, "previous");
  assert.equal(get("102F", { z: "" }).category, "blank");
  assert.equal(get("102F", { district: "" }).category, "district");
  assert.equal(get("102E").latest.comparison.status, "nqc");
  assert.equal(scaled("-.1250"), -1250);
  for (const b of books)
    for (const [code, off] of Object.entries(b.offerings))
      for (const [district, m] of Object.entries(off.cutoffs))
        if (m !== "NQC")
          assert.equal(compare(b, code, district, m).gap10000, 0);
});
test("verification, fail, missing, aptitude, and alternate evidence", () => {
  assert.equal(get("038K", { ol: { eng: "C" } }).state, "pending");
  assert.equal(
    get("038K", { ol: { eng: "C", math: "S" }, z: "4" }).state,
    "failed",
  );
  assert.equal(get("038K", { al: al("et", "ict", "S") }).state, "failed");
  assert.equal(get("038K", { olEvidenceReady: false }).state, "pending");
  assert.equal(
    get("024G", {
      al: al("bst", "math"),
      ol: { math: "F", eng: "S", sci: "C" },
    }).state,
    "test",
  );
  assert.equal(get("029W", { al: al("et", "eng") }).state, "review");
  assert.equal(get("102F", { cgp: 29 }).state, "pending");
  assert.equal(get("102F", { cgp: 29, priorValidCGP: true }).state, "eligible");
  assert.equal(get("102F", { historyClear: null }).state, "pending");
  assert.equal(get("102F", { attempts: 4 }).state, "failed");
  assert.equal(get("102F", { resultStream: "BST" }).state, "review");
  const p = {
    practicals: {
      "2024/25": { "sports-common": false },
      "2025/26": { "sports-common": true },
    },
  };
  assert.deepEqual(
    get("081E", p).years.map((y) => y.state),
    ["failed", "eligible"],
  );
  assert.ok(!get("082D").latest.off);
  assert.ok(!get("141D").years[0].off);
  for (const third of ["GIT", "et", "sft", "bst", "generalEnglish"])
    assert.throws(() => get("102F", { al: al("et", third) }));
  const core = analyse(data, { ...student, al: al("et", "ict", "S") }).filter(
    (x) => x.course.type === "core",
  );
  assert.equal(summary(core).latest, 9);
});
test("independent releases, future rule changes, missing or corrupt data", () => {
  const next = structuredClone(books[1]);
  next.courses["102"].requirements.mainGrade = "A";
  const x = analyse({ subjects, books: [books[0], next] }, student).find(
    (x) => x.code === "102F",
  );
  assert.deepEqual(
    x.years.map((y) => y.state),
    ["eligible", "failed"],
  );
  assert.deepEqual(
    latestTwo([{ examYear: 2026 }, ...releases]).map((x) => x.examYear),
    [2025, 2026],
  );
  assert.throws(() => latestTwo([books[0]]));
  assert.throws(() => validate(books[0], releases[1], districts, schools));
  delete next.offerings["102F"].cutoffs.Galle;
  assert.throws(() => validate(next, releases[1], districts, schools));
});
test("published markdown and JSON agree for all 1,450 main-route district entries", () => {
  let book,
    codes,
    n = 0;
  for (const line of readFileSync(
    "docs/uniscope-technology/District-Cutoffs.md",
    "utf8",
  ).split("\n")) {
    if (line.startsWith("## "))
      book = books.find((b) => b.year === line.slice(3).trim());
    if (!line.startsWith("| ")) continue;
    const [district, ...marks] = line
      .split("|")
      .slice(1, -1)
      .map((x) => x.trim());
    if (district === "District") {
      codes = marks;
      continue;
    }
    for (const [i, code] of codes.entries()) {
      assert.equal(book.offerings[code].cutoffs[district], marks[i]);
      n++;
    }
  }
  assert.equal(n, 1450);
});
