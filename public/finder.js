import { evaluate, scaled, compare } from "./technology.mjs";

export function latestTwo(releases) {
  const pair = [...releases].sort((a, b) => a.examYear - b.examYear).slice(-2);
  if (pair.length !== 2 || pair[0].examYear === pair[1].examYear)
    throw Error("Two distinct admission cycles are required");
  return pair;
}

export function validate(book, release, districts, schools) {
  if (
    book.examYear !== release.examYear ||
    book.year !== release.year ||
    !Object.keys(book.offerings).length
  )
    throw Error("Unexpected admission cycle");
  for (const [code, row] of Object.entries(book.offerings)) {
    if (
      code !== row.course + row.institution ||
      !schools[row.institution] ||
      !book.courses[row.course]
    )
      throw Error("Invalid offering " + code);
    for (const district of districts) {
      const mark = row.cutoffs[district];
      if (mark !== "NQC" && !/^-?\d+\.\d{4}$/.test(mark))
        throw Error("Invalid cutoff for " + code + " in " + district);
    }
  }
  return book;
}

export async function loadData() {
  const load = async (name) => {
    const response = await fetch("data/" + name + ".json");
    if (!response.ok) throw Error("Unable to load " + name);
    return response.json();
  };
  const [districts, subjects, schools, campuses, awards, releases, info] =
    await Promise.all(
      [
        "districts",
        "subjects",
        "institutions",
        "campuses",
        "awards",
        "releases",
        "programme-info",
      ].map(load),
    );
  const books = await Promise.all(
    latestTwo(releases).map(async (release) => ({
      ...validate(await load(release.file), release, districts.order, schools),
      release,
    })),
  );
  return {
    districts: districts.order,
    subjects,
    schools,
    campuses,
    awards,
    books,
    info,
  };
}

export const states = {
  eligible: "Eligible",
  match: "Subject match",
  failed: "Ineligible",
  pending: "Additional information required",
  test: "Aptitude test required",
  review: "Official confirmation required",
  absent: "Not offered",
};
export const categories = {
  both: "Met both historical cutoffs",
  latest: "Met latest cutoff only",
  previous: "Met previous cutoff only",
  above: "Above my score",
  limited: "Limited historical data",
  none: "No numerical cutoff",
  blank: "Score not entered",
  district: "District not selected",
};
export const fmt = (n) =>
  n == null ? "—" : (n > 0 ? "+" : "") + (n / 10000).toFixed(4);

export function historical(a, b) {
  const change =
    a.mark != null && b.mark != null ? scaled(b.mark) - scaled(a.mark) : null;
  const met = [a, b].map((v) => v.status === "met");
  let category;
  if ([a, b].some((v) => v.status === "district_needed")) category = "district";
  else if (a.mark == null && b.mark == null) category = "none";
  else if (change === null) category = "limited";
  else if ([a, b].some((v) => v.status === "score_optional"))
    category = "blank";
  else
    category = met[0]
      ? met[1]
        ? "both"
        : "previous"
      : met[1]
        ? "latest"
        : "above";
  return { change, category };
}

function decide(row, report, off, subjectScreen) {
  if (!row) return { state: "absent", checks: [] };
  const checks = [
    ...report.checks.filter(
      (c) => c.condition !== "Exam year matches rule year",
    ),
    ...row.reasons,
    {
      condition: "Common General Test ≥ 30% or valid earlier pass",
      state: report.registration,
    },
  ];
  if (off.testKey)
    checks.push({
      condition:
        off.testKey === "sports-common"
          ? "Common sports practical"
          : "Programme aptitude test",
      state: row.test,
    });
  if (
    row.documents !== "pass" ||
    row.reasons.some((x) => x.condition.startsWith("O/L"))
  )
    checks.push({
      condition: "Certified O/L evidence ready",
      state: row.documents,
    });
  let state = "eligible";
  if (row.academic === "fail" || row.test === "fail") state = "failed";
  else if (
    row.type === "review" ||
    checks.some((x) => x.condition === "Confirm stream on result slip")
  )
    state = "review";
  else if (row.test === "review") state = "test";
  else if (
    subjectScreen &&
    row.subjectStatus === "pass" &&
    report.registration !== "fail"
  )
    state = "match";
  else if (row.readiness !== "pass") state = "pending";
  return { state, checks };
}

// Each release is a hypothetical replay of the same grades, never a claim about the student's exam date.
export function analyse({ books, subjects }, profile = null, district = "") {
  const reports = books.map((b) =>
    profile
      ? evaluate(
          {
            ...profile,
            examYear: b.examYear,
            tests: profile.practicals?.[b.year] ?? {},
          },
          b,
          subjects,
        )
      : null,
  );
  const codes = new Set(books.flatMap((b) => Object.keys(b.offerings)));
  return Array.from(codes, (code) => {
    const years = books.map((book, i) => {
      const off = book.offerings[code];
      const course = off ? book.courses[off.course] : null;
      const row = reports[i]?.offerings[code];
      const comparison = row?.comparison ?? compare(book, code, district, null);
      return {
        book,
        off,
        course,
        row,
        comparison,
        ...decide(row, reports[i], off, profile?.subjectScreen),
      };
    });
    const [old, recent] = years;
    const current = recent.off ? recent : old;
    const { course: id, institution: school } = current.off;
    return {
      code,
      id,
      school,
      course: current.course,
      years,
      latest: recent,
      state: current.state,
      ...historical(old.comparison, recent.comparison),
    };
  });
}

export function summary(rows) {
  const active = rows.filter((x) => x.latest.off);
  const counted = (y) => y.state === "eligible" || y.state === "match";
  const eligible = active.filter((x) => counted(x.latest));
  return {
    academic: active.filter(
      (x) => x.latest.row?.academic === "pass" || x.latest.state === "match",
    ).length,
    universities: new Set(eligible.map((x) => x.school)).size,
    both: eligible.filter((x) => x.category === "both" && counted(x.years[0]))
      .length,
    latest: eligible.filter((x) => x.latest.comparison.status === "met").length,
    additional: active.filter((x) => ["test", "pending"].includes(x.state))
      .length,
  };
}

// Ask for evidence only where it could change a result. Test keys are cycle-specific.
export function extraQuestions(student, book, subjects) {
  const profile = { ...student, examYear: book.examYear };
  const report = evaluate({ ...profile, ol: {} }, book, subjects);
  const actual = evaluate(profile, book, subjects);
  const tests = new Map(),
    ol = new Set();
  for (const [code, off] of Object.entries(book.offerings)) {
    const course = book.courses[off.course];
    if (report.offerings[code].subjectStatus === "fail") continue;
    for (const key of Object.keys(course.requirements.ol ?? {})) ol.add(key);
    if (
      course.requirements.mathAlternative &&
      report.offerings[code].reasons.some(
        (reason) =>
          reason.condition.includes("or A/L Mathematics") &&
          reason.state !== "pass",
      )
    )
      ol.add("math");
    if (off.testKey && actual.offerings[code].subjectStatus !== "fail")
      tests.set(
        off.testKey,
        off.testKey === "sports-common"
          ? "Shared sports practical"
          : course.title,
      );
  }
  return { tests, ol };
}
export function needsEarlierResult(student, book, subjects) {
  return (
    evaluate(
      { ...student, examYear: book.examYear, priorValidCGP: false, z: null },
      book,
      subjects,
    ).registration !== "pass"
  );
}
