# Putting Faculty-hub online

This takes about an hour. Do the parts in order, because some need a value from an earlier part. You already have GitHub, Supabase, Vercel and Google accounts, so nothing here needs creating from scratch.

Button names change often. If a label is slightly different, pick the closest match on screen.

Keep a notes file open while you work. You will collect four values:

| Value | Looks like | From |
|---|---|---|
| Project URL | `https://abcd.supabase.co` | Part 1 |
| Publishable key | `sb_publishable_...` | Part 1 |
| Secret key | `sb_secret_...` | Part 1. Treat it like a master password |
| Your site address | `https://facultyhub-vitb.vercel.app` | Part 6 |

**When you see "Tell Claude", paste the value or say you are done.** Claude runs those steps for you. Never paste the secret key anywhere except `.env.local` (Part 3).

---

## Part 1: Create the database (10 minutes)

1. Go to https://supabase.com/dashboard and create a new project.
2. Name it `faculty-hub`.
3. Create a database password and save it somewhere safe.
4. For the region, choose **South Asia (Mumbai)**. Choose it directly, not the general APAC option. Treat this choice as permanent.
5. If you see **Automatically expose new tables**, leave it at its default.
6. Create the project and wait for it to finish starting.
7. Open **Settings > API Keys**. Copy the publishable key and the secret key to your notes. The **Connect** panel shows the Project URL.
   - Do not use the older keys starting with `eyJ`. They are being retired.

## Part 2: Set up the tables (5 minutes)

1. In VS Code, open `supabase/schema.sql`, press **Ctrl+A**, then **Ctrl+C**.
2. In Supabase, open the **SQL Editor**, paste, and click **Run**.
3. You should see a success message. If you see an error, copy it and tell Claude.

Turn on the sign-up check:

4. Open **Authentication > Hooks**.
5. Add a **Before User Created** hook, choose the **Postgres** type, and pick the function `hook_only_vitbhopal` in the `public` schema. Save it and make sure it is enabled.

This step is what refuses non-VIT accounts at the door. Do it before anyone signs in.

## Part 3: Load your faculty (5 minutes)

1. In VS Code, create a file named `.env.local` in the main project folder. Paste this and fill in your values:

   ```
   NEXT_PUBLIC_SUPABASE_URL=your project URL
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your publishable key
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   SUPABASE_SECRET_KEY=your secret key
   ```

2. Save it. This file stays on your computer and never goes to GitHub.
3. **Tell Claude:** "`.env.local` is ready, load the faculty." Claude runs `npm run seed`, which adds the faculty, the directory and the locked phone numbers.

## Part 4: Set up Google sign-in (15 minutes)

First, in Supabase, open **Authentication > Sign In / Providers > Google** and copy the **Callback URL**. Leave that tab open.

Now use your **personal** Google account, not your college one:

1. Open https://console.developers.google.com/auth/overview
2. Create a project named `Faculty-hub`, then click **Get started**.
3. App name: `Faculty-hub`. Support email: yours.
4. Audience: choose **External**.
5. Enter your contact email, accept the policy, and finish.
6. Open **Data Access > Add or Remove Scopes**. Select only `openid`, `.../auth/userinfo.email` and `.../auth/userinfo.profile`. Save. Add nothing else, because any extra permission brings extra Google checks.
7. Leave the logo empty.
8. Open **Clients > Create client**. Application type: **Web application**.
9. Under **Authorized redirect URIs**, paste the Callback URL from Supabase. Click **Create**.
10. **Copy the Client ID and Client Secret immediately.** The secret is shown only once.

Back in Supabase, on the Google provider page:

11. Paste the Client ID and Client Secret, turn Google **on**, and save.
12. On **Sign In / Providers**, open **Email** and turn it **off**.
13. Make sure **anonymous sign-ins** are **off**.
14. Keep **Allow new users to sign up** **on**. If it is off, students cannot sign in at all.

If Google refuses the redirect address, add your `abcd.supabase.co` address under **Branding > Authorized domains** and try again. Google changes can take a few minutes, sometimes a few hours, to work.

## Part 5: Put the code on GitHub (10 minutes)

1. **Tell Claude:** "install GitHub CLI". Claude installs it.
2. Open **Terminal** from the Start menu and run `gh auth login`. Answer:
   - **GitHub.com**
   - **HTTPS**
   - **Yes** to authenticating Git
   - **Login with a web browser**, then copy the code, paste it in the browser, and approve
3. **Tell Claude** the email address on your GitHub account, and say "push the code". Claude creates a **private** repository and uploads it. Your contact list and keys are excluded automatically, and Claude will show you the proof before uploading.

Keep the repository private, and keep it on your personal account. Use your own GitHub account for commits, because Vercel's free plan may refuse to deploy commits made by someone else.

## Part 6: Put the website online (10 minutes)

1. Go to https://vercel.com/new and pick the `faculty-hub` repository.
2. Set the **project name** to `facultyhub-vitb`. This decides your free address. `faculty-hub.vercel.app` looks taken.
3. Open **Environment Variables** and add:

   | Name | Value |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | your Project URL |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | your publishable key |
   | `NEXT_PUBLIC_SITE_URL` | `https://facultyhub-vitb.vercel.app`, or your final address |

   **Do not add the secret key to Vercel.** The website does not need it.

4. Click **Deploy** and wait a few minutes. The server region is already set to Mumbai in the code.
5. Note the final address Vercel shows you. If it is not the one you entered above, update `NEXT_PUBLIC_SITE_URL` and click **Redeploy**. Changes to these values only apply after a redeploy.

If the build fails with a message asking for the Supabase values, a variable is missing or misspelled. This check exists on purpose, so that sample data can never go live.

## Part 7: Connect the address (5 minutes)

**In Supabase, Authentication > URL Configuration:**

1. Site URL: your site address.
2. Redirect URLs: add `https://your-site-address/**`, including the two stars at the end. If sign-in lands on a `localhost` page, this list or the Site URL is wrong.

**In Google, Clients > your client:**

3. Under **Authorized JavaScript origins**, add your site address, with nothing after `.app`.

**In Google, Audience:**

4. Click **Publish app**, so the status is **In production**.

## Part 8: Test it for real

Do all of these on the live site. Each one checks something that could not be tested on your computer.

- [ ] Open the site with no login. Ratings, the slot matrix, the FFCS maker and emails all work.
- [ ] Open **Directory** while signed out. Phone numbers show **Sign in to view**.
- [ ] Sign in with your `@vitbhopal.ac.in` account. Phone numbers appear.
- [ ] Rate a faculty. The rating appears. Rate them again, and the count stays at 1.
- [ ] Add a remark, then click **Report**. The button confirms it.
- [ ] Add a test faculty, then hide it (see below).
- [ ] **Try a personal Gmail account. It must be refused.**
- [ ] **Ask a first-year friend to sign in.** College Google accounts marked under 18 can be blocked by default. If this fails, tell Claude, because the fix depends on the college's settings.

On the Google consent screen, students will see `abcd.supabase.co` rather than Faculty-hub. That is normal, and fixing it costs about $35 a month.

---

## After launch

**Moderating.** In Supabase, open the **Table Editor**:
- To hide a remark or faculty, set `hidden` to true.
- To restore a remark hidden by reports, set `hidden` to false and `reviewed` to true. It then cannot be auto-hidden again.
- Five reports from different visitors hide a remark automatically. Check these often.
- Remarks have no word filter. Faculty names, departments and designations do. To block more words in those, add rows to `blocked_terms` in the `private` schema.

**Security warnings.** Supabase's Security Advisor will flag `report_remark`, `my_rating`, `submit_rating`, `add_faculty_with_rating` and `get_directory_phones`. These warnings are expected: the site is meant to call those functions, and each one checks who is calling.

**Sleeping database.** Free Supabase projects pause after about 7 days of low activity. The site pings the database once a day to help prevent this, but that is not guaranteed. If Supabase emails you, open the project and click **Resume project**. Your data comes back.

**Backups.** The free plan has none. Before exams and long breaks, export the tables from the Table Editor.

**Google client.** Google deletes a sign-in client after six months with no sign-ins, and emails you first.

**Limits.** Both free plans comfortably fit a campus site. Going over a limit does not cost money, but features can stop until the next cycle.

## The risk you chose to keep

The **Contact for paid promotions** box is showing. Vercel's free plan is for non-commercial use only, its rules list advertisements as commercial use, and Vercel can take the whole site offline for breaking this. Before accepting any money for a promotion, move to Vercel Pro ($20 a month plus tax). To hide the box instead, set `enabled` to `false` under `PROMOTIONS` in `src/config/site.ts`, or ask Claude to.

## Updating the site later

Ask Claude for the change. Once the code is pushed to GitHub, Vercel updates the live site by itself within a few minutes.
