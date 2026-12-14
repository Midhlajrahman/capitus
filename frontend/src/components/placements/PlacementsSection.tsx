import { getPlacements } from "@/lib/cms";
import { SectionHead } from "../SectionHead";
import { Placements } from "./Placements";

/**
 * "Placements" on the home page: placed students in a self-scrolling row, with "View all" to /placements.
 * Managed in Django admin (Placements); hidden while none are active.
 */
export async function PlacementsSection() {
  const placements = await getPlacements();
  if (placements.length === 0) return null;
  return (
    <section id="placements" aria-labelledby="placements-title" className="pb-12 sm:pb-16 lg:pb-20">
      <div className="mx-auto w-full px-4 sm:px-14 lg:px-16">
        <SectionHead
          id="placements-title"
          eyebrow="Placements"
          title={
            <>
              Our students, <span className="text-secondary">placed</span>
            </>
          }
          description="Capitus students who have been placed and started their training. Tap a poster to see the post on Instagram."
          action={{ href: "/placements", label: <>View all placements</>, shortLabel: "View all" }}
        />
        <Placements placements={placements} />
      </div>
    </section>
  );
}
