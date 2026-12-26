# UniScope Technology handoff

Place this extracted folder in the existing GitHub repository as `docs/uniscope-technology/`. Run `node docs/uniscope-technology/reference/test.mjs` from the repository root. No dependency installation is required for these tests. Give the following prompt to Copilot Chat or Codex.

## Prompt for the coding agent

Implement Technology admissions across all 25 Sri Lankan districts in the existing UniScope repository. Work only on ET and BST applicants. Read this file, Technology-Analysis.md, the JSON files, and both reference modules first. Inspect the working repository, respect local instructions and preserve other edits. Run the supplied tests before and after integration. Do not publish automatically.

1. Retain the existing site stack and responsive design. In the original export, public/index.html loads app.js, finder.js, degrees.js and programmes.js. The old two cutoff files hold only three districts. Search the current repository for fixed indexes, default grade assumptions, loops, district colours, 3-column layouts, labels, sample counts, score comparisons and filters. Replace all lookup logic with one year-aware data layer shared by the form, results, details, comparison view and saved items.
2. Copy runtime JSON and the pure reference module, or a tested equivalent, into the deployed static directory. Keep documentation and tests outside it. Load only the selected year. Handle missing files, invalid JSON, unknown years and stale asynchronous responses. Show an error rather than swapping years. Do not depend on PDF fetching, an API or an LLM in the browser.
3. Keep the vertical checker and separate catalogue, results and comparison pages. Use the 25 admission district names, with a searchable selector or accessible native select. Preserve Galle, Matara and Colombo as shortcuts. Use explicit district keys. Let charts show a selected subset and a scrollable all-district table. Never render 25 unreadable tiny bars or use 25 colours as the only distinction.
4. Accept ET or BST, SFT, one of the 11 third subjects, and three separate grades. Let students explore without completing personal details. Support unknown grades and optional Z-score. Keep score and profile in memory. Retain saved Uni-Codes without attaching grades or identifying data. Preserve existing specializations, links and emblems by exact code. If unavailable, use accessible institution initials and a handbook reference, without inventing a course link.
5. Display the three main Technology routes first. Filter by the entered combination. Put handbook-listed additional courses in a separate, clearly labelled optional section. BSc IT remains optional and grade-dependent. Keep the four review-only records out of the matched count. The programme catalogue should remain independent of numerical cutoffs. Use the programme name, course-specific requirements, university options, separate practical result, official source and year in details.
6. Evaluate a course before comparing a score. In exploratory mode show subject matches, outstanding checks and unmet requirements with specific evidence. In a completed profile show “Requirements checked” only when readiness passes. Never label anyone admitted, guaranteed or rejected. Group results by institution, keeping one View details action per matching Uni-Code. Report distinct institutions and distinct choices separately. Preserve the expandable Above my score and No numerical cutoff groups. Do not classify an unanswered requirement as a failure. Omitted scores and unresolved districts are separate states. Do not let a high mark override a failed requirement.
7. Validate both years, every district, all 22 A/L patterns, grade boundaries and special cases. Add automated integration tests and inspect desktop and mobile layouts. Run existing project checks. Summarize changed files, verification results, any missing source evidence and remaining manual reviews.

## Data contract

- `data/technology-2024.json` means 2024 A/L, intake 2024/25. `technology-2025.json` means 2025 A/L, intake 2025/26. Never merge them into a latest-only map. Course IDs are three-character strings. Offering keys are official four-character Uni-Codes. Only compare identical codes across years. A missing offering has no previous comparison.
- `courses[course].type` is core, additional or review. `requirements` holds **additional constraints on the Technology triple only**. All conditions are conjunctive. Absent keys impose no further constraint. An empty object still requires the base triple. main restricts ET or BST. mainGrade and thirdGrade are minima. thirdIn is a list of allowed IDs. ol is a map of minimum grades. mathAlternative is the sole Design substitution. Use the evaluator and tests for exact semantics.
- `offerings[uniCode]` links the course, institution, handbook indexPage, testKey, cutoff pool and sourcePage/column (one-based, excluding district). For H25, sourcePage means the printed page. For Z25 use the PDF page. Tests are pass/fail/unknown for the selected cycle. A null testKey means no listed test. Never copy a test result across years. For 022 the Technology-valid row is preselected, so the data contains no Commerce-only cutoff.
- `districts.json` contains display order, aliases and the additional-quota list. `subjects.json` contains canonical IDs, labels and exam codes. Map aliases before calling the evaluator. `institutions.json` maps suffixes. The 2025 release uses the spelling Monaragala. Normalize Moneragala to this key.
- Marks are decimal strings with four places or NQC. Preserve trailing zeroes. Compare with integer arithmetic. The reference module returns gap10000, equal to the student's score minus the cutoff in units of 0.0001. Do not compare rounded two-decimal labels. Never interpolate an NQC value.
- General, academic, document, registration, practical and score signals are separate. Read the top-level checks and per-offering reasons together. The reference assumes normalized IDs. Missing grades are null. Missing booleans are unknown. False means a confirmed negative answer, not “not yet asked”. The priorValidCGP field means an earlier qualifying result within permitted attempts. Set false if the student confirms no prior qualification. For official stream conflicts, show a correction or review message. The simulator is not an official stream classifier.
- This package provides a simplified normal-intake screen. Student eligibility and application history are self-reported. It does not automate special provisions, medium allocation, later specialization choice or offer prediction.

## Runnable example

Save a local test script next to this file or run the following in an ES module there. In a browser use fetch instead of the Node file reader.

```js
import { readFileSync } from 'node:fs'
import { evaluate } from './reference/technology.mjs'
const load = name => JSON.parse(readFileSync(new URL('./data/'+name+'.json', import.meta.url)))
const book = load('technology-2025')
const report = evaluate({
  examYear: 2025, district: 'Galle', resultStream: 'ET', z: '1.6004',
  al: [{id:'et',grade:'S'}, {id:'sft',grade:'S'}, {id:'ict',grade:'S'}],
  ol: {}, tests: {}, oneSitting: true, attempts: 1, cgp: 30,
  priorValidCGP: false, examEligible: true, historyClear: true
}, book, load('subjects'))
console.log(report.offerings['102F'])
```

Expected result for the example is an exact 102F match. In the core section there are 9 numerical cutoffs met across 6 institutions, 6 above the score and 3 NQC. Additional courses are separate. Repeat with A/L ICT C and O/L English and Mathematics C. Expect subject matches for 038, 075 and 096 and no 026. With Mathematics C as third subject, expect 026 and no 104.

## Release checks

- A calculation at a published threshold meets it. Subtracting 0.0001 changes the result. A blank mark cannot become zero. Numerical negatives are permitted.
- A below-threshold applicant can view programmes. A failed practical changes only the relevant route or shared sports test group. Missing O/L grades trigger a targeted prompt. Unknown history never becomes clearance.
- Clear or re-evaluate an old score report when the student changes profile inputs. Changing the comparison chart's year must leave the checked student profile intact.
- Preserve older bookmarks with an “Unavailable for this year” label, including 082D and 121P–126P in the later intake. Never silently migrate them to a different degree.
- Recheck future UGC notices against the source list. Add a new year as a new file with page evidence and regression tests. Never extrapolate a future cutoff or change earlier records.
