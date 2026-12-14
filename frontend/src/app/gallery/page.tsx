import { JsonLd } from "@/components/JsonLd";
import { PageBanner } from "@/components/PageBanner";
import { GallerySection } from "@/components/home/GallerySection";
import { breadcrumbJsonLd } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/seo";

export const generateMetadata = () => pageMetadata("gallery");

/** All "Campus life" photos (managed in Django admin → Gallery). */
export default function GalleryPage() {
  return (
    <>
      <JsonLd data={[breadcrumbJsonLd([{ name: "Campus life", path: "/gallery" }])]} />
      <PageBanner
        crumb="Campus life"
        title="Life at"
        highlight="Capitus"
        intro="Our classrooms, mentoring sessions, events and student life in Calicut."
      />
      <GallerySection variant="grid" />
    </>
  );
}
