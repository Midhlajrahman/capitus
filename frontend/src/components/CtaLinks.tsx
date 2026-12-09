import Link from "next/link";
import { site } from "@/lib/site";
import { ArrowRightIcon, PhoneIcon } from "./icons";

/** Banner actions: primary "Contact us" + phone link (white text, for dark banners). */
export function CtaLinks() {
  return (
    <>
      <Link
        href="/contact"
        className="group inline-flex items-center gap-4 rounded-full bg-accent py-1.5 pl-6 pr-1.5 font-semibold text-brand-dark transition hover:bg-accent-dark"
      >
        Contact us
        <span className="grid h-10 w-10 place-items-center rounded-full bg-brand text-white transition group-hover:translate-x-0.5">
          <ArrowRightIcon className="h-4 w-4" />
        </span>
      </Link>
      <a
        href={`tel:${site.phone.tel}`}
        className="inline-flex items-center gap-2 rounded-full bg-white/10 px-6 py-3.5 font-semibold text-white ring-1 ring-white/25 backdrop-blur-md transition hover:bg-white hover:text-ink"
      >
        <PhoneIcon className="h-4 w-4" /> {site.phone.display}
      </a>
    </>
  );
}
