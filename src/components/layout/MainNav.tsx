"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_LINKS } from "@/config/site";

function isActive(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

export function MainNav() {
  const pathname = usePathname();
  return <NavLinks pathname={pathname} />;
}

/** Shown while the page is loading, before the current address is known. */
export function NavLinks({ pathname }: { pathname?: string }) {
  return (
    <ul className="flex items-center gap-1">
      {NAV_LINKS.map((link) => {
        const active = pathname !== undefined && isActive(pathname, link.href);
        return (
          <li key={link.href} className="shrink-0">
            <Link
              href={link.href}
              aria-current={active ? "page" : undefined}
              className={`block border-b-2 px-3 py-2.5 text-sm font-bold uppercase tracking-wide transition-colors ${
                active
                  ? "border-accent text-accent-ink"
                  : "border-transparent text-ink hover:border-accent hover:text-accent-ink"
              }`}
            >
              {link.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
