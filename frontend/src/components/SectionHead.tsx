import Link from "next/link";
import { Eyebrow } from "./Eyebrow";
import { ArrowRightIcon } from "./icons";

/** Title size shared by every section heading (also used by the FAQ / Testimonials / Why Choose headings). */
export const sectionTitle = "font-display text-2xl font-semibold leading-[1.15] tracking-tight text-balance sm:text-3xl lg:text-4xl";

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
        <h2 id={id} className={`mt-3 text-ink sm:mt-4 ${sectionTitle}`}>
          {title}
        </h2>
      </div>

      {action && (
        <Link
          href={action.href}
          className="group col-start-2 row-start-1 inline-flex shrink-0 items-center gap-2 self-end whitespace-nowrap rounded-full bg-brand py-1 pl-3.5 pr-1 text-xs font-semibold text-white transition hover:bg-secondary sm:gap-3 sm:py-1.5 sm:pl-5 sm:pr-1.5 sm:text-sm lg:row-span-2"
        >
          {action.shortLabel ? (
            <>
              <span className="sm:hidden">{action.shortLabel}</span>
              <span className="hidden sm:inline">{action.label}</span>
            </>
          ) : (
            action.label
          )}
          <span className="grid h-7 w-7 place-items-center rounded-full bg-accent text-brand transition group-hover:translate-x-0.5 sm:h-8 sm:w-8">
            <ArrowRightIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </span>
        </Link>
      )}

      {description && (
        <p className="col-span-2 mt-3 max-w-xl text-sm leading-relaxed text-pretty text-muted sm:text-[15px] lg:col-span-1 lg:text-base">
          {description}
        </p>
      )}
    </div>
  );
}
