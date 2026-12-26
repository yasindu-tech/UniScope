import { readFileSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";
import { extractSheet } from "../public/sheet.js";
import { analyse, summary } from "../public/finder.js";
const read = (name) =>
  JSON.parse(readFileSync("public/data/" + name + ".json", "utf8"));
const data = {
  subjects: read("subjects"),
  districts: read("districts").order,
  books: [read("technology-2024"), read("technology-2025")],
};
test("only labelled results are read, including aliases, negatives and zero", () => {
  const result = extractSheet(
    "Name: Example\nDistrict Rank: 24\nDistrict: Moneragala\nZ Score : −0.1234\nBio Systems Technology B\nScience for Technology C\nAccountancy S\nGeneral English A\nCommon General Paper 00",
    data,
  );
  assert.deepEqual(result, {
    district: "Monaragala",
    stream: "bst",
    score: "-0.1234",
    mainGrade: "B",
    sft: "C",
    third: "acc",
    thirdGrade: "S",
    cgp: "0",
  });
});
test("conflicts and incomplete scans require review", () => {
  const result = extractSheet(
    "ET A\nBST S\nICT A\nICT C\nGeneral English A\nZ-Score: 1.23456\nDistrict Rank 60\nCommon General Test: 103",
    data,
  );
  assert.equal(result.stream, "");
  assert.equal(result.thirdGrade, "");
  assert.equal(result.district, "");
  assert.equal(result.score, "");
  assert.equal(result.cgp, "");
});
test("grades are read below a name and beside a wrapped name", () => {
  const phone = extractSheet(
    "District Rank\n91\nZ-Score\n1.6251\nSubject Stream\nENGINEERING TECHNOLOGY\n> INFORMATION & COMMUNICATION\nTECHNOLOGY\nCc\n> ENGINEERING TECHNOLOGY\nB\n> SCIENCE FOR TECHNOLOGY\n",
    data,
  );
  assert.deepEqual(phone, {
    district: "",
    score: "1.6251",
    stream: "et",
    third: "ict",
    mainGrade: "B",
    sft: "",
    thirdGrade: "C",
    cgp: "",
  });
  const wide = extractSheet(
    "Examination > INFORMATION & Cc\nCOMMUNICATION TECHNOLOGY\n> ENGINEERING TECHNOLOGY C\nMIHIRAN > SCIENCE FOR TECHNOLOGY B\n> GENERAL ENGLISH Absent\nSubject ENGINEERING TECHNOLOGY\nStream",
    data,
  );
  assert.equal(wide.thirdGrade + wide.mainGrade + wide.sft, "CCB");
  assert.equal(
    extractSheet("Common General Test\n13 General English A", data).cgp,
    "",
  );
});
test("all 22 subject combinations can be scanned", () => {
  const s = data.subjects;
  for (const a of s.main)
    for (const b of s.third) {
      const result = extractSheet(
        [a, "sft", b]
          .map((k) => s.al[k].examCode + " " + s.al[k].label + " A")
          .join("\n"),
        data,
      );
      assert.equal(result.stream, a);
      assert.equal(result.third, b);
      assert.equal(result.thirdGrade, "A");
    }
});
test("two-step matches do not mark registration or general checks as passed", () => {
  const profile = {
    subjectScreen: true,
    district: "Galle",
    z: "1.6004",
    al: ["et", "sft", "ict"].map((id) => ({ id, grade: "S" })),
  };
  const rows = analyse(data, profile);
  const find = (code) => rows.find((x) => x.code === code);
  assert.equal(find("102F").state, "match");
  assert.equal(find("102F").latest.row.readiness, "review");
  assert.equal(find("103F").state, "failed");
  assert.equal(find("038R").state, "failed");
  assert.equal(find("081E").state, "test");
  assert.equal(summary(rows.filter((x) => x.course.type === "core")).latest, 9);
});
