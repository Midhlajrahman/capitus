import type { Metadata } from "next";
import { CtaLinks } from "@/components/CtaLinks";
import { JsonLd } from "@/components/JsonLd";
import { PageBanner } from "@/components/PageBanner";
import { Courses } from "@/components/home/Courses";
import { Faq } from "@/components/home/Faq";
import { ShortTerm } from "@/components/home/ShortTerm";
import { Steps } from "@/components/home/Steps";
import { photos } from "@/lib/content";
import { breadcrumbJsonLd } from "@/lib/jsonld";

export const metadata: Metadata = {
  title: "Courses — CA, ACCA, CMA USA & CMA India Coaching",
  description:
    "Explore CA, ACCA, CMA USA and CMA India coaching and short-term accounting courses at Capitus Global Business School, Calicut.",
  alternates: { canonical: "/courses" },
};

export default function CoursesPage() {
  return (
    <>
      <JsonLd data={[breadcrumbJsonLd([{ name: "Courses", path: "/courses" }])]} />
      <PageBanner
        crumb="Courses"
        eyebrow="Our courses"
        title="Find the right course for your"
        highlight="accounting career"
        intro="CA, ACCA, CMA USA and CMA India coaching, plus short-term accounting courses that build practical, job-ready skills."
        image={photos.intro[2].src}
      >
        <CtaLinks />
      </PageBanner>
      <div className="pt-6 sm:pt-10">
        <Courses />
      </div>
      <ShortTerm />
      <Steps />
      <Faq />
    </>
  );
}
