import Link from "next/link";
import { CREDITS } from "@/config/site";

const FOOTER_LINKS = [
  { href: "/guidelines", label: "Community guidelines" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
];

export function SiteFooter() {
  return (
    <footer className="mt-12 bg-surface">
      <div className="wrap py-8 text-center">
        <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm">
          {FOOTER_LINKS.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className="text-ink-2 hover:text-accent-ink">
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
        <p className="mx-auto mt-4 max-w-2xl text-sm text-ink-3">
          Ratings and remarks are the anonymous opinions of students. Faculty-hub is an independent
          student project and is not affiliated with VIT Bhopal University.
        </p>
        <p className="mt-6 text-base font-bold text-ink">
          Made by{" "}
          <a href={CREDITS[0].url} target="_blank" rel="noopener noreferrer" className="link">
            {CREDITS[0].name}
          </a>{" "}
          and{" "}
          <a href={CREDITS[1].url} target="_blank" rel="noopener noreferrer" className="link">
            {CREDITS[1].name}
          </a>
        </p>
      </div>
    </footer>
  );
}
