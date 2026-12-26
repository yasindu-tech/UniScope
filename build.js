import { mkdirSync } from "node:fs";
// Vercel and GitHub Pages serve public/ directly. Generate the runtime copies
// from the supplied handoff, validating the complete pair before writing.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { latestTwo, validate } from "./public/finder.js";
import { programmes } from "./public/programmes.js";
import assert from "node:assert/strict";
const source = "docs/uniscope-technology/";
const read = (path) => JSON.parse(readFileSync(path, "utf8"));
const data = (name) => read(source + "data/" + name + ".json");
const releases = latestTwo(read("public/data/releases.json"));
const districts = data("districts").order,
  schools = data("institutions"),
  subjects = data("subjects");
const campuses = read("public/data/campuses.json");
const codes = new Set();
assert.equal(new Set(districts).size, 25);
assert.equal(subjects.third.length, 11);
for (const release of releases) {
  const book = validate(data(release.file), release, districts, schools);
  for (const [code, off] of Object.entries(book.offerings)) {
    codes.add(code);
    assert.ok(existsSync("public/" + campuses[off.institution].logo), code);
  }
}
for (const code of Object.keys(programmes)) assert.ok(codes.has(code), code);
for (const name of [
  "subjects",
  "districts",
  "institutions",
  ...releases.map((r) => r.file),
]) {
  const path = "data/" + name + ".json";
  writeFileSync("public/" + path, readFileSync(source + path));
}
writeFileSync(
  "public/technology.mjs",
  readFileSync(source + "reference/technology.mjs"),
);
console.log(
  "Built public/ for",
  releases.map((r) => r.year).join(" and "),
  "·",
  codes.size,
  "Uni-Codes",
);

// Local, lazy-loaded browser OCR. These files are also served by GitHub Pages.
const ocr = "public/ocr/";
mkdirSync(ocr, { recursive: true });
for (const [file, target] of [
  ["tesseract.js/dist/tesseract.esm.min.js", "tesseract.esm.min.js"],
  ["tesseract.js/dist/worker.min.js", "worker.min.js"],
  ["tesseract.js-core/tesseract-core-lstm.wasm.js", "core.wasm.js"],
  [
    "@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz",
    "eng.traineddata.gz",
  ],
  ["tesseract.js/LICENSE.md", "LICENSE.md"],
  ["tesseract.js-core/LICENSE", "LICENSE-core.txt"],
  ["tesseract.js/dist/worker.min.js.LICENSE.txt", "worker.min.js.LICENSE.txt"],
  [
    "tesseract.js/dist/tesseract.min.js.LICENSE.txt",
    "tesseract.min.js.LICENSE.txt",
  ],
])
  writeFileSync(ocr + target, readFileSync("node_modules/" + file));
