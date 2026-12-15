import { About } from "@/components/home/About";
import { Blog } from "@/components/home/Blog";
import { Courses } from "@/components/home/Courses";
import { Faq } from "@/components/home/Faq";
import { GallerySection } from "@/components/home/GallerySection";
import { HeroPhoto } from "@/components/home/HeroPhoto";
import { PlacementsSection } from "@/components/placements/PlacementsSection";
import { ReelsSection } from "@/components/home/ReelsSection";
import { ShortTerm } from "@/components/home/ShortTerm";
import { Steps } from "@/components/home/Steps";
import { TestimonialsSection } from "@/components/home/TestimonialsSection";
import { WhyChoose } from "@/components/home/WhyChoose";
import { getContact } from "@/lib/cms";
import { organizationJsonLd, serializeJsonLd, websiteJsonLd } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/seo";

export const generateMetadata = () => pageMetadata("home");

export default async function HomePage() {
  const jsonLd = [organizationJsonLd(await getContact()), websiteJsonLd()];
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
      {/* Hidden heroes, kept to switch back to (swap the component and its import):
          cut-out portrait: <HeroEditorial /> from "@/components/home/HeroEditorial"
          photo slider:     <Hero /> from "@/components/home/Hero" */}
      <HeroPhoto />
      <About />
      <WhyChoose />
      <Courses />
      <Steps />
      <ShortTerm />
      <PlacementsSection />
      <GallerySection />
      <TestimonialsSection />
      <ReelsSection />
      <Faq jsonLd />
      <Blog />
    </>
  );
}
