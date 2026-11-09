import type { Metadata, Viewport } from "next";
import { PreviewBanner } from "@/components/layout/PreviewBanner";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SITE } from "@/config/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "Faculty-hub: VIT Bhopal Faculty Ratings, Slot Matrix and FFCS Maker",
    template: `%s | ${SITE.name} VIT Bhopal`,
  },
  description: SITE.description,
  // Proves to Google Search Console that this site is ours.
  verification: { google: "AroziX88QPoNeteR8bDEttmRlVZHS1FohbEIQe5EwNU" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

// Runs before the first paint so a saved theme never flashes the wrong colours.
const applySavedTheme = `try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: applySavedTheme }} />
      </head>
      <body className="flex min-h-dvh flex-col">
        <SiteHeader />
        <PreviewBanner />
        <main className="flex-1">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
