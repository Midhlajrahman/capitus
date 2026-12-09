import type { Metadata } from "next";
import { About } from "@/components/home/About";
import { Courses } from "@/components/home/Courses";
import { Enquiry } from "@/components/home/Enquiry";
import { Faq } from "@/components/home/Faq";
import { Gallery } from "@/components/home/Gallery";
import { Hero } from "@/components/home/Hero";
import { ShortTerm } from "@/components/home/ShortTerm";
import { Steps } from "@/components/home/Steps";
import { Testimonials } from "@/components/home/Testimonials";
import { WhyChoose } from "@/components/home/WhyChoose";
import { faqJsonLd, organizationJsonLd, serializeJsonLd, websiteJsonLd } from "@/lib/jsonld";

export const metadata: Metadata = {
  title: { absolute: "CA, ACCA & CMA Coaching Institute in Calicut, Kerala | Capitus" },
  description:
    "ISO 9001:2015 certified Capitus Global Business School offers CA, ACCA, CMA USA & CMA India coaching and short-term accounting courses in Calicut. Enroll now.",
  alternates: { canonical: "/" },
};

export default function HomePage() {
  const jsonLd = [organizationJsonLd(), websiteJsonLd(), faqJsonLd()];
  return (
    <>
      {jsonLd.map((data, i) => (
        <script
          key={i}
          type="application/ld+json"
          // Static, server-generated data; serializeJsonLd escapes "<".
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
        />
      ))}
      <Hero />
      <About />
      <WhyChoose />
      <Courses />
      <Steps />
      <ShortTerm />
      <Gallery />
      <Testimonials />
      <Faq />
      <Enquiry />
    </>
  );
}
