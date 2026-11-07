import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Community guidelines",
  description: "How to rate fairly on Faculty-hub, what is not allowed, and how reporting works.",
};

export default function GuidelinesPage() {
  return (
    <div className="wrap py-6">
      <h1 className="text-[28px] font-bold leading-tight text-ink">Community guidelines</h1>
      <p className="mt-2 max-w-3xl text-[15px] text-ink-2">
        Faculty-hub only works if students can trust what they read. Please keep these few rules in
        mind when you rate a faculty or write a remark.
      </p>

      <div className="mt-5 grid gap-3 md:grid-cols-2">
        <section className="panel doc-section">
          <h2 className="section-title">Rate the teaching, not the person</h2>
          <p>
            Talk about how a faculty teaches, how fairly they mark, and how they treat students in
            class. Honest, specific feedback helps the next batch choose well.
          </p>
        </section>

        <section className="panel doc-section">
          <h2 className="section-title">What is not allowed</h2>
          <ul>
            <li>Abuse, swearing or insults</li>
            <li>Personal attacks on anyone</li>
            <li>Rumours, or things you only heard from someone else</li>
            <li>Private details, such as someone&apos;s home address, family or health</li>
          </ul>
        </section>

        <section className="panel doc-section">
          <h2 className="section-title">Only rate faculty who taught you</h2>
          <p>
            Please rate only faculty you have actually been taught by. Each student can rate each
            faculty once. If you rate the same faculty again, your new rating replaces the old one.
          </p>
        </section>

        <section className="panel doc-section">
          <h2 className="section-title">How reporting works</h2>
          <p>
            Every remark has a report button, and you do not need to sign in to use it. When five
            different people report a remark, it is hidden until it has been checked. If it follows
            these guidelines it comes back. If it does not, it stays hidden.
          </p>
        </section>
      </div>
    </div>
  );
}
