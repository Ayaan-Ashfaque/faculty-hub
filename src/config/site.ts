/**
 * Site-wide settings. Links, names and contact details live here so that they
 * can be changed in one place.
 */
export const SITE = {
  name: "Faculty-hub",
  /** The live address. Used for the sitemap that search engines read. */
  url: "https://facultyhub-vitb.vercel.app",
  description:
    "Anonymous faculty ratings, slot matrix and an FFCS practice maker for VIT Bhopal students.",
  /** Only accounts on this exact domain may add a faculty or a rating. */
  allowedEmailDomain: "vitbhopal.ac.in",
} as const;

export const SWAYAMVAR = {
  name: "VITB Swayamvar",
  url: "https://vitb-swayamvar-v2.vercel.app",
} as const;

export const PROMOTIONS = {
  /** Set to false to hide the paid-promotions block across the whole site. */
  enabled: true,
  email: "deeeeeep.space32@gmail.com",
} as const;

/** Shown on the privacy and terms pages for corrections and removal requests. */
export const CONTACT_EMAIL = PROMOTIONS.email;

export const CREDITS = [
  { name: "Ayaan", url: "https://github.com/ayu-rox007" },
  { name: "Anurima Singh", url: "https://github.com/hey-anurima" },
] as const;

export const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/faculty", label: "Faculty" },
  { href: "/slots", label: "Slot Matrix" },
  { href: "/ffcs", label: "FFCS Maker" },
  { href: "/compare", label: "Compare" },
  { href: "/directory", label: "Directory" },
] as const;
