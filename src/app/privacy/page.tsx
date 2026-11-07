import type { Metadata } from "next";
import { CONTACT_EMAIL, SITE } from "@/config/site";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What Faculty-hub keeps, who can see it, and which services run the site.",
};

export default function PrivacyPage() {
  return (
    <div className="wrap py-6">
      <h1 className="text-[28px] font-bold leading-tight text-ink">Privacy</h1>
      <p className="mt-2 max-w-3xl text-[15px] text-ink-2">
        The short version: reading this site needs no account, and other students cannot see who
        wrote a rating. Here is exactly what is kept, and what is not.
      </p>

      <div className="mt-5 grid gap-3 md:grid-cols-2">
        <section className="panel doc-section">
          <h2 className="section-title">Browsing and signing in</h2>
          <p>
            Browsing needs no account. Signing in with Google, using your @{SITE.allowedEmailDomain}{" "}
            account, is needed only to add a faculty, add a rating or see faculty phone numbers.
          </p>
          <p>
            The sign-in provider keeps your email address so that you can sign in. It may also keep
            basic profile details that Google shares, such as your name. A small cookie in your
            browser keeps you signed in.
          </p>
        </section>

        <section className="panel doc-section">
          <h2 className="section-title">How ratings are stored</h2>
          <p>
            A rating and its remark are stored with a one-way scrambled code rather than your name or
            email, so nobody browsing the site can tell who wrote what.
          </p>
          <p>The same code makes sure each student can rate each faculty only once.</p>
        </section>

        <section className="panel doc-section">
          <h2 className="section-title">How anonymous this really is</h2>
          <p>
            Ratings are anonymous to other students, but that is not a perfect guarantee. Someone with
            full control of the site&apos;s stored data could, in theory, work out which rating came
            from which account.
          </p>
          <p>Please do not post anything you would never want connected to you.</p>
        </section>

        <section className="panel doc-section">
          <h2 className="section-title">Reporting a remark</h2>
          <p>
            You can report a remark without signing in. To count each person only once and to stop
            misuse, we keep a one-way scrambled code made from your internet address, not the address
            itself.
          </p>
        </section>

        <section className="panel doc-section">
          <h2 className="section-title">What stays in your browser</h2>
          <p>
            Your light or dark theme and your FFCS practice timetable stay in your own browser and are
            never uploaded. Clearing your browser data removes them.
          </p>
        </section>

        <section className="panel doc-section">
          <h2 className="section-title">The faculty directory</h2>
          <p>
            Anyone can see faculty email addresses in the directory. Phone numbers are shown only to
            students signed in with an @{SITE.allowedEmailDomain} account. Search engines are asked
            to leave the directory out.
          </p>
        </section>

        <section className="panel doc-section">
          <h2 className="section-title">Earlier ratings</h2>
          <p>
            Some profiles show earlier ratings from another student site, used with its owner&apos;s
            approval. They are labelled and were not collected through Faculty-hub sign-in. They
            count towards the home page total and the top rated order until students rate that
            faculty here, and they are never mixed into Faculty-hub averages.
          </p>
        </section>

        <section className="panel doc-section">
          <h2 className="section-title">Who runs the site</h2>
          <p>
            Supabase stores the site&apos;s data and runs sign-in. Vercel hosts the website. Google
            handles sign-in. Each has its own privacy policy and may keep short technical logs, as
            most online services do.
          </p>
        </section>

        <section className="panel doc-section">
          <h2 className="section-title">Corrections and removal</h2>
          <p>
            To correct something, or to ask for something to be removed, email{" "}
            <a href={`mailto:${CONTACT_EMAIL}`} className="link break-all">
              {CONTACT_EMAIL}
            </a>
            . This includes faculty who want their directory details changed or taken down.
          </p>
        </section>
      </div>
    </div>
  );
}
