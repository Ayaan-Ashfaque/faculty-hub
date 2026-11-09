# Faculty-hub — Project Status

> **Resuming in a new session?** Send this file to Claude and say "continue".
> This file is the single source of truth. Everything needed to pick the work back up is here.
> Claude: read this whole file first, then do the task under **▶ NEXT ACTION**. Update this file after every finished feature.

**Last updated:** 2026-11-07 — Live at https://facultyhub-vitb.vercel.app. Sign-in works. Backgrounds loaded for 270 of 329 faculty. Earlier ratings: 157 matched, tagged "Earlier rating". Second site not imported: needs an export from its owner. Part 8 checks confirmed by Ayaan, including personal Gmail being refused at sign-in. 59 faculty have no background; 12 have no department. Ayaan decided (2026-11-07) to keep people who appear to have left visible.

---

## ▶ NEXT ACTION

1. Deployment is finished, including Part 8. Code is pushed; git identity is set for this repo.
3. Part 8 checks are done (confirmed by Ayaan 2026-11-07).
4. Do not hide people who appear to have left: Ayaan decided to keep them visible (see **Faculty backgrounds**).

The Workflow tool was unavailable in the last session, and the Agent tool needs the user to ask for it, so work was done directly.

---

## What this project is

A website for VIT Bhopal students: faculty ratings, anonymous remarks, faculty backgrounds, a slot matrix, an FFCS practice maker, faculty comparison, and a phone + email directory.

- **Owner:** Ayaan (not a developer: explain things plainly and guide every deployment step).
- **Project folder:** `C:\Users\AYAAN\OneDrive\Desktop\Faculty-hub`
- **Hosting:** Supabase (database and sign-in) + Vercel (website).

---

## Original requirements (keep these exact)

**Themes:** light mode and dark mode.
- Dark mode look: pure black page, `#1b1b1b` panels, `#ff9000` orange accent, white bold text, wordmark "Faculty" in white + "hub" in black on a rounded orange box, two-row header (logo + big search, then an uppercase nav bar), dense 16:9 thumbnail-card grid with small badges, rounded dark pagination squares, chip rows.
- The site must be completely family friendly. No reference to any other website's look, anywhere: not in the UI, code, comments, docs, or commit messages.

**Feature 1 — Faculty database**
1. Anonymous student ratings out of 5 for: evaluation fairness, behaviour, internals, teaching quality. Plus class average:
   - CAT 1 and CAT 2 (out of 50): low = below 25, medium = 25–35, high = 35–50.
   - TEE (out of 100): the same percentages, so low = below 50, medium = 50–70, high = 70–100.
   - The overall cumulative result across CAT 1, CAT 2 and TEE is shown **only** as High / Medium / Low, never as a number.
2. Anonymous remarks for each faculty.
3. Educational background and past work experience, taken from the internet (Google Scholar, LinkedIn, etc.), summarised without technical jargon, with a **Details** button.

**Feature 2 — Slot matrix:** students can download it for reference during FFCS.

**Feature 3 — FFCS maker:** students enter slot time, faculty name, class venue and subject, one at a time, for every subject. The data shows in a slot matrix below the form, so they can practise before real FFCS.

**Feature 4 — Compare faculty** quantitatively on evaluation fairness, behaviour, internals, class average and teaching quality.

**Feature 5 — Directory:** subsection with faculty **phone numbers and official email addresses**. There are no cabin numbers. Emails are public. **Phone numbers need sign-in** (owner's decision, 2026-11-07).

**Feature 6 — Sign-in:** needed only to add a faculty, add a rating, or view phone numbers, and only with an `@vitbhopal.ac.in` account. Viewing ratings needs no login. The site must explicitly say what logging in unlocks.

**Home page ads**
1. VITB Swayamvar: campus dating site. Present it in a posh, not creepy, way without hiding its purpose. Show the link `https://vitb-swayamvar-v2.vercel.app` clearly, plus a "Click Me" button that opens it in a new tab.
2. The text "Numbers of available faculty ratings" + the live count, with subtle graphics.
3. "Contact for paid promotions" + `deeeeeep.space32@gmail.com`.

**Footer (last thing on the page):** "Made by Ayaan and Anurima Singh". Each name opens a new tab: Ayaan → `https://github.com/ayu-rox007`, Anurima Singh → `https://github.com/hey-anurima`. (The name is Anurima. Both links returned 404 on 2026-11-06, and the owner chose to keep them as given.)

---

## Completed features

**Built and tested in a browser, in preview mode, on sample data**
- All six features, home page ads, footer, light and dark themes, guidelines, privacy and terms pages.
- Sign-in UI, with the site stating what login unlocks. Phone numbers are behind sign-in.
- Slot matrix, FFCS maker with clash and lunch warnings, PNG and PDF downloads.
- `DEPLOYMENT_GUIDE.md`, `scripts/seed.mjs`, `scripts/build-faculty.mjs`.

**Test results on 2026-11-07:** 87 logic, database and data tests passed (`npx vitest run`). 70 browser checks passed across 13 pages, both themes, phone and desktop widths (`npx next build`, then `npx playwright test`). ESLint and TypeScript clean. The production build passes.

**Now proven live:** Supabase login, the Before User Created hook (a personal email is refused), and the live database queries. Database rules were otherwise tested on PGlite.

## Pending features

- [x] Live deployment and the Part 8 checks in `DEPLOYMENT_GUIDE.md`
- [ ] Faculty backgrounds: 231 official bios to summarise, then a web search for faculty with no bio
- [ ] Department names mix contact-list labels and website labels (for example "Computing Science and Engineering" and "Computer Science and Engineering (Core)"). 13 people have none. Tidy before or soon after launch

## Waiting on Ayaan

Google Search Console set up on 2026-11-09 (Ayaan's Google account, URL-prefix property, verified by the meta tag in `src/app/layout.tsx`). `/sitemap.xml` submitted: Success, 337 pages. Home page already indexed.

Nothing right now. Decisions made on 2026-11-07:
- Remarks have no word filter, by Ayaan's choice. Names, departments and designations stay filtered. `supabase/allow-remark-language.sql` must be pasted into the SQL Editor for this to apply. Report-and-hide stays on.
- Phone numbers need `@vitbhopal.ac.in` sign-in. Emails are public.
- The paid-promotions box stays visible. Ayaan was told this conflicts with Vercel's free plan and that Vercel can take the site offline. Moving to Pro is needed before taking any money. Off switch: `PROMOTIONS.enabled` in `src/config/site.ts`.
- Backgrounds: official bios first, then web search only for faculty with no bio.
- Faculty list: the 161 contacts plus people on official department and main faculty pages. People seen only on event or club pages are skipped unless they are in the 161.
- The GitHub links stay as given, and the display name is Anurima Singh.
- Dr. L Shakeera and Dr. Sharmasth Vali Y shared one number in the PDF, so both are blank until Ayaan checks.
- Green rows 109 to 111 in the PDF mean nothing, so those people stay.

## Faculty backgrounds

Done: `data/faculty/summaries/01-05.json` come from official college bios. `06.json` comes from college pages and the college research directory (vitbhopal.irins.org, seen through search results only: the site has a bot check, so do not try to get past it), and each entry lists its own `sources`. A summary may carry a `designation` to tell apart two people with one name (both Dr. Abhinav Kumars). Matching now uses email first, then name with initials, because Dr. D. Saravanan's bio once landed on Dr. Saravanan J.

59 faculty have no background: no usable source could be tied to them. Search only with `allowed_domains` set to `vitbhopal.ac.in` and `vitbhopal.irins.org`, and check search summaries against the page: they mixed up people twice. Never use the profile that looks like Nitish Andola's or Swamy Baldev's (irins 343872): its career matches Dr. P. Narendra Babu.

Appear to have left VIT Bhopal: Dr. Ribu Mathew (Manipal, 2023), Dr. Suchetana Sadhukan (UPES, left 2024). Possibly: Dr. Kanchan Lata Kashyap (IIIT Kottayam profile), Dr. Rabia Musheer (own tutoring listing), Dr. Jino Ramson (same name at GlobalFoundries, USA, unconfirmed). Ayaan decided on 2026-11-07 not to hide Dr. Ribu Mathew or Dr. Suchetana Sadhukan, so nothing is hidden. Their phone numbers stay visible to signed-in students. Do not raise this again unless Ayaan asks.

After a change run `node scripts/build-faculty.mjs`, `npm run seed`, `node scripts/build-earlier-ratings.mjs`, `node scripts/apply-earlier-rank.mjs`. The seed never clears a saved background, so remove a wrong one by hand.

`data/faculty/raw-worklist.json` lists bios waiting for a summary (231, about 247,000 characters). Write each batch to `data/faculty/summaries/NN.json` as an array of `{ "name", "summary", "background": { "education": [{ "degree", "field", "institution", "year" }], "experience": [{ "role", "organisation", "period" }], "researchAreas": [], "highlights": [], "sources": [{ "label": "VIT Bhopal faculty page", "url": "https://vitbhopal.ac.in/faculty/" }] } }`. Summaries are 2 or 3 plain sentences with no jargon. Use only facts in the bio, in your own words. Leave out personal email addresses and phone numbers. Never guess. `scripts/build-faculty.mjs` merges these and shrinks the worklist. The faculty list is 328 people, with 260 from official pages, 92 of which match the 161 contacts.

## Current bugs

None known. Details not yet tested live are listed under **Completed features**.

## Database structure

Defined in `supabase/schema.sql`. Run it once in the Supabase SQL Editor.

**`public` (visitors can read, nobody can write directly)**
- `faculty`: profile, `summary`, `background` (json), `background_status`, stored averages (`rating_count`, `avg_evaluation`, `avg_behaviour`, `avg_internals`, `avg_teaching`, `avg_overall`, `rank_score`, `class_average`), `hidden`, `source`.
- `remarks`: `body`, `faculty_id`. Visitors can read only `id`, `faculty_id`, `body`, `created_at`. `report_count`, `hidden`, `reviewed` stay private.
- `directory`: `name`, `department`, `designation`, `email`, `faculty_id`.
- `directory_phones`: `directory_id`, `phone`. Visitors cannot read this table at all.

**`private` (the website cannot reach it)**
- `ratings`: individual scores plus `rater_code`. No user id or email is stored.
- `remark_reports`, `rate_limits`, `blocked_terms`, `app_secrets`.

**Functions the site calls**
- Public: `search_faculty`, `site_stats`, `faculty_departments`, `report_remark`.
- Signed-in `@vitbhopal.ac.in` only: `my_rating`, `submit_rating`, `add_faculty_with_rating`, `get_directory_phones`.
- Auth hook, switched on in the dashboard: `hook_only_vitbhopal`.

**Moderation:** in the Supabase Table Editor, set `hidden` to true on `remarks` or `faculty`. To restore a reported remark, set `hidden` to false and `reviewed` to true. Five reports from different visitors hide a remark automatically. Add words to block in `private.blocked_terms`.

## Important implementation decisions

| Decision | Choice | Why |
|---|---|---|
| Stack | Next.js + TypeScript + Tailwind + Supabase, hosted on Vercel | Matches the required hosting and works free at this scale |
| Node version | 24 LTS, pinned in `package.json` | Proven and supported by Vercel |
| Sign-in | Google, restricted to `@vitbhopal.ac.in` | The domain's mail runs on Google, and Supabase's built-in email allows only 2 emails an hour. `hd` is just a hint. Real checks: the Before User Created hook, `private.require_vit_user`, and the check in `/auth/callback`. A trigger on `auth.users` was dropped because it could stop the whole schema script on a live project |
| Anonymity | A rating stores a one-way code per student + faculty, not a user id | Other students can never see who rated. Someone with full database access and the secret could still compute it, so the privacy page must say "anonymous to other students" and not promise more |
| Remarks | Submitted with a rating, so they need sign-in | Prevents spam. Reporting a remark needs no sign-in |
| Class average input | Students pick Low, Medium or High per exam; each is optional | Students rarely know exact numbers |
| Cumulative class average | Exams weighted by marks (CAT 1 : CAT 2 : TEE = 1 : 1 : 2), rounded to the nearest band | The natural way to combine exams of different sizes |
| Top Rated order | `rank_score` pulls low-count faculty towards 3.5 | One 5-star rating cannot top the list |
| Averages | Stored on `faculty`, updated by a database trigger | Fast, and individual ratings stay private |
| Preview mode | With no Supabase keys, the site runs on made-up "Dr. Demo ..." people | Viewable before deployment. Real names must never go in `src/data/demo.ts`, because those ratings are invented |
| Default theme | Dark | It is the site's identity |
| Directory data | Stored only in Supabase and `data/private/` (git-ignored). Employee IDs dropped | Personal numbers must not reach GitHub |
| Phone numbers | Separate table, read only through `src/lib/directory-phones.ts`, never cached | Cached results are shared between visitors, so a phone number must never enter `src/lib/data` |
| Chart colours | Dark `#d27000 #3987e5 #199e70 #9085e9`, light `#c96a00 #2a78d6 #1baf7a #6250d6` | Passed the colour-blindness validator on `#1b1b1b` and `#ffffff`. `#ff9000` is too light for chart bars but fine for buttons |
| Hosting region | Vercel `bom1` (Mumbai) set in `vercel.json`, Supabase `ap-south-1` | Vercel defaults to the USA |
| Keep-alive | Daily cron to `/api/keep-alive` | Free Supabase projects pause after about 7 days of low activity |
| Contact data corrections | Fixed from the PDF: `lakshmi.d@vitphopal.ac.in` → `vitbhopal`, `mohandas@vitbhopal@ac.in` → `mohandas@vitbhopal.ac.in`, "Sivasankarn" → "Sivasankaran". Ignored a stray number beside row 5 | Obvious typos |

## Rules for all code

- This Next.js version differs from older ones. `cacheComponents` is on: anything reading `cookies()`, `headers()`, `searchParams` or dynamic `params` must sit behind `<Suspense>`, and never inside `use cache`. No `runtime` exports. `middleware.ts` is now `proxy.ts`. Docs are in `node_modules/next/dist/docs/`.
- Set `PREVIEW_SIGNED_OUT=1` to see the signed-out view in preview mode.
- `Math.random()`, `Date.now()` and `crypto.randomUUID()` during rendering need `await connection()` or a `use cache`.
- Pages read data only through `src/lib/data`. After a write, call `updateTag(DATA_TAG)`.
- Colours only through theme tokens (`bg-surface`, `text-ink-2`, ...). Never a raw colour in a component.
- `report_remark` must be called from the browser, so the database sees the visitor's address.
- Login is required only for adding a faculty, adding a rating, and viewing phone numbers. Nothing else.
- Write in plain language. No real faculty in sample data. Never invent facts about a real person.

## Machine setup

- Node 24.22.2 is in `%LOCALAPPDATA%\Programs\nodejs`, Git is in `C:\Program Files\Git`. `gh` is not installed yet.
- Terminals that were already open will not see the new PATH. In those, run this first:
  `$env:Path=[Environment]::GetEnvironmentVariable('Path','User')+';'+[Environment]::GetEnvironmentVariable('Path','Machine')`
- The Desktop lives inside OneDrive. If `npm install` or `next build` gives `EBUSY` or `EPERM` errors, pause OneDrive sync and retry.
- This PC's internet can drop. Prefer `curl.exe --retry` for large downloads.

## Next development tasks

See **▶ NEXT ACTION** at the top.

## Footer links: intentional

The footer GitHub links (`ayu-rox007`, `hey-anurima`) stay as they are on purpose, even though they lead to not-found pages. Ayaan chose this. Do not change them or raise it again.
