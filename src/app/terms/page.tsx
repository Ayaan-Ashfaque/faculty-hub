import type { Metadata } from "next";
import { CONTACT_EMAIL } from "@/config/site";

export const metadata: Metadata = {
  title: "Terms of use",
  description: "The simple terms for using Faculty-hub.",
};

export default function TermsPage() {
  return (
    <div className="wrap py-6">
      <h1 className="text-[28px] font-bold leading-tight text-ink">Terms of use</h1>
      <p className="mt-2 max-w-3xl text-[15px] text-ink-2">
        By using Faculty-hub, you agree to these terms. They are short, so please read them.
      </p>

      <div className="mt-5 grid gap-3 md:grid-cols-2">
        <section className="panel doc-section">
          <h2 className="section-title">Ratings are opinions</h2>
          <p>
            Ratings and remarks are the personal opinions of students. They are not statements of
            fact, and they do not speak for Faculty-hub.
          </p>
        </section>

        <section className="panel doc-section">
          <h2 className="section-title">An independent project</h2>
          <p>
            Faculty-hub is an independent student project. It is not affiliated with VIT Bhopal
            University.
          </p>
        </section>

        <section className="panel doc-section">
          <h2 className="section-title">Content may be removed</h2>
          <p>
            Any rating, remark or faculty entry may be hidden or removed, for example if it breaks the
            community guidelines or needs correcting.
          </p>
        </section>

        <section className="panel doc-section">
          <h2 className="section-title">The FFCS maker is practice only</h2>
          <p>
            The FFCS maker does not register you for any course. Always confirm your slots on VTOP.
          </p>
        </section>

        <section className="panel doc-section">
          <h2 className="section-title">Faculty backgrounds can have mistakes</h2>
          <p>
            Faculty backgrounds are summarised from public sources and can contain mistakes. Please
            check anything important for yourself.
          </p>
        </section>

        <section className="panel doc-section">
          <h2 className="section-title">Contact</h2>
          <p>
            For corrections, removal requests or questions, email{" "}
            <a href={`mailto:${CONTACT_EMAIL}`} className="link break-all">
              {CONTACT_EMAIL}
            </a>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
