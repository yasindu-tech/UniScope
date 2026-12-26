// Draws the student's results as one picture, on the device, ready to share.
import { fmt, states, summary } from "./finder.js";
import { disclaimer, general, metadata } from "./degrees.js";
import { translate } from "./i18n.js";
import { scaled } from "./technology.mjs";
import { track } from "./track.js";

const LIMIT = 10;
const WIDTH = 1080,
  PAD = 56,
  FULL = WIDTH - PAD * 2;

/** The first programmes on the results page, in the page's own groups and order. */
export const firstRows = (sections) =>
  sections
    .flatMap(([title, items]) => items.map((x) => ({ x, title })))
    .slice(0, LIMIT);

// Wide banner logos: where the emblem sits (0 left, 1 right), as cropped by .emblem in admissions.css.
const banner = { P: 0.5, T: 0.05, Y: 0, Z: 0 };

const loadImage = (src) =>
  new Promise((done) => {
    const image = new Image();
    image.onload = () => done(image);
    image.onerror = () => done(null);
    image.src = src;
  });

export async function resultImage(data, rows, p, sections) {
  const t = (s) => (document.documentElement.lang === "si" ? translate(s) : s);
  const shown = firstRows(sections),
    more = sections.reduce((n, [, items]) => n + items.length, 0) - LIMIT,
    stats = summary(rows),
    scored = p.district && p.z;
  const logos = await Promise.all(
    shown.map(({ x }) => loadImage(metadata(data, x).logo)),
  );
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  const c = canvas.getContext("2d");
  const family = getComputedStyle(document.body).fontFamily;
  // Setting the height clears the canvas, so measure first and paint afterwards.
  const paint = [];
  const font = (size, weight) => `${weight} ${size}px ${family}`;
  const text = (s, x, y, size, color, weight = 400, width = FULL, align) => {
    c.font = font(size, weight);
    const lines = [""];
    for (const word of s.split(" ")) {
      const next = (lines[lines.length - 1] + " " + word).trim();
      if (c.measureText(next).width > width && lines[lines.length - 1])
        lines.push(word);
      else lines[lines.length - 1] = next;
    }
    lines.forEach((line, i) =>
      paint.push(() => {
        c.font = font(size, weight);
        c.fillStyle = color;
        c.textAlign = align || "left";
        c.fillText(line, x, y + size + i * size * 1.35);
      }),
    );
    return y + lines.length * size * 1.35;
  };
  const box = (x, y, w, h, r, fill, stroke = "") =>
    paint.push(() => {
      c.beginPath();
      c.roundRect(x, y, w, h, r);
      c.fillStyle = fill;
      c.fill();
      if (stroke) {
        c.strokeStyle = stroke;
        c.lineWidth = 2;
        c.stroke();
      }
    });

  // Header
  const head = paint.length;
  paint.push(() => {
    c.save();
    c.translate(PAD, 50);
    c.scale(1.5, 1.5);
    c.fillStyle = "#65ccff";
    c.fill(new Path2D("M1 12 20 3l19 9-19 9Z"));
    c.fillStyle = "#fff";
    c.fill(new Path2D("M8 18v8q12 9 24 0v-8l-12 6Z"));
    c.restore();
  });
  text("UniScope", PAD + 76, 54, 38, "#fff", 750);
  let y = text(t("My university opportunities"), PAD, 134, 54, "#fff", 750);
  y = text(
    [
      t(p.district || "District pending"),
      p.al
        .map((x) => x.id.toUpperCase() + " (" + (x.grade || "?") + ")")
        .join(" + "),
      t("Z-score") + " " + (p.z ? (scaled(p.z) / 10000).toFixed(4) : "—"),
    ].join(" · "),
    PAD,
    y + 10,
    29,
    "#cfe2f5",
    500,
  );
  const tiles = [
    [stats.academic, "Subject matches"],
    [stats.universities, "Institutions matched"],
    [scored ? stats.both : "—", "Met both"],
  ];
  const tile = (FULL - 40) / 3;
  y += 30;
  tiles.forEach(([n, label], i) => {
    const x = PAD + i * (tile + 20);
    box(x, y, tile, 136, 20, "#1d3a5f");
    text(String(n), x + 24, y + 14, 50, "#fff", 750);
    text(t(label), x + 24, y + 84, 25, "#cfe2f5", 500, tile - 40);
  });
  y += 176;
  const headEnd = y;
  paint.splice(head, 0, () => {
    c.fillStyle = "#0e2440";
    c.fillRect(0, 0, WIDTH, headEnd);
  });

  // Programmes
  let group = "";
  shown.forEach(({ x, title }, i) => {
    const m = metadata(data, x),
      logo = logos[i],
      gap = x.latest.comparison.gap10000;
    if (!i && !title) y += 34;
    if (title !== group) {
      group = title;
      y = text(t(title), PAD, y + 34, 31, "#0e294b", 700) + 16;
    }
    const top = y,
      slot = paint.length,
      left = PAD + 122,
      width = FULL - 146 - (gap == null ? 0 : 190);
    y = text(x.course.title, left, y + 18, 30, "#0e294b", 700, width);
    y = text(m.name + " · " + x.code, left, y + 2, 24, "#47607b", 500, width);
    y = text(
      x.years
        .map(
          (v) =>
            v.book.year +
            "  " +
            (v.comparison.mark ?? t(general[v.comparison.status])),
        )
        .join("   ·   "),
      left,
      y + 4,
      24,
      "#264569",
      600,
      width,
    );
    if (!["eligible", "match"].includes(x.state))
      y = text(t(states[x.state]), left, y + 4, 24, "#935600", 600, width);
    y += 20;
    const height = y - top;
    if (gap != null) {
      const right = PAD + FULL - 24,
        middle = top + height / 2;
      text(
        fmt(gap),
        right,
        middle - 36,
        32,
        gap >= 0 ? "#067054" : "#47607b",
        750,
        190,
        "right",
      );
      text(
        "vs " + x.latest.book.year,
        right,
        middle + 8,
        21,
        "#627791",
        500,
        190,
        "right",
      );
    }
    paint.splice(slot, 0, () => {
      c.beginPath();
      c.roundRect(PAD, top, FULL, height, 20);
      c.fillStyle = "#fff";
      c.fill();
      c.strokeStyle = "#d4e2f1";
      c.lineWidth = 2;
      c.stroke();
      if (logo) {
        const at = banner[x.school],
          w = at == null ? logo.width : logo.height,
          k = 78 / Math.max(w, logo.height),
          left = PAD + 61 - (w * k) / 2,
          up = top + height / 2 - (logo.height * k) / 2;
        // These two logos have white lettering.
        if (["P", "T"].includes(x.school)) {
          c.beginPath();
          c.roundRect(left, up, 78, 78, 10);
          c.fillStyle = "#112b48";
          c.fill();
        }
        c.drawImage(
          logo,
          (at ?? 0) * (logo.width - w),
          0,
          w,
          logo.height,
          left,
          up,
          w * k,
          logo.height * k,
        );
      }
    });
    y += 14;
  });
  if (more > 0)
    y = text(
      t("+" + more + " more programmes on UniScope"),
      PAD,
      y + 10,
      27,
      "#115acc",
      700,
    );
  y = text(t(disclaimer), PAD, y + 28, 22, "#47607b");
  y = text(
    (location.host + location.pathname).replace(/\/(index\.html)?$/, ""),
    PAD,
    y + 14,
    26,
    "#115acc",
    700,
  );
  canvas.height = Math.ceil(y + 44);
  c.fillStyle = "#f3f7fc";
  c.fillRect(0, 0, WIDTH, canvas.height);
  paint.forEach((draw) => draw());
  return new Promise((done, fail) =>
    canvas.toBlob(
      (blob) => (blob ? done(blob) : fail(Error("No image"))),
      "image/png",
    ),
  );
}

export const shareDialog = `<dialog id="share" aria-labelledby="shareTitle"><div class="row"><h2 id="shareTitle">Share your results</h2><form method="dialog"><button>Close</button></form></div>
 <p class="micro" id="shareInfo" role="status"></p><img id="shareImage" alt="Picture of your results" hidden>
 <div class="formButtons"><a class="inline" id="shareSave" download="uniscope-results.png" hidden>Save image</a><button class="primary" type="button" id="shareSend" hidden>Share</button></div></dialog>`;

/** `sections` returns what the results page currently shows. */
export function bindShare(data, rows, p, sections) {
  const $ = (id) => /** @type {any} */ (document.getElementById(id));
  let url = "";
  $("shareOpen").onclick = async () => {
    track("share-results");
    const dialog = $("share"),
      info = $("shareInfo");
    for (const id of ["shareImage", "shareSave", "shareSend"])
      $(id).hidden = true;
    info.textContent = "Creating your picture…";
    dialog.showModal();
    try {
      const current = sections();
      const blob = await resultImage(data, rows, p, current);
      const file = new File([blob], "uniscope-results.png", {
        type: blob.type,
      });
      URL.revokeObjectURL(url);
      url = URL.createObjectURL(blob);
      $("shareImage").src = $("shareSave").href = url;
      $("shareImage").alt =
        "Picture of your results: " +
        firstRows(current)
          .map(({ x }) => x.code + " " + x.course.title)
          .join(", ");
      $("shareImage").hidden = $("shareSave").hidden = false;
      info.textContent =
        "This picture shows your district, grades and Z-score. It is made on your device.";
      $("shareSend").hidden = !navigator.canShare?.({ files: [file] });
      $("shareSend").onclick = () =>
        navigator.share({ files: [file], title: "UniScope" }).catch((error) => {
          if (error.name !== "AbortError")
            info.textContent = "Sharing did not work. Save the image instead.";
        });
    } catch {
      info.textContent = "The picture could not be created. Please try again.";
    }
  };
}
