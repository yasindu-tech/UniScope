import { extractSheet, readSheet } from "./sheet.js";
import { icon } from "./icons.js";
import { extraQuestions, needsEarlierResult } from "./finder.js";
import { scaled } from "./technology.mjs";
import { track } from "./track.js";
export const el = (id) => /** @type {any} */ (document.getElementById(id));
export const options = (choices, value = "") =>
  choices
    .map((item) => {
      const [key, label] = Array.isArray(item) ? item : [item, item];
      return (
        '<option value="' +
        key +
        '" ' +
        (value === key ? "selected" : "") +
        ">" +
        label +
        "</option>"
      );
    })
    .join("");
export const districtShortcuts = ["Galle", "Matara", "Colombo"];
const grade = [["", "Pending"], "A", "B", "C", "S", "F"];
const yesNo = [
  ["", "Not sure"],
  ["yes", "Yes"],
  ["no", "No"],
];
export function checker(data, onCheck, onChange) {
  const { districts, subjects: s, books } = data;
  const select = (name, title, choices, value = "", ico = "") =>
    `<label>${title}<span class="${ico ? "field" : ""}">${ico ? icon(ico) : ""}<select name="${name}" id="${name}">${options(choices, value)}</select></span></label>`;
  const subjects = (ids) =>
    ids.map((id) => [id, s.al[id].label + " (" + id.toUpperCase() + ")"]);
  const grades = (id, title) =>
    `<fieldset class="gradeRow"><legend id="${id}Title">${title}</legend><div>${["A", "B", "C", "S", "F", ""].map((g) => `<label><input type="radio" name="${id}" value="${g}" ${g ? "" : "checked"}><span>${g || "Pending"}</span></label>`).join("")}</div></fieldset>`;
  const form = el("app");
  form.innerHTML = `<section id="home"><div class="lead" lang="en" data-no-i18n><div class="wrap"><div class="eyebrow">A/L TECHNOLOGY · SRI LANKA</div>
 <h1>Where could your<br><span>Z-score<svg viewBox="0 0 250 16" preserveAspectRatio="none" aria-hidden="true"><path d="M4 14 Q104 -8 246 9 Q96 4 4 14Z" fill="#ffbd34" stroke="#ffbd34" stroke-width="3"/></svg></span> take you?</h1>
 <p>Explore degrees that fit your subjects and compare your score with both ${books.map((b) => b.year).join(" and ")} admission cutoffs.</p>
 <a class="inline" href="#programmes">${icon("book")} Explore degree programmes →</a></div></div>
 <div class="wrap"><div class="card finder"><form id="matchForm" autocomplete="off">
 <div class="row"><b class="step" id="step"></b><span class="privacy">Private to this tab</span></div>
 <div class="progress"><i></i><i></i></div>
 <section><h2>Your A/L profile</h2>
 <button class="scan" type="button" id="scan"><svg aria-hidden="true" viewBox="0 0 24 24" width="23" height="23" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M4 8V4h4m8 0h4v4M4 16v4h4m8 0h4v-4M2 12h20M8 8h8m-8 8h5"/></svg><span>Upload result sheet<small>Read an English screenshot or photo locally</small></span><b>↑</b></button>
 <input type="file" hidden id="sheet" accept="image/png,image/jpeg,image/webp">
 <div id="scanInfo" role="status"></div>
 <dialog id="reviewSheet" aria-labelledby="reviewTitle"><h2 id="reviewTitle">Check your results</h2><p class="micro">Compare these readings with your original sheet. Applying them replaces the current form. You can edit every field before checking opportunities.</p><dl id="readings"></dl><div class="formButtons"><button type="button" id="discard">Cancel</button><button class="primary" type="button" id="apply">Use these results</button></div></dialog><div class="fields">
 ${select("district", "Admission district", [["", "Choose your district"], ...districts], "", "pin")}
 <div class="quick">${districtShortcuts.map((d) => `<button type="button" data-district="${d}">${d}</button>`).join("")}</div>
 ${select("stream", "Technology stream", subjects(s.main), "et", "building")}
 ${select(
   "third",
   "Third A/L subject",
   s.third.map((id) => [id, id === "ict" ? "ICT" : s.al[id].label]),
   "ict",
   "book",
 )}
 <label>Z-score <span class="field">${icon("chart")}<input id="score" name="z" placeholder="e.g. 1.6004" type="text" aria-describedby="scoreHelp"></span></label>
 <p class="micro" id="scoreHelp">Use up to four decimal places, or leave blank to check subjects only.</p>
 </div></section>
 <section hidden><h2>Subjects & grades</h2>
 <p class="micro">Choose one grade per subject. Leave unknown grades pending.</p>
 <div class="gradeList">${grades("mainGrade", "Technology")}${grades("sft", s.al.sft.label)}${grades("thirdGrade", "Third subject")}</div>
 <div class="fields">
 <label class="testMark">Common General Test (%)<input type="number" min="0" max="100" name="cgp" id="cgp" placeholder="0–100"></label>
 ${select("prior", "Earlier qualifying mark within allowed attempts?", yesNo)}
 <details id="ordinary"><summary>O/L qualifications</summary><p class="micro">For additional degrees. Use grades held by the deadline.</p><div class="fields">
 ${Object.entries(s.ol)
   .map(([key, label]) => select("ol_" + key, label, grade))
   .join("")}
 </div></details></div></section>
 <p id="invalid" role="alert"></p><div class="formButtons"><button type="button" id="back">Back</button><button class="primary" id="continue"></button></div>
 <p class="assumption">Unknown answers stay open for review.</p></form></div></div></section>`;
  const f = el("matchForm");
  let page = 0;
  const steps = Array.from(f.querySelectorAll(":scope > section"));
  function show(n) {
    page = n;
    steps.forEach((node, i) => {
      /** @type {HTMLElement} */ (node).hidden = i !== page;
    });
    f.querySelectorAll(".progress i").forEach((node, i) =>
      node.classList.toggle("filled", i <= page),
    );
    el("step").textContent = "STEP " + (page + 1) + " OF 2";
    el("back").hidden = !page;
    el("continue").textContent = page
      ? "Check My Opportunities"
      : "Continue to grades →";
    f.querySelector(".assumption").textContent = page
      ? "Subject matches only. Registration and practical checks still apply."
      : "Images stay on your device. No upload required.";
    el("invalid").textContent = "";
    if (n !== 0 || f.getBoundingClientRect().top < 0)
      f.closest(".finder").scrollIntoView({ block: "start" });
  }
  const value = (id) =>
    ["thirdGrade", "sft", "mainGrade"].includes(id)
      ? f.elements.namedItem(id).value
      : el(id).value;
  const bool = (id) =>
    value(id) === "yes" ? true : value(id) === "no" ? false : null;

  function profile() {
    return {
      district: value("district"),
      z: value("score").trim(),
      al: [
        { id: value("stream"), grade: value("mainGrade") },
        { id: "sft", grade: value("sft") },
        { id: value("third"), grade: value("thirdGrade") },
      ],
      ol: Object.fromEntries(
        Object.keys(s.ol).map((k) => [k, value("ol_" + k)]),
      ),
      cgp: value("cgp") === "" ? null : Number(value("cgp")),
      priorValidCGP: el("prior").disabled ? null : bool("prior"),
      subjectScreen: true,
    };
  }
  function sync() {
    const prior =
      !value("cgp") ||
      books.every((book) => !needsEarlierResult(profile(), book, s));
    el("prior").disabled = prior;
    el("prior").closest("label").hidden = prior;
    for (const [field, id] of [
      ["mainGrade", "stream"],
      ["thirdGrade", "third"],
    ])
      el(field + "Title").textContent =
        s.al[value(id)]?.label || "Choose subject";
  }
  function extras() {
    const student = profile(),
      ol = new Set();
    for (const b of books)
      extraQuestions(student, b, s).ol.forEach((k) => ol.add(k));
    el("ordinary").hidden = !ol.size;
    for (const k of Object.keys(s.ol))
      el("ol_" + k).closest("label").hidden = !ol.has(k);
  }
  f.oninput = (e) => {
    if (e.target.id === "stream")
      f.querySelector('[name="mainGrade"][value=""]').checked = true;
    if (e.target.id === "third")
      f.querySelector('[name="thirdGrade"][value=""]').checked = true;
    if (["thirdGrade", "sft", "mainGrade"].includes(e.target.name)) extras();
    if (["stream", "third", "cgp"].includes(e.target.id)) sync();
    onChange();
  };
  f.querySelectorAll(".quick button").forEach(
    (b) =>
      (b.onclick = () => {
        el("district").value = b.getAttribute("data-district");
        onChange();
      }),
  );
  const status = el("scanInfo"),
    review = el("reviewSheet"),
    scan = el("scan");
  let job = null;
  const report = (msg) => (status.textContent = msg);
  scan.onclick = () => {
    if (job) {
      job.abort();
      return;
    }
    el("sheet").click();
  };
  el("discard").onclick = () => review.close();
  review.onclose = () => {
    el("readings").replaceChildren();
    el("apply").onclick = null;
  };
  el("sheet").onchange = async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    track("scan-result-sheet");
    const controller = new AbortController();
    job = controller;
    const { signal } = controller;
    const leave = () => {
      if (el("home")?.hidden || !f.isConnected) controller.abort();
    };
    window.addEventListener("hashchange", leave);
    const timer = setTimeout(() => controller.abort("timeout"), 90000);
    const initial = [...scan.childNodes];
    scan.textContent = "Cancel scan";
    el("continue").disabled = true;
    report("Loading the on-device reader…");
    try {
      const text = await Promise.race([
        readSheet(
          file,
          signal,
          (p) => report("Reading result sheet… " + p + "%"),
          s,
        ),
        new Promise((_, reject) =>
          signal.addEventListener("abort", () => reject(signal.reason), {
            once: true,
          }),
        ),
      ]);
      if (!f.isConnected || el("home").hidden || signal.aborted) return;
      const found = extractSheet(text, data);
      if (!Object.values(found).some(Boolean)) {
        report(
          "No results found. Try a clearer crop or enter your details below.",
        );
        return;
      }
      report("");
      // The official results page shows no district, so keep the one already chosen.
      found.district ||= value("district");
      const labels = {
        district: "District",
        score: "Z-score",
        stream: "Technology stream",
        mainGrade: "Technology grade",
        sft: "Science for Technology",
        third: "Third subject",
        thirdGrade: "Third grade",
        cgp: "Common General Test",
      };
      for (const [key, label] of Object.entries(labels)) {
        const dt = document.createElement("dt"),
          dd = document.createElement("dd");
        dt.textContent = label;
        dd.textContent =
          s.al[found[key]]?.label || found[key] || "Not detected";
        if (!found[key]) dd.className = "review";
        el("readings").append(dt, dd);
      }
      el("apply").onclick = () => {
        f.reset();
        for (const id of ["stream", "third"]) {
          const field = el(id);
          if (!found[id] && !field.querySelector('option[value=""]')) {
            const option = new Option(
              "Choose " +
                (id === "third" ? "your third subject" : "your stream"),
              "",
            );
            option.disabled = true;
            field.prepend(option);
          }
        }
        for (const [key, v] of Object.entries(found)) {
          const input = f.elements.namedItem(key === "score" ? "z" : key);
          input.value = v;
        }
        el("ordinary").open = false;
        sync();
        onChange();
        report(
          "Results applied. Check your details and grades before continuing.",
        );
        review.close();
      };
      review.showModal();
    } catch (error) {
      report(
        signal.aborted && signal.reason !== "timeout"
          ? "Scan cancelled."
          : error.message?.startsWith("Choose a PNG")
            ? error.message
            : "Could not read this image. Try a clear English screenshot or enter the fields below.",
      );
    } finally {
      window.removeEventListener("hashchange", leave);
      clearTimeout(timer);
      job = null;
      scan.replaceChildren(...initial);
      f.querySelector("#continue").disabled = false;
    }
  };
  el("back").onclick = () => show(page - 1);
  f.onsubmit = (e) => {
    e.preventDefault();
    if (job || review.open) return;
    try {
      const data = profile();
      if (!value("stream") || !value("third"))
        throw Error("Choose your stream and third subject to continue.");
      if (data.z) scaled(data.z);
      if (page === 0) {
        extras();
        show(page + 1);
      } else onCheck(data);
    } catch (err) {
      el("invalid").textContent = err.message;
    }
  };
  sync();
  show(0);
  return () => show(0);
}
