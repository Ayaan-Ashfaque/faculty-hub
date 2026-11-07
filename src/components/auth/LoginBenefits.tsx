import Link from "next/link";
import { SITE } from "@/config/site";

/** Says plainly what signing in unlocks. `next` is where to return afterwards. */
export function LoginBenefits({ next }: { next?: string }) {
  const href = next ? `/signin?next=${encodeURIComponent(next)}` : "/signin";

  return (
    <p className="panel px-4 py-3 text-sm text-ink-2">
      No login is needed to view ratings.{" "}
      <Link href={href} className="link">
        Sign in
      </Link>{" "}
      with your @{SITE.allowedEmailDomain} account to add ratings and view faculty phone numbers.
    </p>
  );
}
