# Faculty-hub deployment notes

Researched 2026-11-06 from official docs, the open-source Supabase Auth code, and live checks run on this PC.
Written for someone who has never deployed a website.

Evidence tags used below:

- **[Docs]** stated in official documentation
- **[Code]** read in the Supabase Auth source code (master branch, 2026-11-06)
- **[Tested]** checked directly from this PC today
- **[Inference]** my reasoning from the sources, not stated outright
- **[Unconfirmed]** could not be confirmed, so verify on screen

Button names change often. If a label differs slightly, follow the closest match on screen.

---

## 0. Read this first: eight things that change the plan

1. **Vercel's free plan does not allow ads or paid promotions.** The site's "contact for paid promotions" block conflicts with the Hobby plan once money is involved. See section 5.7. This needs a decision from the owner.
2. **Nothing is installed yet.** Git, GitHub CLI, Node.js and npm are all missing on this PC. Only winget is present. [Tested] See section 4.2.
3. **New Supabase tables are invisible to the website until you run GRANT statements.** This is a 2026 change that catches people out. See section 1.5.
4. **Vercel runs server code in the USA by default.** With a Mumbai database, every query would cross the world. Set the function region to `bom1`. See section 5.4.
5. **Free Supabase projects pause after about 7 days of low activity.** Semester breaks are the risk. See section 1.8.
6. **The `hd` setting does not secure sign-in.** It only tidies the Google account picker. The real check must run on the server. See section 2.7.
7. **Only one person's commits will deploy on Vercel Hobby.** Ayaan should own the repo and the Vercel project. Arunima's commits may be blocked. See section 5.8.
8. **`faculty-hub.vercel.app` looks taken.** Plan on a different free address. See section 5.9.

---

## What costs money

| Item | Cost | Needed? |
|---|---|---|
| Supabase Free | $0 | Yes |
| Vercel Hobby | $0 | Yes, but non-commercial only |
| GitHub Free | $0, includes unlimited private repos | Yes |
| Git, GitHub CLI, Node.js | $0 | Yes |
| Google sign-in setup | No charge found in the flow. [Unconfirmed] I found no page saying outright that OAuth setup never needs a billing account | Yes |
| **Vercel Pro** | **$20/month** plus tax, 1 deploying seat, includes $20 usage credit. Extra deploying seats $20/month each. Usage past the credit is billed on demand | **Required once the site is commercial** |
| Supabase Pro | From $25/month. Removes inactivity pausing | Optional |
| Supabase custom domain | $10/month on top of a paid plan | Optional, cosmetic |
| Your own domain | Varies by seller, renews yearly | Optional |

Vercel prices exclude GST and other taxes. Vercel's default spend notification is at $200 per cycle, so set a lower one if you go Pro.

Sources: https://vercel.com/docs/plans/pro-plan , https://vercel.com/pricing , https://supabase.com/pricing , https://supabase.com/docs/guides/platform/manage-your-usage/custom-domains , https://docs.github.com/en/get-started/learning-about-github/githubs-plans

---

## Order of work

Some steps need a value from a later step, so follow this order:

1. Create the Supabase project and copy its Google callback URL (section 1 and 3.1).
2. Create the Google client using that callback URL (section 2).
3. Turn on Google in Supabase and turn off the other sign-in methods (section 3).
4. Install the tools and push the code to GitHub (section 4).
5. Deploy on Vercel and note the final web address (section 5).
6. Go back and enter that address in Supabase, Google and Vercel (section 3.3 and 2.4).
7. Redeploy and test with a real @vitbhopal.ac.in account (section 6).

---

## 1. Supabase

### 1.1 Create the project

1. Go to https://supabase.com/dashboard and create an account. Shortcut for a new project: https://database.new
2. Create a new project inside your organization.
3. Enter the project details and wait for the database to start.
4. **Save the database password** in a safe place.

The docs confirm a password is set at creation, but do not list the form fields. Expect organization, project name, password and region. [Unconfirmed on exact labels]

Sources: https://supabase.com/docs/guides/getting-started/quickstarts/nextjs , https://supabase.com/docs/guides/getting-started/tutorials/with-nextjs

### 1.2 Pick the region

Choose **South Asia (Mumbai), `ap-south-1`**. It is the only India region listed.

Pick it directly. The general "APAC" option places the project wherever capacity allows, so it could land elsewhere.

I did not confirm whether a region can be changed later, so treat this choice as permanent.

Source: https://supabase.com/docs/guides/platform/regions

### 1.3 The "Automatically expose new tables" checkbox

This appears at project creation. Leave it at its default. Our SQL will include explicit GRANT statements, which is the new standard. See section 1.5.

Source: https://supabase.com/changelog/45329-breaking-change-tables-not-exposed-to-data-and-graphql-api-automatically

### 1.4 Find the project URL and API keys

1. Open your project.
2. Go to **Settings > API Keys** for all keys.
3. The **Connect** panel also shows the project URL and a publishable key.

| Key | Looks like | Where it goes | Safety |
|---|---|---|---|
| Publishable | `sb_publishable_...` | Browser, safe in `NEXT_PUBLIC_` variables | Row Level Security (RLS) applies |
| Secret | `sb_secret_...` | Server only, never in `NEXT_PUBLIC_` variables | **Bypasses RLS**, treat like a master password |
| `anon` and `service_role` | Long JWTs | Do not use on a new project | Legacy |

**Surprise:** the legacy keys are being deprecated, with a deadline of the end of 2026. Use the new publishable and secret keys from day one.

Variable names from the Next.js guide: `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.

Sources: https://supabase.com/docs/guides/api/api-keys , https://supabase.com/docs/guides/getting-started/quickstarts/nextjs

### 1.5 Run SQL, and the GRANT rule

1. Open the **SQL Editor** in the Dashboard.
2. Paste the SQL file.
3. Click **Run**.

Every new table needs all three of these:

```sql
grant select on public.your_table to anon;
grant select, insert, update, delete on public.your_table to authenticated;
grant select, insert, update, delete on public.your_table to service_role;

alter table public.your_table enable row level security;
-- then add policies
```

Tighten the grants per table. For example, `anon` should only get `select`, and only on tables that are meant to be public.

**Surprises:**

- New projects have defaulted to this since 2026-05-30. It was scheduled to reach all projects on 2026-10-30. I found no notice confirming that final step happened, but a new project is covered either way.
- A missing grant gives error `42501`, "permission denied for table". The response includes a hint showing the GRANT needed.
- Tables made with SQL do **not** get RLS automatically. Tables made in the Table Editor do.
- With RLS on and no policy, the website gets no rows back, with no error.
- The `postgres` role bypasses RLS. So a query that works for you as the admin proves nothing about what the website can see. The docs do not spell out which role the SQL Editor uses for RLS, but the timeouts page says the Dashboard runs as `postgres`. [Inference]

Sources: https://supabase.com/changelog/45329-breaking-change-tables-not-exposed-to-data-and-graphql-api-automatically , https://supabase.com/docs/guides/database/tables , https://supabase.com/docs/guides/database/postgres/row-level-security , https://supabase.com/docs/guides/database/postgres/timeouts

### 1.6 SQL Editor size limit

- **Pasted SQL size:** I found **no documented limit**. [Unconfirmed] Searches of the docs and GitHub found none, and the Studio constants file I read defines no size cap. That file is only one part of Studio, so a limit elsewhere is possible.
- **Time limit:** Dashboard queries have a maximum of **60 seconds**.
- **Practical advice:** split big seed scripts into several smaller runs. Use CSV import for bulk rows. Session-level `set statement_timeout` does not work in the Dashboard.

Sources: https://supabase.com/docs/guides/database/postgres/timeouts , https://github.com/supabase/supabase/blob/master/apps/studio/components/interfaces/SQLEditor/SQLEditor.constants.ts

### 1.7 CSV import

1. Open the **Table Editor**.
2. For a new project click **+ New table**. For an existing table click **Insert**.
3. Choose **Import Data from CSV**.
4. Follow the on-screen steps.

The limit is **100 MB** per file, far more than a faculty list needs.

The docs do not describe header matching rules, so make the CSV column names exactly match the table's column names. [Inference]

Source: https://supabase.com/docs/guides/database/import-data

### 1.8 Free plan limits

| Limit | Free plan |
|---|---|
| Active projects | 2 (paused ones do not count) |
| Database size | 500 MB per project |
| Disk | Fixed 2 GB, read-only mode starts at 95% used |
| Monthly active users | 50,000 |
| Egress (data sent out) | 5 GB, plus 5 GB cached |
| File storage | 1 GB, 50 MB max per file |
| Edge Function calls | 500,000 |
| Automatic backups | **None** |
| Logs | 1 day. Auth audit logs 1 hour |

Going over a quota does not cost money on the Free plan. "You will not be charged" is stated in the docs. Instead:

- You get an email and a grace period under the Fair Use Policy.
- Requests can then fail with a `402` error.
- Restrictions lift at the next billing cycle, or sooner if you upgrade.

The database limit uses the **average daily size across the billing period**, so deleting data does not lift a restriction straight away.

Sources: https://supabase.com/pricing , https://supabase.com/docs/guides/platform/database-size , https://supabase.com/docs/guides/platform/manage-your-usage/egress , https://supabase.com/docs/guides/platform/cost-control

### 1.9 Project pausing

- **Trigger:** low activity over a 7-day period. You get a warning email about a week before, then a confirmation.
- **What counts:** Dashboard visits and API calls. A few database requests a day is typically enough, but no exact threshold is published.
- **Effect:** the database stops, so ratings will not load and sign-in will fail. [Inference]
- **Fix:** Dashboard > select the project > **Resume project** > confirm. Data and settings return.
- **Restore window:** up to **1 year** per the current docs. A 2024 announcement said 90 days. Act fast rather than rely on either.
- **Prevention:** only a paid plan guarantees no pausing.

**Suggested safeguard:** a Vercel cron job once a day that reads one row. Hobby allows daily runs, timed within about an hour. This is a mitigation, not a guarantee, because Supabase publishes no threshold and I found no statement on whether scheduled pings count. Vercel also labels Cron Jobs as legacy, moving to Schedules, so check the current option when building it.

**No automatic backups on Free.** Export ratings by hand before exams and breaks.

Sources: https://supabase.com/docs/guides/platform/free-project-pausing , https://github.com/orgs/supabase/discussions/27497 , https://vercel.com/docs/cron-jobs/usage-and-pricing

---

## 2. Google sign-in

### 2.1 Does VIT Bhopal mail run on Google? Yes, the evidence is strong

Checked with `Resolve-DnsName` from this PC on 2026-11-06. [Tested]

| Record | Result |
|---|---|
| MX | `aspmx.l.google.com` (priority 1), `alt1` and `alt2.aspmx.l.google.com` (5), `alt3` and `alt4.aspmx.l.google.com` (10) |
| SPF | `v=spf1 include:zeptomail.net.in include:_spf.google.com ~all` |
| DKIM | A key exists at `google._domainkey.vitbhopal.ac.in` |
| Site verification | A `google-site-verification` record is present |

Google says Workspace accounts from before 2023 may have older MX values beginning with "aspmx", and that these are still supported. So this fits a long-standing Workspace domain.

**Limits of this evidence:** DNS proves the domain's mail goes through Google. It does not prove the education edition, the admin settings, or that every student has a `hd` value. One real sign-in test settles that (section 6).

Source: https://knowledge.workspace.google.com/admin/domains/set-up-mx-records-for-google-workspace

### 2.2 Internal vs External: choose External

| | Internal | External |
|---|---|---|
| Who can sign in | Only members of the Google Cloud Organization that owns the project | Anyone with a Google account |
| Needs | A project owned by that organization | Nothing special |
| Verification | Exempt | Not mandatory if only basic scopes are used |
| Others see | `org_internal` error | Consent screen |

Internal would be the neat answer, but it needs the project to sit inside VIT Bhopal's own Google organization. A personal Gmail account cannot do that. [Inference] Even if a student account could, an anonymous faculty-rating site should not live under the college's admin control. That second point is my judgement.

**So: use a personal Google account and choose External.** External lets any Google account reach the sign-in screen, which is why section 2.7 matters.

Sources: https://support.google.com/cloud/answer/15549945 , https://support.google.com/cloud/answer/13464323

### 2.3 Set up Google Auth Platform

1. Open https://console.developers.google.com/auth/overview and sign in with the Google account you want to own this long term.
2. Create a project, for example `Faculty-hub`.
3. Click **GET STARTED**.
4. **App information:** name it `Faculty-hub` and pick your support email.
5. **Audience:** choose **External**.
6. **Contact information:** enter an email you check. Accept the policy and finish.
7. Open **Data Access** > **Add or Remove Scopes**. Select `openid`, `.../auth/userinfo.email` and `.../auth/userinfo.profile`. Save. **Add nothing else.**

Avoid names resembling Google or other organizations' brands.

Sources: https://support.google.com/cloud/answer/15544987 , https://supabase.com/docs/guides/auth/social-login/auth-google , https://developers.google.com/workspace/guides/configure-oauth-consent

### 2.4 Create the Web OAuth client

1. Open **Clients** > **CREATE CLIENT**.
2. Application type: **Web application**.
3. **Authorized JavaScript origins:** add your site's address with no path. Add `http://localhost:3000` during development. After Vercel gives you the address, come back and add it, for example `https://your-site.vercel.app`. Supabase advises removing localhost before production.
4. **Authorized redirect URIs:** paste the **Callback URL from the Supabase Google provider page** (section 3.1). Copy it, do not retype it. It ends in `/auth/v1/callback`.
5. Click **CREATE**.
6. **Copy the Client ID and Client Secret immediately.** The full secret is shown only once. If you lose it, you must rotate it.

Google does not allow wildcards here. That should not stop previews, because in this flow Google only redirects to the Supabase callback, and Supabase then sends the user on to the site using its own Redirect URLs list (section 3.3). [Inference] You do not need to add each preview address to Google.

If Google refuses the redirect URI because of its domain, add `<project-ref>.supabase.co` under **Branding > Authorized domains**. Google's help says domains should be registered there first, but Supabase's guide does not mention this step. [Unconfirmed which applies]

Redirect changes can take 5 minutes to a few hours to work. A mismatch shows `redirect_uri_mismatch`.

**Surprise:** an OAuth client with no activity for six months is deleted automatically. Google emails 30 days before, and it can usually be restored within 30 days after.

Sources: https://support.google.com/cloud/answer/15549257 , https://support.google.com/cloud/answer/15549049 , https://supabase.com/docs/guides/auth/social-login/auth-google

### 2.5 Testing vs In production

| | Testing | In production |
|---|---|---|
| Normal rule | 100 listed test users, warning screen, 7-day expiry | Any Google account |
| **With only `openid`, `email`, `profile`** | **Users need not be listed, see no warning, and do not expire after 7 days** | Same open access |

**Surprise:** I confirmed that exception in the raw text of Google's Audience page. So **the 100-user cap does not apply to this app** while it requests only basic scopes. Adding any other scope removes the exception.

**Recommendation:** open **Audience** and click **Publish app** so the status is In production, once the site's home and privacy pages are live. Testing with basic scopes also works, so it is a safe fallback if publishing raises a problem.

Source: https://support.google.com/cloud/answer/15549945

### 2.6 Verification

- Basic scopes (`openid`, `email`, `profile`) are non-sensitive. Google says app verification is **not mandatory** for apps using only non-sensitive scopes.
- **Brand verification** is optional here. It is only needed to show your app name and logo on the consent screen. Google says the name appears only after verification.
- **Leave the logo blank** to avoid triggering this. [Inference]
- Brand verification requires a homepage and privacy policy on a domain you own and have verified in Search Console. `vercel.app` is on the Public Suffix List [Tested], and I could not confirm whether a `*.vercel.app` address can pass. Plan on not doing it.

**What students will see:** the consent screen shows `<project-ref>.supabase.co`. It looks a little untidy, but it works. Fixing it needs Supabase Pro plus the custom domain add-on, about **$35/month**. Not worth it.

**Documents disagree:** Google's OAuth 2.0 Policies say every production app must have a public home page on a verified domain you own, linking to terms and a privacy policy. The verification help says verification is not mandatory for non-sensitive scopes. To stay safe, **build a home page describing the site, plus `/privacy` and `/terms` pages linked from it.** That is cheap, and honest given what the site does with email addresses.

Sources: https://support.google.com/cloud/answer/13463073 , https://support.google.com/cloud/answer/13464323 , https://developers.google.com/identity/protocols/oauth2/production-readiness/brand-verification , https://developers.google.com/identity/protocols/oauth2/policies , https://supabase.com/docs/guides/platform/custom-domains , https://publicsuffix.org/list/public_suffix_list.dat

### 2.7 Restricting to @vitbhopal.ac.in

**The `hd` parameter is only a hint.** Google says it streamlines the sign-in screen and warns not to rely on it for access control, because browser requests can be altered. Your server must check who actually signed in. Google names the `hd` value inside the signed ID token as the one to trust.

**Layer 1, convenience, in the browser:**

```js
await supabase.auth.signInWithOAuth({
  provider: 'google',
  options: {
    redirectTo: getURL(),
    queryParams: { hd: 'vitbhopal.ac.in', prompt: 'select_account' },
  },
})
```

Supabase Auth passes unknown query parameters on to Google, and `hd` is not on its reserved list. [Code: `internal/api/external.go`, `custom_oauth_admin.go`]

**Layer 2, the real gate: a Before User Created hook.** It runs before an account is created, and can refuse it.

- It is available on the Free plan. Enable it at **Authentication > Hooks**, choosing the SQL (Postgres function) type.
- Reject with `{"error": {"http_code": 403, "message": "..."}}`.
- It fires for Google sign-ups. [Code: `external.go` line 207 calls `triggerBeforeUserCreatedExternal`]
- Google's `hd` is stored as `custom_claims.hd` in the identity data, and the hook's pending user is built from that data. So it should appear at `event->'user'->'user_metadata'->'custom_claims'->>'hd'`. [Code: `oidc.go`, `provider.go`, `hooks.go`] **This path is read from code, not tested. Log a real event once to confirm.**
- Check both `hd` and the email domain, and refuse when either is missing or wrong.
- Turn the hook on **before anyone signs in**. It does not affect accounts that already exist.
- The docs' SQL example allows unlisted domains by default. Do not copy that behaviour. Ours must refuse by default.

**Layer 3, database rules (RLS):** on tables students write to, require the `email` value from `auth.jwt()` to end in `@vitbhopal.ac.in`.

**Do not use `user_metadata` in RLS policies.** Supabase warns users can edit it themselves, so the `hd` value there can be faked after sign-up. It is only trustworthy inside the hook, before the account exists. [Inference from the RLS docs and the code]

Google also says not to rely on the email domain to identify Workspace users. That is why the hook checks `hd`. Faking the email route would still need control of a real `@vitbhopal.ac.in` mailbox. [Inference]

**Design note:** `auth.users` holds each student's real email, so ratings are anonymous to other students, not to whoever runs the database. Never store user IDs in publicly readable rating rows without thinking this through. The privacy page should say this plainly.

Sources: https://developers.google.com/identity/openid-connect/openid-connect , https://supabase.com/docs/guides/auth/auth-hooks , https://supabase.com/docs/guides/auth/auth-hooks/before-user-created-hook , https://supabase.com/docs/guides/database/postgres/row-level-security , https://github.com/supabase/auth/blob/master/internal/api/provider/oidc.go , https://github.com/supabase/auth/blob/master/internal/api/hooks.go

### 2.8 Risk: the college can block this, and first-years are the likely case

Workspace admins control third-party sign-in. I cannot see VIT Bhopal's settings from outside.

- **Adults, default:** any third-party app is allowed.
- **Stricter admin options:** basic sign-in only (we would pass), or no third-party apps (we would be blocked).
- **Users marked under 18 in Education editions:** unconfigured apps are **blocked by default**, unless the admin allows basic-info apps. They see a message with an option to request access.

A 17-year-old first-year could be blocked if the college uses age labels. **Test with a first-year account.** If blocked, the only fixes are the college admin allowing the app, or adding email login with a paid or free-tier email provider.

Sources: https://knowledge.workspace.google.com/admin/apps/control-which-apps-access-google-workspace-data , https://knowledge.workspace.google.com/admin/getting-started/editions/manage-access-to-unconfigured-third-party-apps-for-users-designated-as-under-18

---

## 3. Connect Google to Supabase

### 3.1 Enable the Google provider

1. In Supabase open **Authentication > Sign In / Providers > Google**.
2. Copy the **Callback URL** shown there. Use it in section 2.4.
3. After creating the Google client, come back and paste the **Client ID** and **Client Secret**.
4. Turn Google **on** and save.

Source: https://supabase.com/docs/guides/auth/social-login/auth-google

### 3.2 Turn off what we do not need

1. On **Sign In / Providers**, open **Email** and turn it **off**. The docs do not describe this exact toggle. [Unconfirmed on the label]
2. Make sure **Allow anonymous sign-ins** is **off**. I could not confirm the hosted default, so check it. The docs link this setting from both the Auth general page and the Providers page.
3. **Keep "Allow new users to sign up" ON.** If it is off, new Google users are refused with "Signups not allowed for this instance". [Code: `external.go`]
4. Leave manual linking off.

Sources: https://supabase.com/docs/guides/auth/general-configuration , https://supabase.com/docs/guides/auth/auth-anonymous

### 3.3 URL Configuration (do this after Vercel gives you the address)

Open **Authentication > URL Configuration**.

1. **Site URL:** your production address, for example `https://your-site.vercel.app`. It starts as `http://localhost:3000`, and leaving it there is a classic bug.
2. **Redirect URLs**, add:

```text
http://localhost:3000/**
https://*-<your-vercel-slug>.vercel.app/**
https://your-site.vercel.app/auth/callback
```

Replace the slug with your Vercel team or account slug. Use the real callback path from the code.

Pattern rules: `*` matches anything except `.` and `/`. `**` matches everything, including `/`. Supabase recommends exact paths for production, and wildcards only for local work and previews.

Source: https://supabase.com/docs/guides/auth/redirect-urls

### 3.4 Why Google sign-in and not email codes

Supabase's built-in email service cannot serve this site:

- It is capped at **2 emails per hour**, for the whole project.
- It only delivers to members of your Supabase organization. Others get "Email address not authorized".
- Supabase says it is not meant for production.
- Custom SMTP removes the recipient limit, starting at 30 emails per hour, and needs a third-party email account.

Google sign-in sends no email, and every student already has the account. It is the right choice.

Sources: https://supabase.com/docs/guides/auth/rate-limits , https://supabase.com/docs/guides/auth/auth-smtp

---

## 4. GitHub, when you have never used Git

### 4.1 Create the account

1. Go to https://github.com/signup.
2. Use your **personal email**, not a college one, so you keep it after graduating.
3. Verify your email when asked.
4. Turn on two-factor authentication. It is strongly recommended.

Source: https://docs.github.com/en/get-started/start-your-journey/creating-an-account-on-github

### 4.2 GitHub CLI vs GitHub Desktop

| | GitHub CLI (`gh`) | GitHub Desktop |
|---|---|---|
| Install | Git and gh (2 commands) | 1 app |
| Sign in | One browser approval | One browser sign-in |
| First upload | 1 command, Claude can run it | Add folder, commit, Publish, tick private |
| Every later update | Claude runs it for you | You click Commit and Push |
| Works with Claude Code | **Yes** | No, it is a separate app |
| Gives terminal `git` | Yes | Docs do not say so |

**Recommendation: GitHub CLI.** You do one browser approval, and Claude does everything else from then on. That is the fewest steps over the life of the project, because Claude needs terminal Git anyway. GitHub Desktop is the better choice only if you will be working without Claude.

Winget package IDs below were confirmed on this PC: Git.Git 2.56.0.4, GitHub.cli 2.103.3, OpenJS.NodeJS.LTS 26.13.0. [Tested]

### 4.3 Steps (recommended route)

1. Open **Terminal** from the Start menu.
2. Install the tools, one line at a time:

```powershell
winget install --id Git.Git -e --source winget
winget install --id GitHub.cli --source winget
winget install --id OpenJS.NodeJS.LTS -e --source winget
```

3. **Close Terminal and open a new one**, so Windows finds the new tools.
4. Check they work: `git --version`, `gh --version`, `node -v`.
5. Sign in with `gh auth login`. Run this yourself in the Terminal window, because it asks questions.
   - Choose **GitHub.com**.
   - Choose **HTTPS**.
   - Answer **Yes** to authenticating Git with your GitHub credentials.
   - Choose to log in with a web browser, copy the one-time code, paste it in the browser, and approve.
6. Set your identity. Use an email that is verified on your GitHub account:

```powershell
git config --global user.name "Ayaan"
git config --global user.email "your-github-email@example.com"
```

7. Before the first upload, check `.gitignore` lists `.env*` and `node_modules`. **Secrets must never reach GitHub.**
8. From here Claude can run this for you:

```powershell
git init -b main
git add .
git commit -m "Initial commit"
gh repo create faculty-hub --private --source=. --remote=origin --push
```

**Private repo, please.** Faculty phone numbers or seed files in a public repo would be visible to the world.

**Practical caution, from experience and not a cited source:** this project sits inside OneDrive. Syncing `node_modules` and `.git` can cause slowness and file-lock errors. If installs fail strangely, pause OneDrive sync, or move the project out of OneDrive.

Sources: https://cli.github.com/manual/gh_auth_login , https://cli.github.com/manual/gh_repo_create , https://docs.github.com/en/github-cli/github-cli/quickstart , https://raw.githubusercontent.com/cli/cli/trunk/docs/install_windows.md , https://git-scm.com/install/windows

### 4.4 Alternative: GitHub Desktop

1. Install it from https://desktop.github.com or with `winget install --id GitHub.GitHubDesktop -e`.
2. **File > Options > Accounts > Sign Into GitHub.com**.
3. **File > Add local repository**, then pick the project folder.
4. Click **Publish repository**. **Tick "Keep this code private"**. Publish.

Sources: https://docs.github.com/en/desktop/overview/getting-started-with-github-desktop , https://docs.github.com/en/desktop/adding-and-cloning-repositories/adding-an-existing-project-to-github-using-github-desktop

---

## 5. Vercel

### 5.1 Sign up

1. Go to https://vercel.com/signup.
2. Choose **Continue with GitHub** and authorize Vercel. This also becomes your login.
3. Choose the Hobby plan if asked. [Unconfirmed on the exact screen]

Use the same GitHub account that owns the repo.

Source: https://vercel.com/docs/accounts

### 5.2 Import the repo

1. Go to https://vercel.com/new, or on the dashboard click **Create New > Project**.
2. Pick the `faculty-hub` repository. If it is missing, grant Vercel access to it on GitHub when prompted.
3. On the settings page, set the **project name**. This decides your free address. Try `facultyhub-vitb`, which looked free today. See section 5.9.
4. **Framework Preset:** Next.js. It should detect this itself.
5. **Root Directory:** leave as it is, unless the app is in a subfolder.
6. Open **Environment Variables** and add the values from section 5.3.
7. Click **Deploy**.

Your first deployment is always a production deployment. After that, every push to `main` redeploys automatically.

Sources: https://vercel.com/docs/projects/managing-projects , https://vercel.com/docs/git , https://vercel.com/docs/git/vercel-for-github

### 5.3 Environment variables

Add these in **Project > Environment Variables**. Enter a name and value, tick the environments, click **Save**.

| Name | Value | Type |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL | Config |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | `sb_publishable_...` | Config |
| `NEXT_PUBLIC_SITE_URL` | Your production address | Config |
| `SUPABASE_SECRET_KEY` | `sb_secret_...`, only if server code needs it. Our own name, match the code | **Secret** |

- You can paste a whole `.env` file into the **Key** field, or use **Import .env**.
- **Secret** values cannot be read back after saving.
- **Changes only apply to new deployments.** After editing a variable, redeploy.
- `NEXT_PUBLIC_` values are built into the browser code. Never put a secret in one.

Sources: https://vercel.com/docs/environment-variables , https://vercel.com/docs/environment-variables/managing-environment-variables

### 5.4 Set the function region to Mumbai (do not skip)

**Surprise:** Vercel runs functions in **Washington, D.C. (`iad1`)** for all new projects. With the database in Mumbai, each server query would make a long round trip.

1. Open the project > **Settings > Functions**.
2. Under **Function Regions**, choose **Mumbai (`bom1`)**.
3. Redeploy.

Or put it in the code, so it cannot be forgotten, in `vercel.json`:

```json
{ "regions": ["bom1"] }
```

Hobby allows a single region, which is all we need.

Sources: https://vercel.com/docs/functions/configuring-functions/region , https://vercel.com/docs/regions

### 5.5 Node version

- The default for new projects is the latest LTS on Vercel: **26.x**. 24.x and 22.x are also available.
- Node 20 was deprecated on 2026-10-01. Do not use it.
- The Windows install above gives Node 26.13.0, which matches.
- Pin it in `package.json` with `"engines": { "node": "26.x" }`. I did not check Next.js support for Node 26 specifically, so confirm that at build time. Use `24.x` on both sides if anything misbehaves.

Sources: https://vercel.com/docs/functions/runtimes/node-js/node-js-versions , https://vercel.com/changelog/node-js-20-is-being-deprecated

### 5.6 Hobby plan limits

| Resource | Included |
|---|---|
| Data transfer | 100 GB/month |
| Function invocations | 1,000,000/month |
| Active CPU | 4 hours/month |
| Provisioned memory | 360 GB-hours/month |
| Image transformations | 5,000/month |
| Deployments | 100/day |
| Runtime logs | 1 hour |

**Surprise:** Hobby has no pay-as-you-go. If you exceed a limit, you usually wait until 30 days have passed before using that feature again. Avoid running many images through Vercel's image optimizer.

Sources: https://vercel.com/docs/plans/hobby , https://vercel.com/docs/limits/fair-use-guidelines

### 5.7 Hobby plan and commercial use: the big one

**What the terms say, exactly:**

- Terms of Service, Section 4 (last updated 2026-10-19): "You shall only use the Services under a Hobby plan for your personal or non-commercial use."
- Fair Use Guidelines (updated 2026-09-14): "Hobby teams are restricted to non-commercial personal use only. All commercial usage of the platform requires either a Pro or Enterprise plan."
- Commercial usage is defined there as any deployment "used for the purpose of financial gain of anyone involved in any part of the production of the project".

**Listed examples of commercial use:**

- Requesting or processing payment from visitors
- Advertising the sale of a product or service
- Being paid to create, update or host the site
- Sites whose main purpose is affiliate linking
- "The inclusion of advertisements", including platforms like Google AdSense

**Listed exception:** asking for donations is not commercial use.

**What this means for Faculty-hub:**

| Site content | Status on Hobby |
|---|---|
| A paid promotion from anyone | **Not allowed.** This is plainly commercial |
| The "contact for paid promotions" line, with no deals yet | **Risky.** It openly seeks money from the site. The terms do not address this case directly |
| The free VITB Swayamvar ad | **Grey area.** "Inclusion of advertisements" is broad, but the definition turns on financial gain. It may be fine if nobody earns from it |
| Donations | Allowed |

**If Vercel acts:** it can pause the account or deployment. Every visitor then gets a `503 DEPLOYMENT_PAUSED` error, and the fix for commercial use is moving to Pro or Enterprise.

**Options:**

1. **Launch on Hobby without the paid-promotions line, then add it when you upgrade.** Lowest risk, and free. It leaves out something the owner asked for, so it is the owner's call.
2. **Keep the line and ask Vercel Support first.** Vercel advises contacting Support if unsure. Note Hobby has no email support, so a reply may be slow.
3. **Go Pro at $20/month plus tax when the first paid deal arrives.** The promotion money can cover it. This is the clean long-term answer.
4. **Host elsewhere.** Forum answers suggest Cloudflare and Netlify free plans allow commercial use, but I did not verify this in their terms, and it changes the agreed stack.

**My recommendation:** build the promotions block behind a single on/off setting, launch with the owner's chosen option, and move to Pro before accepting any money. Supabase does not appear to have the same problem. A full word search of its terms found "commercial purposes" and "non-commercial purposes" only in the arbitration clause, which covers who pays dispute fees. It found no "hobby" or "personal use" wording, and no ban on commercial use for any plan. That was a word search and not a legal reading of the terms, and the separate Fair Use and Acceptable Use documents were not reviewed.

Sources: https://vercel.com/legal/terms , https://vercel.com/docs/limits/fair-use-guidelines , https://vercel.com/docs/plans/hobby , https://vercel.com/kb/guide/why-is-my-account-deployment-blocked , https://supabase.com/terms , https://answers.netlify.com/t/can-we-use-netlify-free-plan-for-commercial-purposes/41545 , https://community.cloudflare.com/t/is-cloudflare-pages-workers-free-plan-free-for-commercial-use/291741

### 5.8 Two people, one free account

- Vercel says Hobby does not support collaboration on private repositories, and that the commit author must be the Hobby team's owner. Otherwise the deployment is prevented.
- **Docs conflict:** another line on https://vercel.com/docs/git says this restriction applies to GitHub organizations and not to collaborators on personal accounts. I cannot settle this from the docs.
- Private repos in a GitHub **organization** cannot deploy to Hobby at all. Keep the repo on a personal account.
- Only the repo **owner** can import it into Vercel.

**Safe setup:** Ayaan owns the GitHub repo and the Vercel project, and all commits to `main` use Ayaan's verified email. If Arunima's commits are blocked, Ayaan can merge or re-commit them, or the pair can move to Pro, where an extra deploying seat is $20/month. Making the repo public also makes collaboration free, but only if it contains no phone numbers or other private data.

Sources: https://vercel.com/docs/deployments/troubleshoot-project-collaboration , https://vercel.com/docs/git , https://vercel.com/docs/git/vercel-for-github

### 5.9 Web address

**Free address:** every project gets a `vercel.app` address.

**Surprise:** `faculty-hub.vercel.app` returned HTTP 500 from Vercel. Two control names, including `facultyhub-vitb.vercel.app`, returned `404 DEPLOYMENT_NOT_FOUND`. So someone else very likely has `faculty-hub`. [Tested, the conclusion is Inference] Check the address Vercel actually assigns after deploying, because all later steps use it.

**Custom domain:**

1. Buy a domain.
2. In the project open **Settings > Domains > Add Domain**, and enter it.
3. At your domain seller, add the record Vercel shows: an **A** record for `example.com`, or a **CNAME** for `www.example.com`. Use the values shown for your project. They are project-specific.
4. Wait for Vercel to show it as valid. DNS can take a while.
5. Update `NEXT_PUBLIC_SITE_URL`, Supabase's Site URL and Redirect URLs, and the Google JavaScript origin. Then redeploy.

**Free or cheap domain routes (all need renewing later):**

- GitHub Student Developer Pack lists a 1-year `.me` from Namecheap, a 1-year `.TECH`, and a Name.com offer whose duration is not stated. You must qualify as a student. I did not confirm that the college email is accepted.
- Paid Vercel Pro includes one free first-year domain. It is not available on the Hobby plan or Pro trial.
- `.ac.in` is not an option for a student project. [Inference]

Sources: https://vercel.com/docs/domains/working-with-domains/add-a-domain , https://education.github.com/pack , https://vercel.com/docs/plans/pro-plan

### 5.10 Preview links

Vercel creates a preview for each non-production branch. Under Standard Protection only people with Vercel access can open them, and production stays public. The page I read recommends this setting but does not state the default for a new project. Google sign-in should work on previews through the Supabase wildcard in section 3.3 [Inference], but the launch tests in section 6 must still be run on the production address.

Source: https://vercel.com/docs/deployment-protection

---

## 6. Launch checklist

1. Supabase region is Mumbai, and all tables have grants, RLS and policies.
2. Before User Created hook is on, and tested to refuse a Gmail account.
3. Email provider is off, anonymous sign-ins are off, and sign-ups are on.
4. Site URL and Redirect URLs use the final address.
5. Google client has the Supabase callback and the final JavaScript origin. Localhost is removed.
6. Google status is In production, or Testing with only basic scopes.
7. Vercel function region is `bom1`. Variables are set, and the site was redeployed after setting them.
8. Home, `/privacy` and `/terms` pages are live.
9. **Three real tests:**
   - A @vitbhopal.ac.in senior account signs in and can post a rating.
   - **A first-year account** signs in. See section 2.8.
   - A personal Gmail account is **refused by the server**, even with `hd` removed from the sign-in URL.
10. Log one hook event to confirm the `hd` path from section 2.7.
11. Paid-promotions decision is made (section 5.7).
12. Daily keep-alive is running, and someone watches for Supabase pause emails.

---

## 7. What I could not confirm

- Exact Supabase new-project form labels, and the Email provider toggle label.
- A pasted-SQL size limit in the SQL Editor. None found.
- Hosted default for anonymous sign-ins.
- Whether a Supabase region can be changed later.
- Whether the 2026-10-30 Data API rollout finished. It does not matter for a new project.
- Whether a daily cron ping counts as enough activity to prevent pausing.
- VIT Bhopal's Workspace admin settings and age labels. Only a real sign-in test can show these.
- The `custom_claims.hd` path in a live hook event. It comes from reading code.
- Whether Google's Publish step raises any prompt for a basic-scope app with a `vercel.app` homepage.
- Whether `gh auth login` works when run by Claude rather than typed by a person. Assume the user runs it.
- Whether a Google Cloud billing account is ever requested. None appears in the documented flow.

## 8. Places the official sources disagree

1. **Restore window for paused projects:** 1 year (current docs) vs 90 days (2024 announcement). Current docs win, but do not rely on either.
2. **Hobby private-repo collaborators:** the two passages described in section 5.8.
3. **Google production apps:** a home page on a verified domain is required vs verification not mandatory for basic scopes. See section 2.6.
4. **Google test-user cap:** the "verification not needed" page says the 100-user cap applies in testing. The Audience page gives the basic-scope exception. The more specific Audience page wins.
5. **What keeps a project awake:** the current Supabase page counts Dashboard visits and API calls. Community reports differ, so treat community claims as unreliable.
