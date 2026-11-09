import type { MetadataRoute } from "next";
import { SITE } from "@/config/site";
import { listFacultySlugs } from "@/lib/data";

/** The pages search engines should list. Sign-in, rating forms and the directory are left out. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ["", "/faculty", "/compare", "/slots", "/ffcs", "/guidelines", "/privacy", "/terms"];
  const faculty = await listFacultySlugs();
  return [
    ...pages.map((page) => ({ url: `${SITE.url}${page}`, changeFrequency: "daily" as const, priority: page ? 0.7 : 1 })),
    ...faculty.map(({ slug, updatedAt }) => ({
      url: `${SITE.url}/faculty/${slug}`,
      lastModified: new Date(updatedAt),
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
  ];
}
