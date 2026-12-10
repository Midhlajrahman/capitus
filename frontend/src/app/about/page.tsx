import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { PageBanner } from "@/components/PageBanner";
import { MissionVision, Programmes, Recognition, Story, Strengths } from "@/components/about/AboutSections";
import { aboutCopy } from "@/lib/content";
import { breadcrumbJsonLd } from "@/lib/jsonld";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Capitus Global Business School is an ISO 9001:2015 certified institute in Calicut offering CA, ACCA, CMA USA, CMA India and short-term accounting courses.",
  alternates: { canonical: "/about" },
};

/** About page: its own sections (story, mission & vision, strengths, recognition, courses), not the home page's. */
export default function AboutPage() {
  return (
    <>
      <JsonLd data={[breadcrumbJsonLd([{ name: "About Us", path: "/about" }])]} />
      <PageBanner
        crumb="About Us"
        title={aboutCopy.tagline}
        highlight={aboutCopy.taglineHighlight}
        intro={aboutCopy.promise}
      />
      <Story />
      <MissionVision />
      <Strengths />
      <Recognition />
      <Programmes />
    </>
  );
}
