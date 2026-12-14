import { JsonLd } from "@/components/JsonLd";
import { PageBanner } from "@/components/PageBanner";
import { MissionVision, Programmes, Recognition, Story, Strengths } from "@/components/about/AboutSections";
import { Team } from "@/components/about/Team";
import { aboutCopy } from "@/lib/content";
import { breadcrumbJsonLd } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/seo";

export const generateMetadata = () => pageMetadata("about");

/** About page: its own sections (story, mission & vision, strengths, team, recognition, courses), not the home page's. */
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
      <Team />
      <Recognition />
      <Programmes />
    </>
  );
}
