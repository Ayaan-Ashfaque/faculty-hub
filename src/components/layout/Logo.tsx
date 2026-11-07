import Link from "next/link";

export function Logo() {
  return (
    <Link
      href="/"
      aria-label="Faculty-hub home"
      className="inline-flex shrink-0 items-center gap-1 text-2xl font-bold tracking-tight sm:text-[28px]"
    >
      <span className="text-ink">Faculty</span>
      <span className="rounded bg-accent px-1.5 py-0.5 leading-none text-on-accent">hub</span>
    </Link>
  );
}
