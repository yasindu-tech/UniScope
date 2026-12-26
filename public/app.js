import {
  loadData,
  analyse,
  states,
  categories,
  summary,
  fmt,
} from "./finder.js";
import { checker, el, options, districtShortcuts } from "./checker.js";
import { icon } from "./icons.js";
import {
  card,
  detail,
  metadata,
  barPlot,
  bookmark,
  disclaimer,
  nqc,
  external,
  base,
} from "./degrees.js";
import { bindShare, shareDialog } from "./share.js";
import { scaled } from "./technology.mjs";
import { track } from "./track.js";

const ids = ["check", "browse", "compare", "saved"];
const titles = {
  check: "Score checker",
  browse: "Degree programmes",
  compare: "Compare cutoffs",
  saved: "Saved",
};
const active = {
  programmes: "browse",
  results: "check",
  compare: "compare",
  saved: "saved",
};
const links = (rows, schools) =>
  [...new Set(rows.map((x) => x.school))]
    .map((k) => [k, schools[k]])
    .sort((a, b) => a[1].localeCompare(b[1]));
const filter = (id, label, items) =>
  `<label>${label}<select id="${id}">${options(items)}</select></label>`;
const nameOrder = (data, a, b) =>
  data.schools[a.school].localeCompare(data.schools[b.school]) ||
  a.code.localeCompare(b.code);
const val = (id) => el(id)?.value || "";
const empty =
  '<div class="blank"><h3>No programmes to show</h3><p>Try another filter or explore the full catalogue.</p><a class="inline" href="#programmes">Explore degrees →</a></div>';
const scope = [
  ["", "All programmes"],
  ["core", "Technology only"],
  ["102", "Engineering Technology"],
  ["103", "Biosystems Technology"],
  ["104", "BICT"],
  ["other", "Other degrees"],
  ["IT", "BSc IT"],
];
function order(data, sort, a, b) {
  if (sort === "name") return nameOrder(data, a, b);
  if (!sort)
    return (
      (a.course.type === "core" ? 0 : 1) - (b.course.type === "core" ? 0 : 1) ||
      a.code.localeCompare(b.code)
    );
  if (sort === "degree") return a.course.title.localeCompare(b.course.title);
  const number = (c) =>
    sort.startsWith("margin")
      ? c.gap10000
      : c.mark != null
        ? scaled(c.mark)
        : null;
  const left = number(a.latest.comparison),
    right = number(b.latest.comparison);
  if (left == null || right == null)
    return Number(left == null) - Number(right == null);
  return (left - right) * (sort.endsWith("Desc") ? -1 : 1);
}
function dashboard(data, rows, p) {
  const stats = summary(rows);
  const pending = rows.every((x) => x.state === "failed")
    ? "No programmes passed the general checks. Select Ineligible in the eligibility filter to see why."
    : !p.district
      ? "Choose an admission district to compare cutoffs."
      : !p.z
        ? "Enter your Z-score to see cutoff margins."
        : "";
  const metrics = [
    [stats.academic, "Subject matches"],
    [stats.universities, "Institutions matched"],
    [p.district && p.z ? stats.both : "—", "Met both"],
    [p.district && p.z ? stats.latest : "—", "Met latest"],
    [stats.additional, "Further checks"],
  ];
  return `<div class="row heading"><div><h1>Your opportunities</h1><p>${p.district || "District pending"} · ${p.al.map((x) => x.id.toUpperCase() + " (" + (x.grade || "?") + ")").join(" + ")} · Z-score ${p.z ? (scaled(p.z) / 10000).toFixed(4) : "pending"}</p></div>
 <div class="actions"><button id="shareOpen" class="primary">${icon("share")} Share results</button><a class="inline" href="#check">${icon("edit")} Edit answers</a><button id="reset">Start over</button></div></div>
 ${pending ? '<p class="review">' + pending + "</p>" : ""}
 <div class="metrics">${metrics.map(([n, t]) => "<div><strong>" + n + "</strong>" + t + "</div>").join("")}</div>
 <p class="micro">Counts use ${data.books[1].year}. These are subject and score comparisons. Verify your official eligibility, attempts, registration history and required documents before applying.</p>
 <p class="notice">${disclaimer}</p>
 <details class="rules"><summary>How to read your results</summary><p>We apply your answers separately to each historical intake. This does not establish your actual exam cycle. Historical status compares numbers only. A higher score cannot replace a missing qualification. Open a degree for its full checklist. ${nqc}</p></details>${shareDialog}`;
}

function catalogue(data, rows, saved, profile, view) {
  const results = view === "results",
    shortlist = view === "saved";
  const status = [
    ["", "All except ineligible"],
    ...Object.entries(states).filter(
      ([k]) => k !== "absent" && k !== "eligible",
    ),
    ["all", "Include ineligible"],
  ];
  const sorting = results
    ? [
        ["", "Technology first"],
        ["marginDesc", "Highest latest margin"],
        ["marginAsc", "Lowest latest margin"],
        ["cutAsc", "Latest cutoff ↑"],
        ["cutDesc", "Latest cutoff ↓"],
        ["name", "University A–Z"],
      ]
    : [
        ["name", "University A–Z"],
        ["degree", "Degree A–Z"],
      ];
  const page = el("view");
  page.innerHTML =
    (results
      ? dashboard(data, rows, profile)
      : `<h1>${shortlist ? "Saved programmes" : "Degree programmes"}</h1><p>Explore courses by institution, subject or specialisation. No Z-score needed.</p>`) +
    `<div class="filters"><label>Search<input type="search" id="keyword" placeholder="Degree, university or code"></label>
 ${filter("area", "Programme", scope)}${filter("university", "University", [["", "All universities"], ...links(rows, data.schools)])}
 ${results ? filter("eligibility", "Eligibility", status) + filter("cutoffStatus", "Cutoff status", [["", "All histories"], ...Object.entries(categories)]) : ""}
 ${filter("order", "Sort by", sorting)}</div>
 <div class="row"><b id="count" aria-live="polite"></b><button id="clearFilters" class="plain">Clear filters</button></div><div id="choices"></div>`;
  /** @type {[string, any[]][]} What the page shows, also used by the shared picture. */
  let sections = [];
  function draw() {
    const q = val("keyword").trim().toLowerCase().split(/\s+/);
    const area = val("area"),
      school = val("university"),
      state = val("eligibility"),
      hist = val("cutoffStatus");
    const found = rows
      .filter((x) => {
        if (
          (shortlist && !saved.has(x.code)) ||
          (school && school !== x.school)
        )
          return false;
        if (
          area &&
          area !== x.id &&
          !(area === "IT" && ["026", "038"].includes(x.id)) &&
          !(area === "other" && x.course.type !== "core") &&
          !(area === "core" && x.course.type === "core")
        )
          return false;
        if (
          results &&
          ((!state && x.state === "failed") ||
            (state && state !== "all" && state !== x.state) ||
            (hist && hist !== x.category))
        )
          return false;
        const m = metadata(data, x);
        const text = [
          x.code,
          m.initials,
          m.name,
          m.location,
          m.title,
          m.abbr,
          m.fields,
          x.course.title,
        ]
          .join(" ")
          .toLowerCase();
        return q.every((word) => text.includes(word));
      })
      .sort((a, b) => order(data, val("order"), a, b));
    el("count").textContent =
      found.length +
      " programmes · " +
      new Set(found.map((x) => x.school)).size +
      " institutions";
    const grid = (items) =>
      '<div class="choices">' +
      items
        .map((x) => card(data, x, saved, results ? profile : null, view))
        .join("") +
      "</div>";
    let html = "";
    sections = [];
    if (results) {
      const groups = new Map();
      for (const x of found) {
        const title =
          x.state === "failed"
            ? "Ineligible programmes"
            : !x.latest.off
              ? "Earlier intake only"
              : x.state === "review"
                ? states.review
                : !["eligible", "match"].includes(x.state)
                  ? "Additional qualifications required"
                  : categories[x.category];
        if (!groups.has(title)) groups.set(title, []);
        groups.get(title).push(x);
      }
      if (!val("order")) {
        for (const key of [
          ...Object.values(categories),
          "Additional qualifications required",
          states.review,
          "Earlier intake only",
          "Ineligible programmes",
        ]) {
          const items = groups.get(key);
          if (items) sections.push([key, items]);
          if (items)
            html +=
              '<details class="bucket" open><summary>' +
              key +
              " (" +
              items.length +
              ")</summary>" +
              grid(items) +
              "</details>";
        }
      } else {
        const open = found.filter((x) => x.state !== "failed");
        if (open.length) sections.push(["", open]);
        if (groups.has("Ineligible programmes"))
          sections.push([
            "Ineligible programmes",
            groups.get("Ineligible programmes"),
          ]);
        html =
          grid(open) +
          (groups.has("Ineligible programmes")
            ? "<h2>Ineligible programmes</h2>" +
              grid(groups.get("Ineligible programmes"))
            : "");
      }
      el("shareOpen").disabled = !found.length;
    } else html = grid(found);
    el("choices").innerHTML = found.length
      ? html
      : shortlist && !saved.size
        ? '<div class="blank"><h2>Your shortlist is empty</h2><p>Use the bookmark on any programme to save it on this device.</p><a class="inline" href="#programmes">Browse programmes →</a></div>'
        : empty;
  }
  const controls = page.querySelector(".filters");
  controls.oninput = draw;
  el("clearFilters").onclick = () => {
    controls.querySelectorAll("select").forEach((s) => (s.selectedIndex = 0));
    el("keyword").value = "";
    draw();
  };
  if (results) bindShare(data, rows, profile, () => sections);
  draw();
  return draw;
}
function comparison(data, rows, focus) {
  const districtSelect = filter("focusDistrict", "District", data.districts);
  const table = (items) =>
    `<div class="scroll"><table><thead><tr><th>District</th>${data.books.map((b) => "<th>" + b.year + "</th>").join("")}<th>Change</th></tr></thead><tbody>${items.join("")}</tbody></table></div>`;
  const courses = Array.from(
    new Map(rows.map((x) => [x.id, x.course.title])),
    ([k, t]) => [k, k + " · " + t],
  ).sort();
  el("view").innerHTML =
    `<h1>Compare cutoffs</h1><p>Compare the same Uni-Code across two admission cycles.</p><div class="filters compareFilters">${filter("course", "Course", courses)}${filter("institution", "Institution", [])}${districtSelect}</div><div id="comparisonBody"></div>`;
  el("focusDistrict").value = focus || districtShortcuts[0];
  el("course").value = "102";
  function pick() {
    el("institution").innerHTML = options(
      links(
        rows.filter((x) => x.id === val("course")),
        data.schools,
      ),
    );
    draw();
  }
  function draw() {
    const code = val("course") + val("institution"),
      x = rows.find((r) => r.code === code);
    const values = (d) => x.years.map((y) => y.off?.cutoffs[d]);
    const line = (d) => {
      const [a, b] = values(d);
      const change =
        a && b && a !== "NQC" && b !== "NQC" ? scaled(b) - scaled(a) : null;
      return (
        '<tr class="' +
        (d === val("focusDistrict") ? "selectedRow" : "") +
        '"><th>' +
        d +
        "</th><td>" +
        (a ?? "Not offered") +
        "</td><td>" +
        (b ?? "Not offered") +
        "</td><td>" +
        fmt(change) +
        "</td></tr>"
      );
    };
    const district = val("focusDistrict");
    const subset = Array.from(new Set([district, ...districtShortcuts])).slice(
      0,
      3,
    );
    el("comparisonBody").innerHTML =
      `<div class="panel"><div class="row"><h2>${x.course.title} · ${code}</h2><a href="#degree/${code}/compare" class="inline">Degree details →</a></div>
 <div class="plotGroup">${subset
   .map(
     (d) =>
       "<div><h3>" +
       d +
       "</h3>" +
       data.books
         .map((b, i) => {
           const mark = values(d)[i];
           return [b.year, mark ?? "Not offered"];
         })
         .map(
           ([y, m]) => '<div class="row micro">' + y + "<b>" + m + "</b></div>",
         )
         .join("") +
       "</div>",
   )
   .join("")}</div>
 ${barPlot(data.books.flatMap((b, i) => subset.map((d) => ({ label: d + " · " + b.year, value: /^-?\d/.test(values(d)[i]) ? values(d)[i] : null }))))}</div>
 <details class="panel"><summary>Compare institutions in ${district}</summary><div class="scroll"><table><thead><tr><th>Institution</th>${data.books.map((b) => "<th>" + b.year + "</th>").join("")}</tr></thead><tbody>${rows
   .filter((r) => r.id === x.id)
   .map(
     (r) =>
       '<tr><th><a class="inline" href="#degree/' +
       r.code +
       '/compare">' +
       data.schools[r.school] +
       "</a></th>" +
       r.years
         .map(
           (y) =>
             "<td>" + (y.off?.cutoffs[district] ?? "Not offered") + "</td>",
         )
         .join("") +
       "</tr>",
   )
   .join("")}</tbody></table></div></details>
 <h2>All admission districts</h2><p class="micro">${nqc}</p>${table(data.districts.map(line))}`;
  }
  el("course").onchange = pick;
  el("institution").onchange = el("focusDistrict").onchange = draw;
  pick();
}
async function start() {
  const data = await loadData();
  const rows = analyse(data);
  const known = new Set(rows.map((x) => x.code));
  let saved = new Set();
  try {
    saved = new Set(
      JSON.parse(localStorage.getItem("uniscope-saved") || "[]").filter(
        (code) => known.has(code),
      ),
    );
  } catch {}
  el("savedN").textContent = saved.size;
  let profile = null,
    report = [],
    district = "",
    redraw = null;
  const invalidate = () => {
    profile = null;
    report = [];
  };
  const mount = () =>
    checker(
      data,
      (input) => {
        profile = input;
        report = analyse(data, input);
        district = input.district;
        track("check-completed");
        location.hash = "results";
      },
      invalidate,
    );
  let edit = mount();
  const view = document.createElement("section");
  view.id = "view";
  view.className = "wrap page";
  document.querySelector("main").append(view);
  document
    .querySelectorAll("[data-icon]")
    .forEach((node) =>
      node.insertAdjacentHTML(
        "afterbegin",
        icon(node.getAttribute("data-icon")),
      ),
    );
  el("references").innerHTML =
    `<p>${base} We check each historical intake separately. Confirm the admission district from your records, not the exam centre. The Common General Test requires 30% or an applicable earlier result. Consult §§1.2 and 1.5–1.7 for registration, attempts and evidence.</p>
 ${data.books.map((b) => "<h3>" + b.year + "</h3>" + external("UGC admissions handbook", b.release.handbook) + external(b.release.source, b.release.scores)).join("")}
 <p>${nqc} Review-only courses are absent from the Technology pathway lists. Check directly with UGC. Special provisions and later specialisation allocation require separate review.</p><p>${disclaimer}</p><p>Only saved Uni-Codes and your language choice are kept on this device. Scores and answers stay in this tab until reset or reload. We count anonymous visits and button use with GoatCounter, without cookies. Your answers are never included.</p>`;
  el("menu").onclick = (e) => {
    if (e.target.closest("a")) el("menu").hidePopover?.();
  };
  el("source").onclick = el("guideBtn").onclick = () => el("notes").showModal();
  document.addEventListener(
    "load",
    (e) => {
      const target = /** @type {HTMLElement} */ (e.target);
      if (target?.matches?.(".emblem img"))
        target.parentElement.classList.add("loaded");
    },
    true,
  );
  document.addEventListener("click", (e) => {
    const b = /** @type {Element} */ (e.target).closest("[data-save]");
    if (!b) return;
    const code = b.getAttribute("data-save");
    if (saved.has(code)) saved.delete(code);
    else saved.add(code);
    try {
      localStorage.setItem("uniscope-saved", JSON.stringify([...saved]));
    } catch {}
    el("savedN").textContent = saved.size;
    if (location.hash === "#saved") redraw();
    else {
      b.outerHTML = bookmark(code, saved);
      el("view")
        .querySelector('[data-save="' + code + '"]')
        .focus({ preventScroll: true });
    }
  });
  let prior = "",
    scroll = 0;
  function route() {
    const [route, code, from] = location.hash.slice(1).split("/");
    const origin = ["saved", "programmes", "compare", "results"].includes(from)
      ? from
      : "programmes";
    let page =
      route === "degree" && known.has(code)
        ? "degree"
        : Object.hasOwn(active, route)
          ? route
          : "check";
    if (page === "results" && !profile) {
      location.replace("#check");
      return;
    }
    if (page !== prior) track(page, false);
    el("check").href =
      profile && page !== "results" && page !== "check" ? "#results" : "#check";
    const context = page === "degree" ? origin : page;
    const nav = active[context] || "check";
    ids.forEach((id) => {
      if (id === nav) el(id).setAttribute("aria-current", "page");
      else el(id).removeAttribute("aria-current");
    });
    el("home").hidden = page !== "check";
    view.hidden = page === "check";
    const restoring = prior === "degree" && page === view.dataset.return;
    if (page === "degree") {
      if (prior !== "degree") {
        scroll = window.scrollY;
        view.dataset.return = prior;
        const cache = document.createElement("div");
        cache.id = "cache";
        cache.hidden = true;
        while (view.firstChild) cache.append(view.firstChild);
        view.after(cache);
      }
      if (prior === "compare") district = val("focusDistrict");
      const draw = () => {
        const source =
          profile && origin === "results"
            ? report
            : analyse(data, null, district);
        const x = source.find((r) => r.code === code);
        view.innerHTML = detail(
          data,
          source,
          x,
          saved,
          origin === "results" ? profile : null,
          origin,
          origin === "results" && profile ? profile.district : district,
        );
        el("detailDistrict").onchange = (e) => {
          district = e.target.value;
          draw();
        };
        if (profile && origin === "results")
          el("detailDistrict").disabled = true;
        document.title = x.course.title + " · UniScope";
      };
      draw();
    } else {
      document.title = titles[nav] + " · UniScope";
      if (restoring) {
        view.replaceChildren(...Array.from(el("cache").childNodes));
        if (["programmes", "results", "saved"].includes(page)) redraw?.();
      } else if (page === "compare") comparison(data, rows, profile?.district);
      else if (page !== "check") {
        redraw = catalogue(
          data,
          page === "results" ? report : rows,
          saved,
          profile,
          page,
        );
        if (page === "results")
          el("reset").onclick = () => {
            invalidate();
            el("home").remove();
            view.remove();
            edit = mount();
            el("app").append(view);
            location.hash = "check";
          };
      }
      el("cache")?.remove();
    }
    if (page === "check" && prior) {
      edit();
      el("check").href = "#check";
    }
    prior = page;
    window.scrollTo(0, restoring ? scroll : 0);
  }
  window.onhashchange = route;
  route();
}
start().catch((error) => {
  console.error(error);
  el("app").innerHTML =
    '<div class="panel wrap" role="alert"><h2>Admission data unavailable</h2><p>Both releases are required. Please reload the site using the web server.</p><button onclick="location.reload()">Retry</button></div>';
});
