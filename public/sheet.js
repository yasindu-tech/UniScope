const names = {
  et: "engineering tech(?:nology)?|ET",
  bst: "bio ?systems? tech(?:nology)?|BST",
  sft: "science for tech(?:nology)?|SFT",
  ict: "information (?:and |& ?)?communication(?: tech(?:nology)?)?|I[ .]*C[ .]*T",
  acc: "account(?:ancy|ing)",
  media: "communication (?:and|&) media studies",
  eng: "(?<!general )english",
};
const normal = (text) =>
  text
    .normalize("NFKC")
    .replace(/[−–—]/g, "-")
    .replace(/[^\S\n]+/g, " ");

// Every subject name in normalised text, with the grade beside or below it.
export function subjectsIn(text, subjects) {
  // A wrapped name can have its grade between the two halves. Move the grade after the name.
  // Lengths are kept so positions still point at the original words.
  let rest = text
    .replace(
      /((?:information|communication) (?:&|and)) (\S{1,3})\n(?:([^\n>]{1,60}) )?(communication tech(?:nology)?|media studies)/gi,
      (_, half, grade, column, end) =>
        half + " " + end + "\n" + grade + (column ? " " + column : ""),
    )
    .replace(/\n/g, " ");
  // Match longer names first, e.g. Home Economics before Economics.
  const ids = Object.keys(subjects.al).sort(
    (a, b) => subjects.al[b].label.length - subjects.al[a].label.length,
  );
  const found = [];
  for (const id of ids) {
    const pattern = new RegExp(
      "\\b(?:" + (names[id] ?? subjects.al[id].label) + ")\\b",
      "gi",
    );
    rest = rest.replace(pattern, (name, start) => {
      found.push({ id, start, end: start + name.length });
      return "#".repeat(name.length);
    });
  }
  return found
    .sort((a, b) => a.start - b.start)
    .map((x) => {
      // OCR often doubles a lone letter in a badge: "Cc". Two letters in a row are ambiguous.
      const grade = rest
        .slice(x.end)
        .match(
          /^[\s:|(\-.=]*([ABCSFW])\1?(?=[\s.)|]|#|$)(?!\s+[ABCSFW]\s)/i,
        )?.[1]
        .toUpperCase();
      return { ...x, grade: grade === "W" ? "F" : grade };
    });
}

// Read labelled values only. Never infer a result from a rank, index or name.
export function extractSheet(raw, { districts, subjects }) {
  const text = normal(raw);
  const subjectsFound = new Set(),
    ungraded = new Set();
  const values = new Map();
  function add(key, value) {
    if (!values.has(key)) values.set(key, new Set());
    values.get(key).add(value);
  }
  for (const [, place] of text.matchAll(
    /\bdistrict\b(?!\s*rank)[\s:=|-]*(?:\d{1,2}[\s:-]*)?([a-z -]+)/gi,
  )) {
    const clean = place
      .toLowerCase()
      .replace(/-/g, " ")
      .replace("moneragala", "monaragala")
      .replace("rathnapura", "ratnapura")
      .replace("mullaittivu", "mullaitivu");
    const district = districts.find((d) =>
      (clean + " ").startsWith(d.toLowerCase() + " "),
    );
    if (district) add("district", district);
  }
  for (const [, score] of text.matchAll(
    /\bz ?[-.]? ?score\b[\s:=|]*([+-]? ?\d?\.\d{1,4})(?![\d.])/gi,
  ))
    add("score", score.replace(" ", ""));
  // The mark must end its line, or the next row's subject number could be taken.
  for (const [, mark] of text.matchAll(
    /\bcommon general (?:test|paper)\b\s*(?:marks?)?[\s:=|-]*(\d{1,3}) ?%? ?(?=\n|$)/gi,
  ))
    if (Number(mark) <= 100) add("cgp", String(Number(mark)));
  for (const { id, grade } of subjectsIn(text, subjects)) {
    if (grade) add(id, grade);
    if (grade || subjects.main.includes(id)) subjectsFound.add(id);
    // "English" and "Art" alone could be the exam medium or part of a name.
    else if (!["eng", "art"].includes(id)) ungraded.add(id);
  }
  const single = (key) =>
    values.get(key)?.size === 1 ? [...values.get(key)][0] : "";
  const only = (ids, from = subjectsFound) => {
    const found = ids.filter((k) => from.has(k));
    return found.length === 1 ? found[0] : "";
  };
  const stream = only(subjects.main),
    third = subjects.third.some((k) => subjectsFound.has(k))
      ? only(subjects.third)
      : only(subjects.third, ungraded);
  return {
    district: single("district"),
    score: single("score"),
    stream,
    third,
    mainGrade: single(stream),
    sft: single("sft"),
    thirdGrade: single(third),
    cgp: single("cgp"),
  };
}

// The first line of ink in a box, enlarged, if it is a single letter of about the given height.
function loneLetter(canvas, left, top, width, height, size) {
  const x = Math.max(0, Math.round(left)),
    y = Math.max(0, Math.round(top)),
    w = Math.round(Math.min(width, canvas.width - x)),
    h = Math.round(Math.min(height, canvas.height - y));
  if (w < 1 || h < 1) return null;
  const { data } = canvas.getContext("2d").getImageData(x, y, w, h);
  const ink = (col, row) => data[(row * w + col) * 4] < 150;
  const columns = Array.from({ length: w }, (_, i) => i);
  const inked = (row) => columns.some((col) => ink(col, row));
  let first = 0;
  while (first < h && !inked(first)) first++;
  let last = first;
  while (last < h && inked(last)) last++;
  const tall = last - first;
  if (tall < size * 0.6 || tall > size * 1.6) return null;
  const used = columns.filter((col) => {
    for (let row = first; row < last; row++) if (ink(col, row)) return true;
    return false;
  });
  const wide = used[used.length - 1] - used[0] + 1;
  if (wide > tall * 1.3) return null;
  const glyph = document.createElement("canvas"),
    scale = 48 / tall,
    edge = 2;
  glyph.width = Math.round(wide * scale) + 60;
  glyph.height = 108;
  const ctx = glyph.getContext("2d");
  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, glyph.width, glyph.height);
  ctx.drawImage(
    canvas,
    x + used[0] - edge,
    y + first - edge,
    wide + edge * 2,
    tall + edge * 2,
    30 - edge * scale,
    30 - edge * scale,
    (wide + edge * 2) * scale,
    (tall + edge * 2) * scale,
  );
  return glyph;
}

export async function readSheet(file, signal, progress, subjects) {
  if (
    !["image/png", "image/jpeg", "image/webp"].includes(file.type) ||
    file.size > 12 * 1024 * 1024
  )
    throw Error("Choose a PNG, JPEG or WebP image up to 12 MB.");
  const image = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  try {
    const scale = Math.min(2, 2200 / Math.max(image.width, image.height));
    canvas.width = Math.round(image.width * scale);
    canvas.height = Math.round(image.height * scale);
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.filter = "grayscale(1)";
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    // Turn the grey grade badges on the official results page white.
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < pixels.data.length; i += 4)
      pixels.data.fill((pixels.data[i] * 255) / 205, i, i + 3);
    ctx.putImageData(pixels, 0, 0);
  } finally {
    image.close();
  }
  const url = (name) => new URL("ocr/" + name, import.meta.url).href;
  const { default: ocr } = await import(url("tesseract.esm.min.js"));
  signal.throwIfAborted();
  let worker;
  const stop = () => worker?.terminate();
  signal.addEventListener("abort", stop, { once: true });
  try {
    worker = await ocr.createWorker("eng", 1, {
      workerPath: url("worker.min.js"),
      workerBlobURL: false,
      corePath: url("core.wasm.js"),
      langPath: url("").slice(0, -1),
      cacheMethod: "none",
      logger: (m) => {
        if (!signal.aborted && m.status === "recognizing text")
          progress(Math.round(m.progress * 100));
      },
      errorHandler: () => {},
    });
    signal.throwIfAborted();
    await worker.setParameters({ tessedit_pageseg_mode: "6" });
    const { data } = await worker.recognize(canvas, {}, { blocks: true });
    let text = "";
    const words = [];
    for (const line of data.blocks
      .flatMap((b) => b.paragraphs)
      .flatMap((p) => p.lines)) {
      for (const word of line.words) {
        const start = text.length;
        text += normal(word.text) + " ";
        words.push({ start, end: text.length - 1, ...word.bbox });
      }
      text = text.trimEnd() + "\n";
    }
    const found = subjectsIn(text, subjects);
    const missing = found.filter(
      (x) => !found.some((y) => y.id === x.id && y.grade),
    );
    if (!missing.length) return text;
    // Read a missed grade again from a tight crop, away from whatever confused its line.
    await worker.setParameters({
      tessedit_char_whitelist: "ABCSFW",
    });
    for (const { id, start, end } of missing) {
      const inside = words.filter((w) => w.start < end && w.end > start);
      // Leave out a badge caught between the halves of a wrapped name.
      const long = inside.filter((w) => w.end - w.start > 3);
      const name = long.length ? long : inside;
      const left = Math.min(...name.map((w) => w.x0)),
        right = Math.max(...name.map((w) => w.x1)),
        top = Math.min(...name.map((w) => w.y0)),
        bottom = Math.max(...name.map((w) => w.y1)),
        height = name[0].y1 - name[0].y0;
      const boxes = [
        // Below the name on phones, to its right on wider screens.
        [left, bottom + height * 0.4, right - left, height * 5],
        [right + height / 2, top - height / 2, canvas.width, height * 2],
      ];
      for (const [x, y, w, h] of boxes) {
        const glyph = loneLetter(canvas, x, y, w, h, height);
        if (!glyph) continue;
        const { data: badge } = await worker.recognize(glyph);
        const grade = badge.text.trim();
        if (/^[ABCSFW]$/.test(grade) && badge.confidence >= 20)
          text += subjects.al[id].label + " " + grade + "\n";
        break;
      }
    }
    return text;
  } finally {
    signal.removeEventListener("abort", stop);
    canvas.width = 0;
    stop();
  }
}
