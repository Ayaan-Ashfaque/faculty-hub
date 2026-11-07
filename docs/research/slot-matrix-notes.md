# Slot matrix: source comparison

Checked 2026-11-06. This is a provisional copy until the owner supplies the official matrix.
The data file is `data/slots/slot-matrix-draft.json`.

## Result

**The grid is confirmed with no cell-level disagreement.** It matches a saved VTOP timetable page
on all 42 cells and all 7 period times. Ten student tools with separate codebases agree on every
cell they show.

**Limits:**

- No official public chart was found.
- The newest VTOP evidence is Winter 2025-26, so Winter 2026-27 itself is not confirmed.
- Both VTOP sources are copies saved in third-party GitHub repos. Their format is VTOP's, but where
  they came from cannot be proved independently.

| Period | Mon | Tue | Wed | Thu | Fri | Sat |
|---|---|---|---|---|---|---|
| 08:30-10:00 | A11 | D11 | A12 | D12 | A13 | D13 |
| 10:05-11:35 | B11 | E11 | B12 | E12 | B13 | E13 |
| 11:40-13:10 | C11 | F11 | C12 | F12 | C13 | F13 |
| 13:15-14:45 | A21 | D21 | A22 | D22 | A23 | D23 |
| 14:50-16:20 | A14 | E14 | B14 | F14 | C14 | D14 |
| 16:25-17:55 | B21 | E21 | B22 | E22 | B23 | D24 |
| 18:00-19:30 | C21 | F21 | A24 | F22 | B24 | E23 |

## Sources

Each grid was rebuilt from the source's raw file and compared by script, except where noted.

| Source | Type | Cells matched | Notes |
|---|---|---|---|
| [VITAMIN-App](https://github.com/Parth-bot-crypto26/VITAMIN-App) `timetable_response.html` | Saved VTOP page | 42/42 | All times match. THEORY rows only, 0 LAB rows |
| [ffcs-timetable-vitb](https://github.com/mkp151203/ffcs-timetable-vitb) `courses/*.html` | Saved VTOP mock registration | Codes only | 146 rows, 34 of 42 codes, no days or times |
| [ultimateffcs.in/bhopal](https://ultimateffcs.in/bhopal) | Student tool | 42/42 | JS bundle and rendered table both match |
| [ffcs-timetable.vercel.app](https://ffcs-timetable.vercel.app/) | Student tool | 42/42 | Same code as ffcs-timetable-vitb (identical hash) |
| [vitb-ffcs-timetable-planner](https://vitb-ffcs-timetable-planner.vercel.app/) | Student tool | 42/42 | Same code as [NEEL-Dev17's repo](https://github.com/NEEL-Dev17/vitb-ffcs-timetable-planner-2025) (identical hash) |
| [faculty-rating ffcs-maker](https://faculty-rating.vercel.app/ffcs-maker) | Student tool | 42/42 | |
| [vit-ffcs.vercel.app](https://vit-ffcs.vercel.app/) | Student tool | 42/42 | |
| [FFCS-PLANNER-VITB](https://github.com/Rudragupta23/FFCS-PLANNER-VITB) | Student tool | 42/42 | |
| [FFCS-VITB-Maker](https://github.com/Cyb3rGhoul/FFCS-VITB-Maker) | Student tool | 42/42 | Oldest commit, 16 Aug 2024, has the same grid and times |
| [VIT-Bhopal-FFCS-Faculty-Ratings](https://github.com/MangalNathYadav/VIT-Bhopal-FFCS-Faculty-Ratings) | Student tool | 42/42 | Has offering data, semester unknown |
| [vit-bhopal-ffcs-builder](https://github.com/prapathaknavnirman-talentx/vit-bhopal-ffcs-builder) | Student tool | 42/42 | Has offering data, created 2026-11-06 |
| [FFCS_Manager](https://github.com/sarthak806/FFCS_Manager) | Student tool | 35/35 | No Saturday row |

The tools may copy each other, so their agreement counts for less than the VTOP match. The
semester of the saved timetable page is inferred from its class id prefix `BL20252605` and its
registration dates of 08 to 10 January 2026. The file has no semester text.

**Checked but not usable:**

| Source | Outcome |
|---|---|
| [vitbhopal.ac.in/ffcs](https://vitbhopal.ac.in/ffcs/) | Explains FFCS, no slot chart |
| [Winter 2026-27 registration page](https://dev.vitbhopal.ac.in/Winter_Semester_26_27_ALL_registration/) | Returns "Session Expired". Login was not attempted |
| [Fall 2026-27 registration page](https://apps.vitbhopal.ac.in/Fall_Semester_26_27_FS_registration/) | 404 |
| `vtop.vitbhopal.ac.in` | 404 at the root URL |
| `ffcs.vitbhopal.ac.in/fallsem2020-21reg/` | Host did not resolve |
| [Statutes and Ordinances PDF](https://vitbhopal.ac.in/wp-content/uploads/2022/08/Statutes-and-Ordinances-VITB.pdf) | **Not checked.** Scanned images that could not be read here |
| [ffcs.devansharora.in](https://ffcs.devansharora.in/) | Vellore only |
| [ffcs-hub.vercel.app](https://ffcs-hub.vercel.app/) | No Bhopal codes, uses another campus's format |

## Answers

### Does a course occupy several slot codes?

Yes. A course is registered as one fixed bundle of codes joined with `+`. These six bundles are real
registrations from the saved VTOP timetable:

| Bundle | L-T-P-J-C | Credits | Codes |
|---|---|---|---|
| `C11` | 1-1-0-0 | 2 | 1 |
| `F11+F12` | 2-1-0-0 | 3 | 2 |
| `D11+D12` | 2-1-0-0 | 3 | 2 |
| `B14+D21` | 2-0-1-0 | 3 | 2 |
| `A21+A22+A23` | 2-1-1-0 | 4 | 3 |
| `C14+E11+E12` | 2-1-1-0 | 4 | 3 |

- Bundles can mix letters and days. `A14+D11+D12` is Monday 14:50, Tuesday 08:30 and Thursday 08:30.
- In the VTOP data, 2, 3 and 4 credits take 1, 2 and 3 codes. This is typical rather than a rule:
  the builder dataset lists CSE2006 as 4 credits on 2 codes.
- Six-code bundles appear only in one third-party dataset, for CSE1021, MAT1003 and MAT1031. Each is
  the union of two 3-code bundles. They are unverified.
- The builder dataset has 18 offerings with slot `NIL`, so some offerings have no timetable cell.

### How do labs work?

**No separate lab codes were found.** Practicals sit inside the same grid codes:

- The VTOP grid has only THEORY rows.
- Cells read like `D21-CSE3011-LP-AB02-404-ALL`, with the type shown as `LT`, `LP` or `LTP`.
- A course with a practical is one class, in one bundle, at one venue.
- There are 0 L-codes in the saved VTOP pages and 0 in the 1,123 and 585 rows of the two offering
  datasets. Those include lab-like courses such as PHY1003, CHY1005 and CSE2006.

**Lab slots do not overlap theory slots**, because there is no second lab timetable. `labSlots` is
`null`.

**Not established:**

- which cell of a bundle is the practical session
- whether a practical runs past 90 minutes
- how a pure lab course appears on VTOP, since none was seen on a VTOP page. The builder dataset's
  one practical course, SST2003, uses a single grid code

### Is there a lunch gap?

No real one. VTOP draws a `Lunch` column between periods 3 and 4, but period 3 ends at 13:10 and
period 4 starts at 13:15. That is the same 5 minutes as every other break, so a student with both
periods has no lunch break.

### Does a code occur in more than one cell?

No. The grid has 42 cells and 42 distinct codes, with exactly one code per cell in every source.

## Clash behaviour needs a decision

This affects Feature 3. VTOP flags some pairs that do not overlap in time, and no source explains
the rule. These rows come from the mock registration pages of 23 December 2025:

| Offered bundle | Registered then | VTOP status |
|---|---|---|
| `A21` | C11, C12, C13 | Clashed with C11 |
| `A21+A22` | C11, C12 | Clashed with C11, C12 |
| `A21+A22+A23` | C11, C12, C13 | Clashed with C11, C12, C13 |
| `D21+D22` | F11, F12 | Clashed with F11, F12 |
| `A21+A23` | C11, C12 | **NONE** |
| `A23` | C11, C12, C13 | **NONE** |
| `B14+D21` | F11, F12 | **NONE** |

Across 84 distinct checks, plain overlap was wrong 6 times and the fixed pair map from
FFCS-PLANNER-VITB was wrong 4 times. In one snapshot `A21+A22` is flagged against C11 while
`A21+A23` is not, so the rule cannot be a simple code-to-code pair.

The real timetable complicates this further. It holds `C11` alongside `A21+A22+A23`, and `F11+F12`
alongside `B14+D21`. So these flags are not an absolute block, at least not in actual registration.

Possible explanations, none proven: VTOP sets clash lists per bundle, the rule protects lunch, or
mock and real registration behave differently.

**Recommendation for the maker:**

- Same code twice: hard clash. All 6 overlap errors were missed clashes, so it gave no false
  positives in this sample.
- `C11-A21`, `C12-A22`, `C13-A23`, `F11-D21`, `F12-D22`, `F13-D23`: a warning such as "VTOP may flag
  this, and you get no lunch break". Do not block them.
- `F13-D23` has no VTOP evidence and comes from one tool only.
- Only offered A2x or D2x against registered C1x or F1x was tested, not the reverse.

## Disagreements

| Topic | Conflict | Outcome |
|---|---|---|
| Grid cells | None | Confirmed |
| Saturday | FFCS_Manager omits it | Keep it, VTOP has a SAT row. E13, F13, D23, D14, D24 and E23 appear in no offering seen |
| Lab codes | The [faculty-rating guide](https://faculty-rating.vercel.app/blog/vit-bhopal-ffcs-complete-guide) lists L1+L2 pairs. ultimateffcs says there are none | No L-codes in real data |
| Lab codes | SmartCampus-360 uses L1+L2 | Coursework project with a generic scheme, disregarded |
| Lunch | VTOP and six tools show a column, two show none, FFCS_Manager says 13:10-13:15 | No real gap |
| Clash rule | See above | **Open** |
| Six-code bundles | One dataset only | **Open**, do not cap at three |
| `A27` | `A24+A24+A27` for ENG2005 in one dataset | Likely a typo (inferred) |
| Credit limits | VTOP says 27 max and 16 min, one README says 29 | Use VTOP's values for Winter 2025-26 |
| A21 on Friday | A search summary claimed an extra Friday 18:00 meeting | False. Not in any raw file, and that cell is B24 |

## Questions for the owner

1. Does the official matrix match this grid for Winter 2026-27?
2. Do students get blocked from taking C11 with A21, or F11 with D21, in real registration?
3. Do first-year courses such as CSE1021 and MAT1003 really use six codes?
4. Do any pure lab courses use anything other than these 42 codes?

## Handling note

The saved VTOP files in those public repos contain a real student's name and registration number.
Nothing personal was copied into this project. Do not import those raw files; use only the derived
grid.
