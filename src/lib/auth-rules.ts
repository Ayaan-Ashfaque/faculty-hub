import { SITE } from "@/config/site";

/** True only for an address on exactly the allowed domain. Subdomains do not count. */
export function isAllowedEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  const parts = email.trim().toLowerCase().split("@");
  return parts.length === 2 && parts[0] !== "" && parts[1] === SITE.allowedEmailDomain;
}

/**
 * Where to send someone after signing in. Only paths inside this site are
 * accepted, so a crafted link cannot bounce a student to another website.
 */
export function safeNextPath(next: string | null | undefined): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.includes("\\")) {
    return "/";
  }
  try {
    const parsed = new URL(next, "https://internal.invalid");
    if (parsed.origin !== "https://internal.invalid") return "/";
    return `${parsed.pathname}${parsed.search}`;
  } catch {
    return "/";
  }
}
