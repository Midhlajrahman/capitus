import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { Footer } from "@/components/Footer";
import { StickyContact } from "@/components/StickyContact";
import { Header, type CourseMenu } from "@/components/Header";
import { courseTypes, getContact, getCourses } from "@/lib/cms";
import { ContactProvider } from "@/components/ContactProvider";
import { Analytics } from "@/components/Analytics";
import { PageLoader } from "@/components/PageLoader";
import { RevealOnScroll } from "@/components/RevealOnScroll";
import { SmoothScroll } from "@/components/SmoothScroll";
import { site } from "@/lib/site";
import "./globals.css";

// Brand font, self-hosted by next/font (variable weight 200–800): Plus Jakarta Sans for everything — headings,
// body text, buttons, menus and the home About statement. Clean and professional, easy to read at small sizes,
// confident in the big uppercase titles. One family keeps the site consistent and loads a single font file.
const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} | CA, CMA & ACCA Coaching in Calicut`, template: `%s | ${site.shortName}` },
  description: site.description,
  applicationName: site.name,
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: site.name,
    images: [{ url: site.shareImage, alt: site.name, width: 1200, height: 630 }],
  },
  verification: { google: site.googleSiteVerification },
  twitter: { card: "summary_large_image" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#04004c",
};

/** "Courses" dropdown in the header: one entry per course type that has active courses (from Django). */
async function courseMenu(): Promise<CourseMenu> {
  const { professional, shortTerm } = await getCourses();
  return [
    { ...courseTypes.professional, list: professional },
    { ...courseTypes.short_term, list: shortTerm },
  ]
    .filter((t) => t.list.length > 0)
    .map((t) => ({
      type: t.label,
      href: t.href,
      blurb: t.blurb,
      courses: t.list.map((c) => ({ title: c.title, href: `/courses/${c.slug}` })),
    }));
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const [menu, contact] = await Promise.all([courseMenu(), getContact()]);
  return (
    // suppressHydrationWarning: browser extensions (e.g. GitMind, Grammarly, dark-mode tools) add attributes
    // to <html> before React loads. This only silences attribute diffs on this one element, not its children.
    // data-loaded: the page is shown at once (no loading screen on a full page load), so animations start straight away
    <html lang="en-IN" data-loaded="true" className={`${jakarta.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="flex min-h-full flex-col font-sans">
        <noscript>
          {/* without JS: no loader, and entrance animations run normally */}
          <style>{"[data-page-loader]{display:none!important}.anim-gate,.anim-gate *{animation-play-state:running!important}[data-countup]{visibility:visible!important}"}</style>
        </noscript>
        <PageLoader />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-white focus:px-4 focus:py-2 focus:font-semibold focus:text-brand focus:shadow"
        >
          Skip to content
        </a>
        <ContactProvider value={contact}>
          <Header courseMenu={menu} />
          <main className="flex-1">{children}</main>
        </ContactProvider>
        <Footer />
        <StickyContact />
        <RevealOnScroll />
        <SmoothScroll />
        <Analytics />
      </body>
    </html>
  );
}
