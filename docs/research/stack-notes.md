# Stack notes

Checked on 2026-11-06. Evidence tags:

- **[Doc]** official docs or registry data.
- **[Tested]** run on this PC in a throwaway folder: Node 24.22.2, Windows 11, `create-next-app@16.4.5`.
- **[Inference]** reasoned from the above, not run.
- **[Unverified]** could not be confirmed. Check it on the live project.

Nothing here was run on a real Supabase or Vercel project. PGlite and `next start` were the closest stand-ins.

The repo was scaffolded by another step while this research ran, so section 7 checks these findings against the code as it stood at about 16:00. No project file was changed apart from this one.

---

## 1. Versions

| Package | Latest stable | In repo | Decision |
|---|---|---|---|
| `next` | 16.4.5 | 16.4.5 | Keep |
| `react`, `react-dom` | 19.3.1 | 19.3.0 | Bump (see below) |
| `typescript` | 7.0.2 | 5.9.3 | **Stay on `^5`** (see below) |
| `tailwindcss`, `@tailwindcss/turbopack` | 4.3.4 | 4.3.4 | Keep |
| `@supabase/supabase-js` | 2.119.0 | 2.119.0 | Keep. Needs Node 22 or later |
| `@supabase/ssr` | 0.12.7 | 0.12.7 | Keep. Needs supabase-js `^2.114.0` |
| `vitest` | 5.1.0 | 5.1.0 | Keep. Needs Node `^22.12`, `^24` or `>=26` |
| `@playwright/test` | 1.65.0 | 1.65.0 | Keep |
| `@electric-sql/pglite` | 0.5.15 | 0.5.15 | Keep |
| `jspdf` | 4.2.1 | 4.2.1 | Keep |

Sources: `https://registry.npmjs.org/<pkg>/latest`, `https://registry.npmjs.org/-/package/typescript/dist-tags`.

**Node.** Keep `"engines": {"node": "24.x"}`. Vercel offers 26.x (its default), 24.x and 22.x, and `engines` overrides the project setting. [Doc] https://vercel.com/docs/functions/runtimes/node-js/node-js-versions

**TypeScript 7 is a trap.** It is `latest` on npm, but `create-next-app` still installs `^5`, and `typescript-eslint` 8.72.1 requires `>=4.8.4 <6.1.0`. Next.js itself can build with 7 through the `tsc` CLI, but the lint stack cannot use it. Do not run `npm i typescript@latest`. [Doc] https://nextjs.org/docs/app/api-reference/config/typescript

**`@types/node` must be `^24`.** The scaffold's `^20` makes `npm i -D vitest` fail with `ERESOLVE`, because vitest declares an optional peer of `^22 || >=24`. [Tested] Already fixed in the repo.

**React 19.3.1.** The release note says only "Improve transport protocol" for Server Components, and does not call it a security fix. The bump installs and builds cleanly. [Tested] Next ships its own React build for the App Router, so the runtime effect is not established. It is a cheap patch, so take it. https://github.com/facebook/react/releases

**Audit.** `npm audit --omit=dev` finds 0 issues. The full audit lists 8 moderate, all dev-only through `typescript-eslint` and `minimatch`. Do not run `npm audit fix --force`, which would apply breaking changes. [Tested]

---

## 2. Next.js 16 conventions

Version-matched docs ship in `node_modules/next/dist/docs/`. `next dev` re-adds its block to `AGENTS.md`, so leave that block alone. [Tested]

### Scaffold flags

```powershell
npx --yes create-next-app@16.4.5 faculty-hub --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm --no-react-compiler --no-agent-feedback --disable-git --yes
```

[Tested] Exit 0 with no prompts. `--yes` is what makes it non-interactive. Add `--no-cache-components` to opt out of Cache Components (it drops both config flags), and `--skip-install` to skip installing. https://nextjs.org/docs/app/api-reference/cli/create-next-app

Scaffolding in place cannot work in this folder. [Tested] Already done for this repo, kept here for anyone rebuilding it:

- `Faculty-hub` has a capital, so it fails npm naming rules.
- `data/` and `PROJECT_STATUS.md` trigger the "files that could conflict" stop. `docs/` is allowed.
- Windows paths ignore case, so `create-next-app faculty-hub` run from the Desktop hits the existing `Faculty-hub` folder.

Scaffold in a temporary folder with `--skip-install`, `robocopy` it across (exit codes below 8 mean success), then `npm install`. That worked end to end. [Tested]

### Breaking changes that matter

| Topic | Rule |
|---|---|
| Proxy | `middleware.ts` is deprecated. Use `src/proxy.ts`, exporting `proxy`, at the same level as `app`. Runs on Node.js only; setting `runtime` throws |
| Request APIs | `await cookies()`, `await headers()`, `await params`, `await searchParams`. Sync access is removed |
| Page types | Global `PageProps<'/faculty/[slug]'>` and `LayoutProps<'/'>` |
| Lint | `next lint` is gone, and `next build` no longer lints. Run `npm run lint` separately |
| Bundler | Turbopack is the default. A custom `webpack` config fails the build |
| `next/image` | `qualities` defaults to `[75]`. Other values get coerced, and direct requests with them return 400 |

Source: https://nextjs.org/docs/app/guides/upgrading/version-16

### Caching: Cache Components is the default

Since 16.4, new apps get `cacheComponents: true` and `partialPrefetching: true`. It becomes the default everywhere in Next.js 17. Keep it. https://nextjs.org/blog/next-16-4

- Data is **uncached unless inside `use cache`**.
- `cookies()`, `headers()`, `searchParams` and dynamic `params` must sit behind `<Suspense>`, and must never be read inside `use cache`. Pass the value in as an argument.
- `Math.random()`, `Date.now()` and `crypto.randomUUID()` during render need `await connection()` or `use cache`.
- Remove `dynamic`, `fetchCache` and `runtime` exports. Replace `revalidate` with `cacheLife`.
- `dynamicParams` is not supported. If you use `generateStaticParams`, it must return at least one item, because an empty array is a build error. Leaving it out works. [Tested]
- `GET` route handlers follow the same model. One that reads `request.url` builds as dynamic. [Tested]
- Every `use cache` should have a `cacheLife`. Profiles (stale / revalidate / expire): `seconds` 30s/1s/60s, `minutes` 5m/1m/1h, `hours` 5m/1h/1d, `max` 5m/30d/1y. `seconds` counts as short-lived and is left out of prerenders.
- On serverless, a `use cache` result that is gated behind request data sits in per-instance memory and may re-run on each request. `use cache: remote` is durable but usually costs extra.

Sources: https://nextjs.org/docs/app/getting-started/caching , https://nextjs.org/docs/app/getting-started/revalidating , https://nextjs.org/docs/app/guides/migrating-to-cache-components , https://nextjs.org/docs/app/api-reference/functions/generate-static-params

### Revalidating after a write

| Call | Where | Behaviour |
|---|---|---|
| `updateTag(tag)` | Server Actions only | Expires now, so the user sees their own change |
| `revalidateTag(tag, 'max')` | Server Actions, Route Handlers | Serves stale while refreshing. **The second argument is required** |
| `revalidatePath(path)` | Both | Whole route. Prefer tags |
| `refresh()` | Server Actions | Refreshes the client router |

Use `updateTag` after a rating.

### `use cache` makes the build depend on Supabase

| Build scenario | Result [Tested] |
|---|---|
| `use cache` read in the shell, no env vars | **Fails**: `supabaseUrl is required` |
| Same, Supabase unreachable | **Fails**: `fetch failed` during prerender |
| Same, Supabase reachable | Passes. Data lands in the static HTML |
| `await connection()` before the cached read, inside `<Suspense>`, Supabase down or env vars missing | Passes. Read happens at request time |

So any cached read in a page's static part is run during `next build`, and a thrown error stops the deploy.

**Decision:** keep cached reads in the shell for faculty rows. They keep pages fast and Supabase traffic low. In exchange the deploy order is strict: run the schema, then set env vars, then deploy. If builds become unreliable, gate that one section like this:

```tsx
async function Stats() {
  await connection(); // from "next/server"
  return <CachedStats />; // the `use cache` part
}
// In the page: <Suspense fallback={...}><Stats /></Suspense>
```

The cost is more Supabase reads and no data in the initial HTML.

The repo's `cacheLife("minutes")` was not built directly. Its `expire` of 1h is above the 5-minute short-lived line, so it should behave like the tested `hours` case. [Inference]

### Server Actions

Add `'use server'` at the top of a file or function. They are reachable by direct POST, so **check auth inside every action**. Proxy is not a security layer here: a matcher that skips a path also skips the actions on it. https://nextjs.org/docs/app/getting-started/mutating-data , https://nextjs.org/docs/app/api-reference/file-conventions/proxy

`NEXT_PUBLIC_*` values are inlined at build time. Changing one on Vercel has no effect until a redeploy. https://nextjs.org/docs/app/guides/environment-variables

---

## 3. Tailwind 4 with Next.js

CSS-first config. There is no `tailwind.config.js`.

**Setup differs from Tailwind's own guide.** That guide still shows `postcss.config` with `@tailwindcss/postcss`. `create-next-app@16.4.5` instead adds the `@tailwindcss/turbopack` loader in `next.config.ts` and has no PostCSS file. [Tested] Keep what the scaffold generated. The loader first shipped publicly around Tailwind 4.3.4 (2026-11-02), so it is very new.

Next.js canary pins Tailwind to 4.3.3 because 4.3.4's CommonJS build loads an ESM-only package, which fails on Node below 20.19 or 22.12. Node 24 is not affected, and 4.3.4 built fine here. [Tested] https://github.com/vercel/next.js/pull/101061

Data-attribute dark variant plus CSS variables as theme tokens:

```css
@import "tailwindcss";

@custom-variant dark (&:where([data-theme=dark], [data-theme=dark] *));

:root { --surface: #ffffff; }
[data-theme="dark"] { --surface: #1b1b1b; }

@theme inline {
  --color-surface: var(--surface);
}
```

[Tested] Compiles to `.bg-surface{background-color:var(--surface)}` and `.dark\:bg-black:where([data-theme=dark],[data-theme=dark] *)`. Use `inline` whenever a theme variable points at another variable. Without it, utilities can resolve to the wrong value.

Sources: https://tailwindcss.com/docs/dark-mode , https://tailwindcss.com/docs/theme

**Avoiding a theme flash.** Use a small inline script in `<head>` that sets `document.documentElement.dataset.theme` from `localStorage`, with `suppressHydrationWarning` on `<html>`. Do not read a theme cookie in the root layout, because that would need `<Suspense>` around the page. The script reached the prerendered HTML. [Tested]

---

## 4. Supabase auth

### Environment variables

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
SUPABASE_SECRET_KEY=sb_secret_...   # server only, never NEXT_PUBLIC_
```

The legacy `anon` and `service_role` JWT keys are being deprecated by the end of 2026, so do not use them. A key starting `eyJ` is a legacy key. Secret keys return 401 from a browser. https://supabase.com/docs/guides/getting-started/api-keys

### Clients

Browser and server, verbatim from Supabase's example:

```ts
// browser
createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!)

// server: cookies() is awaited first
createServerClient(url, key, { cookies: {
  getAll() { return cookieStore.getAll() },
  setAll(cookiesToSet, _headers) {
    try { cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options)) }
    catch { /* Called from a Server Component. The proxy refreshes sessions. */ }
  },
}})
```

Proxy session refresh:

```ts
let supabaseResponse = NextResponse.next({ request })
const supabase = createServerClient(url, key, { cookies: {
  getAll() { return request.cookies.getAll() },
  setAll(cookiesToSet, headers) {
    cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
    supabaseResponse = NextResponse.next({ request })
    cookiesToSet.forEach(({ name, value, options }) => supabaseResponse.cookies.set(name, value, options))
    Object.entries(headers).forEach(([k, v]) => supabaseResponse.headers.set(k, v))
  },
}})
await supabase.auth.getClaims() // nothing may run between createServerClient and this call
return supabaseResponse         // return this exact object, or users get signed out
```

```ts
export const config = { matcher: [
  '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
]}
```

**Do not copy the sample's `/login` redirect.** It sends every signed-out visitor to a login page, which breaks the rule that browsing needs no login. Without it, signed-out requests return 200. [Tested]

Sources: https://supabase.com/docs/guides/auth/server-side/creating-a-client , https://github.com/supabase/supabase/tree/master/examples/auth/nextjs

### Which check to use on the server

| Method | Use for | Notes |
|---|---|---|
| `getClaims()` | **Default.** Protect pages and data | Verifies the signature locally on new projects, which use asymmetric keys. Refreshes a near-expiry session |
| `getUser()` | When you need a fresh user record | Network call to Auth every time |
| `getSession()` | Only to get raw tokens | Not revalidated. Never trust it in server code |

The email is at `data?.claims?.email`. https://supabase.com/docs/guides/auth/jwt-fields

### Google sign-in (PKCE)

Create a **Web application** OAuth client, with the Supabase project's callback URL under Authorized redirect URIs. Add our callback to the Supabase redirect allow list. Use exact production URLs there, and keep `**` wildcards for localhost and previews.

```ts
await supabase.auth.signInWithOAuth({
  provider: 'google',
  options: {
    redirectTo: `${siteUrl}/auth/callback?next=${encodeURIComponent(next)}`,
    queryParams: { hd: 'vitbhopal.ac.in' }, // convenience only
  },
})
```

Callback at `src/app/auth/callback/route.ts`:

```ts
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const next = safeNextPath(searchParams.get('next')) // from src/lib/auth-rules.ts
  if (code) {
    const supabase = await createSessionClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) {
      const host = request.headers.get('x-forwarded-host')
      if (process.env.NODE_ENV === 'development') return NextResponse.redirect(`${origin}${next}`)
      if (host) return NextResponse.redirect(`https://${host}${next}`)
      return NextResponse.redirect(`${origin}${next}`)
    }
  }
  return NextResponse.redirect(`${origin}/auth/auth-code-error`) // this page must exist
}
```

This is adapted from the official route, with the repo's helpers swapped in. The original compiled and ran its failure path; this exact version has not been built. [Tested for the original]

- The code lasts 5 minutes, works once, and must be exchanged on the same browser. https://supabase.com/docs/guides/auth/sessions/pkce-flow
- If started from a Server Action, `cookies()` carries the verifier cookie, so `redirect(data.url)` is enough. https://supabase.com/docs/guides/auth/social-sign-in/auth-google
- A request with `?error=...` and no `code` lands on the failure page and the message is lost. [Tested] Whether a hook rejection arrives that way is [Unverified]. Check it with a Gmail account, and show a friendly "use your VIT account" message.

**`hd` is not a security control.** Google: "Don't rely on this UI optimization to control who can access your app". The domain's mail runs on Google (MX is `aspmx.l.google.com`), so Google sign-in should suit it, but sign in with a real student account before launch. [Tested for DNS; the sign-in is Unverified] https://developers.google.com/identity/openid-connect/openid-connect

---

## 5. Security conventions

### Data API exposure changed this year

- 2026-04-28: Supabase announced that tables in `public` stop being auto-exposed.
- 2026-05-18: `pg_graphql` no longer enabled by default.
- 2026-05-30: rollout to new projects began.
- 2026-10-30: applied to existing projects.

A new table is unreachable until granted, and **that includes `service_role`**. A missing grant returns `42501` with a hint, while a policy matching nothing returns an empty result. Check grants first. Grants and RLS are separate layers, and every exposed table needs both.

```sql
grant select on public.your_table to anon;
grant select, insert, update, delete on public.your_table to service_role;
alter table public.your_table enable row level security;
create policy ...;
```

Tables made in the SQL Editor do not get RLS automatically. Leave **Automatically expose new tables** unticked at project creation, and after creating the project run the "Check your default privileges" query from the docs. No rows means nothing is exposed by default.

Sources: https://supabase.com/changelog/45329-breaking-change-tables-not-exposed-to-data-and-graphql-api-automatically , https://supabase.com/docs/guides/api/securing-your-api , https://supabase.com/docs/guides/database/postgres/row-level-security

### Functions are not covered by that change

Every new function is executable by `PUBLIC`, so `anon` can call it through `/rest/v1/rpc/<name>`. [Doc] [Tested: an `anon` call reached the function body]

- Prefer `security invoker`. RLS does not apply inside `security definer`, because the `postgres` owner bypasses it.
- Definer functions must set `search_path`. Use `''` and name the schema of everything.
- Pinning `search_path` does not limit who can call it. Revoke explicitly, from `public` as well as the role, because that is where the default grant lives:

```sql
revoke all on function public.f(uuid) from public, anon, authenticated;
grant execute on function public.f(uuid) to authenticated;
```

- `alter default privileges for role postgres revoke execute on functions from public;` also works for future functions. [Tested] It affects every schema, so helpers used by RLS policies then need their own grants.
- A definer function that signed-in users can call is effectively a public endpoint, so it must validate its input.

Security Advisor lints **0028** and **0029** warn on any definer function callable by `anon` or `authenticated`. Supabase documents deliberate cases, such as "submit feedback as me", as false positives to suppress.

Sources: https://supabase.com/docs/guides/database/functions , https://supabase.com/docs/guides/database/database-linter

Audit query [Tested]:

```sql
select p.oid::regprocedure::text as fn,
       has_function_privilege('anon', p.oid, 'execute') as anon,
       has_function_privilege('authenticated', p.oid, 'execute') as authed
from pg_proc p
where p.pronamespace = 'public'::regnamespace and p.prosecdef;
```

### pgcrypto, pg_trgm and the `extensions` schema

Yes, they live in `extensions`. Supabase's base image runs `create extension if not exists pgcrypto with schema extensions`, and its docs say most extensions go there. https://raw.githubusercontent.com/supabase/postgres/develop/migrations/db/init-scripts/00000000000000-initial-schema.sql , https://supabase.com/docs/guides/database/extensions (Supabase's dedicated pgcrypto page returned 404.)

With `search_path = ''`, qualify everything [Tested]:

| Need | Write |
|---|---|
| Random bytes | `extensions.gen_random_bytes(32)` |
| HMAC | `extensions.hmac(data, key, 'sha256')` (unqualified gives `42883`) |
| Random UUID | `gen_random_uuid()`, which is core Postgres and needs no extension |
| Similarity | `extensions.similarity(a, b)` |
| Trigram index | `using gin (col extensions.gin_trgm_ops)` (unqualified gives `42704`) |
| `%` operator | `a operator(extensions.%) b` |

### Column-level grants

They work, but Supabase calls them advanced. Restricted roles lose `*`, so `.select()` must list columns. Revoke the table-level privilege, or the column revoke has no effect. https://supabase.com/docs/guides/database/postgres/column-level-security

[Tested at SQL level; PostgREST itself not run]:

- Listed columns work, and `select *` gives `42501`.
- `count(*)` still works, so `{ count: 'exact' }` should be fine.
- An RLS policy can read a column the role cannot select. `using (not hidden)` filtered correctly while `hidden` stayed unreadable.

Views bypass RLS by default. Use `with (security_invoker = true)` on Postgres 15 or later. Lint 0010 flags definer views.

### Trigger on `auth.users` or the Before User Created hook

**Triggers are still allowed, but the hook is the right tool for rejecting sign-ups.**

- Allowed: Supabase's user-management page still shows `create trigger ... on auth.users`, and a maintainer confirmed "you can still create triggers on auth.users" on 2025-06-18. https://supabase.com/docs/guides/auth/managing-user-data , https://github.com/orgs/supabase/discussions/34270
- Caveat: a 2025-09 report shows `42501: must be owner of table users` on a free project, with no staff answer. https://github.com/orgs/supabase/discussions/38887 This conflicts with the docs and is [Unverified]. PGlite cannot settle it, because it runs as superuser.
- Failure mode: a failing trigger can block sign-ups, and Supabase describes Auth 500s as usually pointing at a dependency such as the database. A hook returns a clean `4xx` with your message.
- The hook lists "requiring that users belong to a specific email domain" as a use case, is on the Free plan, and covers OAuth flows. It only runs when a user is created, so existing accounts are unaffected. Turn it on before anyone signs in.

**Do not copy the docs' "Allow by Domain" sample.** It allows unknown domains by default. Its `lower(domain) = lower($1)` also fails with `42702: column reference "domain" is ambiguous`. [Tested, with the deny branch trimmed; the failing statement is unchanged]

Default-deny version, logic [Tested]; grants from the docs, not run on Supabase:

```sql
create or replace function public.hook_only_vitbhopal(event jsonb)
returns jsonb language plpgsql stable set search_path = '' as $$
declare d text := split_part(lower(coalesce(event->'user'->>'email','')), '@', 2);
begin
  if d = 'vitbhopal.ac.in' then return '{}'::jsonb; end if;
  return jsonb_build_object('error', jsonb_build_object(
    'http_code', 403, 'message', 'Please use your @vitbhopal.ac.in account.'));
end $$;

grant usage on schema public to supabase_auth_admin;
grant execute on function public.hook_only_vitbhopal(jsonb) to supabase_auth_admin;
revoke execute on function public.hook_only_vitbhopal(jsonb) from authenticated, anon, public;
```

It allowed `a@vitbhopal.ac.in` and `A@VITBHOPAL.AC.IN`. It refused `a@gmail.com`, `a@vitbhopal.ac.in.evil.com`, `a@evil.vitbhopal.ac.in`, `a@b@vitbhopal.ac.in` and an empty email.

Enable it under Authentication > Hooks, as a Postgres function. https://supabase.com/docs/guides/auth/auth-hooks/before-user-created-hook , https://supabase.com/docs/guides/auth/auth-hooks

`deployment-notes.md` suggests also checking `hd` at `user_metadata.custom_claims.hd`, a path read from code and not tested. Log one real event first, because a wrong path would refuse every student.

---

## 6. Testing SQL with PGlite (no Docker)

Both extensions are included in the main package and work. [Doc] [Tested, including under vitest 5.1 on Windows] They must be passed to the constructor, or `create extension` fails with `0A000`. https://pglite.dev/extensions/

```ts
import { PGlite } from '@electric-sql/pglite'
import { pgcrypto } from '@electric-sql/pglite/contrib/pgcrypto'
import { pg_trgm } from '@electric-sql/pglite/contrib/pg_trgm'

const db = new PGlite({ extensions: { pgcrypto, pg_trgm } })
```

`supabase/schema.sql` needs these stand-ins for what Supabase provides. Run this first:

```sql
create schema extensions;
create role anon nologin noinherit;
create role authenticated nologin noinherit;
create role service_role nologin noinherit bypassrls;
create role supabase_auth_admin nologin noinherit;
grant usage on schema public to anon, authenticated, service_role;
grant usage on schema extensions to anon, authenticated, service_role;
create schema auth;
grant usage on schema auth to anon, authenticated, service_role, supabase_auth_admin;
create table auth.users (id uuid primary key default gen_random_uuid(), email text, email_confirmed_at timestamptz);
grant select, insert, update on auth.users to supabase_auth_admin;
create function auth.uid() returns uuid language sql stable as
  $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
grant execute on function auth.uid() to anon, authenticated, service_role;
```

Limits to keep in mind:

- **Tests must `set role`.** The session is a superuser, which bypasses RLS: it read a table with RLS on and zero policies. [Tested]
- PGlite is single user/connection, so a role change persists. Reset it in a `finally`. https://github.com/electric-sql/pglite
- `set_config('request.jwt.claim.sub', ...)` fakes the signed-in user. `set_config('request.headers', ...)` fakes client headers.
- It is **Postgres 18.6**. Supabase's docs refer to 15 and 17, and a new project's exact version is [Unverified]. Run `select version()` there.
- There is no PostgREST, no real Auth and no Supabase role restrictions. A pass here shows the SQL logic works. It does not show that Supabase permits every statement.

---

## 7. Checked against the current repo

**`supabase/schema.sql` passed.** Loaded unchanged twice, then 36 role-based checks with 0 failures. [Tested] They covered: `anon` and `authenticated` access, private schema isolation, the domain gate, upserts, averages, add-faculty and its duplicate check, blocked terms, range checks, column grants, and report thresholds. All 16 functions set `search_path=""`. Only the intended ones are callable. Extension qualification matches section 5.

Issues, most important first:

| # | Priority | Where | Issue | Suggested fix |
|---|---|---|---|---|
| 1 | High | `schema.sql` lines 396-399, `deployment-notes.md` line 314, `PROJECT_STATUS.md` decisions | **Docs and code disagree.** The notes call a Before User Created hook the real gate. The schema has only a trigger and no hook function. If `create trigger` is refused on the live project (section 5), the script stops there, which matters more if the editor runs it as one transaction ([Unverified]) | Add the hook. Move the trigger to the very end, or drop it. `private.require_vit_user` already blocks writes either way [Tested] |
| 2 | Medium | Deploy order, `src/lib/supabase/config.ts` | `isPreviewMode` is decided by build-time `NEXT_PUBLIC_*` values. If they are missing on Vercel, **production shows invented "Dr. Demo" ratings until a redeploy**, even after the values are added. [Inference from the env docs] Cached reads also fail the build if the schema has not been run [Tested, with a stand-in server] | Guide order: run schema, set env vars, deploy, then redeploy after any env change. Consider failing the build when `VERCEL_ENV=production` and preview mode is on ([Inference], not tested) |
| 3 | Medium | `src/proxy.ts` line 34, `src/lib/auth.ts` line 19 | Uses `getUser()`, a network call per request for signed-in users. Supabase's Next.js setup uses `getClaims()` | Switch both. Claims hold `email`, and `require_vit_user` still reads `auth.users` at write time, so no protection is lost |
| 4 | Low | `src/proxy.ts` line 40 | The matcher omits the image-file exclusion, so signed-in users trigger the auth check for every image in `public/` | Add the extension exclusion from section 4 |
| 5 | Low | `src/lib/data/index.ts` line 6 | The comment suggests `revalidateTag(DATA_TAG)`. One argument is deprecated and a TypeScript error | Say `updateTag(DATA_TAG)` or `revalidateTag(DATA_TAG, 'max')` |
| 6 | Low | `schema.sql` lines 641-646 | `report_remark` reads `cf-connecting-ip` and `x-real-ip` first, but only `x-forwarded-for` is documented. If none arrives, every visitor shares the `unknown` bucket and its limit of 30 a day | Log the headers once on the live project ([Unverified]) |
| 7 | Low | `package.json` | React is 19.3.0 | `npm i react@19.3.1 react-dom@19.3.1` |

**Warn Ayaan:** Security Advisor will show lints 0028 and 0029 for `report_remark`, `my_rating`, `submit_rating` and `add_faculty_with_rating`. These are expected. The functions are meant to be callable and they validate input. [Inference from the lint docs] The deployment guide should say so before he sees them.

---

## 8. Confirm on the live project

1. `create trigger ... on auth.users` works in the SQL Editor, and whether a failing statement rolls back the whole script.
2. The hook refuses a Gmail account, and how the error reaches `/auth/callback`.
3. A real `@vitbhopal.ac.in` student can sign in with Google.
4. `email_confirmed_at` is set for Google accounts. `require_vit_user` refuses anyone without it.
5. The `hd` path in the hook event, if it will be used.
6. The default-privileges query returns no rows on the new project.
7. `select version()` on Supabase, compared with PGlite's 18.6.
8. Which client-address headers reach `report_remark`.
9. PostgREST behaviour for `select=*` on `remarks`, and for `count: 'exact'`.
