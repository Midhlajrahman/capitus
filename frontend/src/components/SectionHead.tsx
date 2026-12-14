import Link from "next/link";
import { Eyebrow } from "./Eyebrow";
import { ArrowRightIcon } from "./icons";

/** Title size shared by every section heading (also used by the FAQ / Testimonials / Why Choose headings). */
/**
 * Title shape shared by every section heading (also the FAQ / Testimonials / Why Choose headings): big uppercase
 * display type like the hero headline. Add `title-ink` (light sections) or `title-light` (dark panels) for the
 * hero's solid-to-soft fade; highlighted words inside keep their own colour.
 */
export const sectionTitle =
  "font-display text-[1.55rem] font-semibold uppercase leading-[1.12] tracking-[0.01em] text-balance sm:text-[2rem] lg:text-[2.5rem]";

/**
 * Shared section heading. The title and the action button always sit on one row (button on the right);
 * the description runs full width underneath on phones, and beside the button's column on desktop,
 * where the button lines up with the bottom of the text.
 */
export function SectionHead({
  id,
  eyebrow,
  title,
  description,
  action,
}: {
  id: string;
  eyebrow: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  /** `shortLabel` is shown on phones, where the button shares the row with the title. */
  action?: { href: string; label: React.ReactNode; shortLabel?: React.ReactNode };
}) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-x-4 lg:gap-x-12">
      <div className="max-w-2xl">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h2 id={id} className={`title-ink mt-3 sm:mt-4 ${sectionTitle}`}>
          {title}
        </h2>
      </div>

      {action && (
        <Link
          data-reveal="soft"
          href={action.href}
          className="cut group col-start-2 row-start-1 inline-flex shrink-0 items-center gap-2 self-end whitespace-nowrap bg-brand px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-secondary [--cut:9px] sm:gap-3 sm:px-6 sm:py-3.5 sm:text-sm lg:row-span-2 glass-btn"
        >
          {action.shortLabel ? (
            <>
              <span className="sm:hidden">{action.shortLabel}</span>
              <span className="hidden sm:inline">{action.label}</span>
            </>
          ) : (
            action.label
          )}
          <ArrowRightIcon className="h-4 w-4 -rotate-45 text-accent transition group-hover:rotate-0" />
        </Link>
      )}

      {description && (
        <p data-reveal="soft" className="col-span-2 mt-3 max-w-xl text-sm leading-relaxed text-pretty text-muted sm:text-[15px] lg:col-span-1 lg:text-base">
          {description}
        </p>
      )}
    </div>
  );
}
