import { JsonLd } from "@/components/JsonLd";
import { PageBanner } from "@/components/PageBanner";
import { Placements } from "@/components/placements/Placements";
import { getPlacements } from "@/lib/cms";
import { breadcrumbJsonLd } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/seo";

export const generateMetadata = () => pageMetadata("placements");

/** Every placed student (managed in Django admin → Placements). */
export default async function PlacementsPage() {
  const placements = await getPlacements();
  return (
    <>
      <JsonLd data={[breadcrumbJsonLd([{ name: "Placements", path: "/placements" }])]} />
      <PageBanner
        crumb="Placements"
        title="Our students,"
        highlight="placed"
        intro="Capitus students who have been placed and started their training period. Tap a poster to see the post on Instagram."
      />
      <section aria-label="Placed students" className="mx-auto w-full px-4 pb-12 pt-6 sm:px-14 sm:pb-16 sm:pt-8 lg:px-16 lg:pb-20">
        {placements.length > 0 ? (
          <Placements placements={placements} variant="grid" />
        ) : (
          <p className="py-16 text-center text-muted">Placement stories are coming soon.</p>
        )}
      </section>
    </>
  );
}
