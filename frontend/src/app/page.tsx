import type { Metadata } from "next";
import { About } from "@/components/home/About";
import { Blog } from "@/components/home/Blog";
import { Courses } from "@/components/home/Courses";
import { Faq } from "@/components/home/Faq";
import { GallerySection } from "@/components/home/GallerySection";
import { HeroEditorial } from "@/components/home/HeroEditorial";
import { ShortTerm } from "@/components/home/ShortTerm";
import { Steps } from "@/components/home/Steps";
import { TestimonialsSection } from "@/components/home/TestimonialsSection";
import { WhyChoose } from "@/components/home/WhyChoose";
import { organizationJsonLd, serializeJsonLd, websiteJsonLd } from "@/lib/jsonld";

export const metadata: Metadata = {
  title: { absolute: "CA, ACCA & CMA Coaching Institute in Calicut, Kerala | Capitus" },
  description:
    "ISO 9001:2015 certified Capitus Global Business School offers CA, ACCA, CMA USA & CMA India coaching and short-term accounting courses in Calicut. Enroll now.",
  alternates: { canonical: "/" },
};

export default function HomePage() {
  const jsonLd = [organizationJsonLd(), websiteJsonLd()];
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
      {/* previous photo-slider hero: <Hero /> from "@/components/home/Hero" */}
      <HeroEditorial />
      <About />
      <WhyChoose />
      <Courses />
      <Steps />
      <ShortTerm />
      <GallerySection />
      <TestimonialsSection />
      <Faq jsonLd />
      <Blog />
    </>
  );
}
