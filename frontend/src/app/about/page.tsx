import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { PageBanner } from "@/components/PageBanner";
import { About } from "@/components/home/About";
import { Gallery } from "@/components/home/Gallery";
import { Steps } from "@/components/home/Steps";
import { Testimonials } from "@/components/home/Testimonials";
import { WhyChoose } from "@/components/home/WhyChoose";
import { CtaLinks } from "@/components/CtaLinks";
import { photos } from "@/lib/content";
import { breadcrumbJsonLd } from "@/lib/jsonld";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Capitus Global Business School is an ISO 9001:2015 certified institute in Calicut offering CA, ACCA, CMA USA, CMA India and short-term accounting courses.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <>
      <JsonLd data={[breadcrumbJsonLd([{ name: "About Us", path: "/about" }])]} />
      <PageBanner
        crumb="About Us"
        eyebrow="Who we are"
        title="Building careers in"
        highlight="finance & accounting"
        intro="An ISO 9001:2015 certified institute in Calicut, Kerala, offering CA, ACCA, CMA USA, CMA India and short-term accounting courses."
        image={photos.intro[0].src}
      >
        <CtaLinks />
      </PageBanner>
      <About />
      <WhyChoose />
      <Steps />
      <Testimonials />
      <Gallery />
    </>
  );
}
