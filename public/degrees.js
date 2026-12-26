import { programmes } from "./programmes.js";
import { icon } from "./icons.js";
import { states, categories, fmt } from "./finder.js";
import { scaled } from "./technology.mjs";
import { options } from "./checker.js";

export const disclaimer =
  "This analysis is based on historical UGC admission cutoffs and published entry qualifications. Meeting a previous year's cutoff does not guarantee admission. Final selection is determined by the University Grants Commission of Sri Lanka.";
export const nqc =
  "NQC means “No Qualified Candidates”. No numerical cutoff was published. Places may have been filled or no candidate may have qualified. It never counts as zero.";
export const base =
  "ET or BST, Science for Technology and an approved third subject, all at S or above in one sitting.";
export const external = (label, url) =>
  `<a class="inline" target="_blank" rel="noopener noreferrer" href="${url}">${label} ${icon("external")}</a>`;
const checkLabel = { pass: "Met", fail: "Not met", review: "Check needed" };
export const general = {
  met: "Met",
  above: "Below cutoff",
  nqc: "NQC",
  no_row: "Not offered",
  score_optional: "No score",
  district_needed: "Select district",
};
const shownScore = (score) =>
  score ? (scaled(score) / 10000).toFixed(4) : "Not entered";

export function metadata(data, x) {
  const [kind, fields, note, links] = programmes[x.code] || ["", "", "", []];
  const [abbr, title, years, medium] = data.awards[x.code] ||
    data.awards[x.id] || [x.id, x.course.title];
  return {
    name: data.schools[x.school],
    ...data.campuses[x.school],
    title: title + (kind === "Degree title" ? " in " + fields : ""),
    abbr,
    years,
    medium,
    kind,
    fields,
    note,
    links,
    ...data.info[x.code],
  };
}
export function bookmark(code, saved) {
  return `<button class="mark" data-save="${code}" aria-label="${saved.has(code) ? "Remove" : "Save"} ${code}" aria-pressed="${saved.has(code)}">${icon("save")}</button>`;
}
function identity(data, x, saved) {
  const m = metadata(data, x);
  return `<div class="topline"><span class="crest emblem ${x.school}" style="--ink:#1658aa"><span>${m.initials}</span><img loading="lazy" alt="" src="${m.logo}"></span><div><h3>${m.name}</h3><div class="uniMeta">${x.code} · ${m.location}</div></div>${bookmark(x.code, saved)}</div>`;
}
function checks(y) {
  return (
    '<ul class="checks">' +
    y.checks
      .map(
        ({ condition, state }) =>
          `<li>${condition}<b class="${state}">${checkLabel[state]}</b></li>`,
      )
      .join("") +
    "</ul>"
  );
}
function rationale(y) {
  if (!y.off) return "Unavailable for this year";
  if (y.state === "match")
    return y.row.documents === "review"
      ? "Confirm O/L certificates and general entry rules."
      : "Check general entry rules before applying.";
  const issue =
    y.checks.find((c) => c.state === "fail") ||
    y.checks.find((c) => c.state === "review");
  if (y.row.type === "review" && y.state !== "failed")
    return "Not named on the Technology pathway list. Confirm with UGC.";
  return issue
    ? (issue.state === "fail" ? "Not met · " : "Confirm · ") + issue.condition
    : "All supplied checks passed";
}
export function historyGrid(x, profile) {
  return `<div class="history"><div><b>Intake</b><b>Cutoff</b><b>Your margin</b></div>${x.years
    .map((y) => {
      const c = y.comparison;
      return `<div><strong>${y.book.year}</strong><span>${c.mark ?? general[c.status]}</span><span class="${c.status === "met" ? "pass" : ""}">${fmt(c.gap10000)}${c.mark ? " · " + general[c.status] : ""}</span></div>`;
    })
    .join(
      "",
    )}</div><div class="row micro"><span>Change <b>${fmt(x.change)}</b></span><span>Your Z-score <b>${shownScore(profile.z)}</b></span></div>
 <p class="trend">${categories[x.category]}</p>`;
}
function statusRows(x) {
  return x.years
    .map(
      (y) =>
        `<p class="decision ${["eligible", "match"].includes(y.state) ? "pass" : y.state === "failed" ? "fail" : y.off ? "review" : ""}">${y.book.year} · ${states[y.state]}${y.off && y.state !== "match" ? " · Subjects " + checkLabel[y.row.subjectStatus].toLowerCase() : ""}</p>`,
    )
    .join("");
}
export function card(data, x, saved, profile, origin) {
  const m = metadata(data, x);
  const curr = x.latest.off ? x.latest : x.years[0];
  return `<article class="choice">${identity(data, x, saved)}<div class="award">${!profile && !x.latest.off ? '<span class="offTag">Not offered in ' + x.latest.book.year + "</span>" : ""}<strong>${x.course.title}</strong><p>${m.abbr}${m.years ? " · " + m.years + " years" : ""}</p></div>
 ${
   profile
     ? historyGrid(x, profile) +
       statusRows(x) +
       '<p class="reason">' +
       rationale(curr) +
       "</p>"
     : `<div class="preview"><b>Entry requirements</b><p>${x.course.summary === "Base triple" ? base : x.course.summary}${curr.off.testKey ? " · Practical required" : ""}</p>
 ${m.fields ? "<b>" + m.kind + "</b><p>" + m.fields.split("|").slice(0, 3).join(" · ") + "</p>" : ""}
 ${x.course.type === "review" ? '<p class="review">Confirm this route with UGC</p>' : ""}</div>`
 }
 <a class="detailsLink" href="#degree/${x.code}/${origin}">View degree details <span>→</span></a></article>`;
}
export function barPlot(entries) {
  const nums = entries.map((a) => (a.value == null ? null : scaled(a.value)));
  const lo = Math.min(0, ...nums.filter((n) => n != null)),
    hi = Math.max(1, ...nums.filter((n) => n != null));
  return entries
    .map(({ label, value }, i) => {
      const n = nums[i],
        start = ((Math.min(n ?? 0, 0) - lo) * 100) / (hi - lo);
      return `<div class="barRow"><b>${label}</b><div class="track"><i style="left:${start}%;width:${(Math.abs(n ?? 0) * 100) / (hi - lo)}%"></i></div><span>${value ?? "—"}</span></div>`;
    })
    .join("");
}

export function detail(data, rows, x, saved, profile, origin, district) {
  const m = metadata(data, x);
  const related = rows.filter((r) => r.school === x.school && r !== x);
  const official = m.links.map(([label, url]) => external(label, url)).join("");
  const fallback = "Confirm with the university";
  return `<a class="inline" href="#${origin}">← Back to ${origin === "results" ? "opportunities" : origin}</a>
 <article class="panel">${identity(data, x, saved)}<h1>${m.title}</h1>
 <p>${x.course.title} · ${m.abbr} · Course ${x.id}</p>
 <div class="facts"><p><b>Duration</b>${m.years ? m.years + " years" : fallback}</p><p><b>Medium</b>${m.medium || fallback}</p><p><b>Institution location</b>${m.location}</p></div>
 ${m.fields ? `<h3>${m.kind}</h3><p>${m.fields.split("|").join(" · ")}</p><p>${m.note}</p>` : ""}
 <p>Apply using ${x.code}. Study areas and later specialisations do not have separate cutoffs. Check the teaching campus and current options with the institution.</p>
 <p><b>Faculty</b> · ${m.faculty || fallback}</p>
 <p><b>Career pathways</b> · ${m.careers || "No verified examples listed. Check the institution’s programme guide."}</p>
 <div class="outlinks">${external("University website", m.site)} ${official}</div></article>
 <div class="panel"><div class="row"><h2>District cutoffs</h2><label>District <select id="detailDistrict">${options([["", "Choose district"], ...data.districts], district)}</select></label></div>
 ${barPlot(x.years.map((y) => ({ label: y.book.year, value: y.comparison.mark })))}
 ${profile ? historyGrid(x, profile) : x.years.map((y) => "<p>" + y.book.year + " · " + (y.comparison.mark ?? general[y.comparison.status]) + "</p>").join("")}
 <p class="micro">${nqc} A dash in the chart means no numerical comparison is available.</p></div>
 <h2>Entry qualifications</h2><p>${base} Check O/L evidence deadlines and the separate university test notices where applicable.</p>
 <div class="twins">${x.years
   .map(
     (
       y,
     ) => `<article class="panel"><h3>${y.book.year} · ${y.off ? (profile ? states[y.state] : "Requirements") : "Not offered"}</h3>
 ${
   y.off
     ? `<p>${y.course.summary}. ${y.course.note}</p><p>${y.off.testKey === "sports-common" ? "Common sports practical required" : y.off.testKey ? "Separate aptitude test required" : "No practical listed"}.</p>
 ${profile ? checks(y) : "<p>Use the score checker for a personalised checklist.</p>"}
 ${external("UGC handbook · pp. " + y.course.pages.join(", "), y.book.release.handbook)}
 ${external("Cutoff source · p. " + y.off.sourcePage + ", col. " + y.off.column, y.book.release.scores)}`
     : "<p>This code is absent from the intake list.</p>"
 }</article>`,
   )
   .join("")}</div>
 <p class="notice">${disclaimer}</p>
 ${related.length ? "<h2>Also at this institution</h2>" + related.map((r) => `<a class="inline" href="#degree/${r.code}/${origin}">${r.code} · ${r.course.title} →</a>`).join("") : ""}`;
}
