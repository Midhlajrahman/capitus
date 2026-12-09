import type { Metadata } from "next";
import { Eyebrow } from "@/components/Eyebrow";
import { JsonLd } from "@/components/JsonLd";
import { PageBanner } from "@/components/PageBanner";
import { Faq } from "@/components/home/Faq";
import { ArrowRightIcon, ClockIcon, MailIcon, PhoneIcon, PinIcon, WhatsAppIcon } from "@/components/icons";
import { photos } from "@/lib/content";
import { breadcrumbJsonLd } from "@/lib/jsonld";
import { fullAddress, site, whatsappHref } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Contact Capitus Global Business School, Calicut: call, WhatsApp or email us, or visit our campus at Stadium Junction, Kozhikode.",
  alternates: { canonical: "/contact" },
};

const isSet = (v: string) => !v.startsWith("[");
const mapsQuery = encodeURIComponent(`${site.name}, ${fullAddress()}`);
const directionsUrl = isSet(site.mapUrl) ? site.mapUrl : `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`;

const channels = [
  {
    label: "Call us",
    value: site.phone.display,
    note: "Speak to a counsellor",
    href: `tel:${site.phone.tel}`,
    icon: PhoneIcon,
    tone: "bg-brand text-white",
  },
  {
    label: "WhatsApp",
    value: "Chat with our team",
    note: "Quick questions & details",
    href: whatsappHref(),
    external: true,
    icon: WhatsAppIcon,
    tone: "bg-[#25d366] text-white",
  },
  {
    label: "Email",
    value: site.email,
    note: "We’ll reply by email",
    href: `mailto:${site.email}`,
    icon: MailIcon,
    tone: "bg-secondary text-white",
  },
  {
    label: "Visit us",
    value: "Stadium Junction, Kozhikode",
    note: "Get directions",
    href: directionsUrl,
    external: true,
    icon: PinIcon,
    tone: "bg-accent text-brand-dark",
  },
];

export default function ContactPage() {
  return (
    <>
      <JsonLd data={[breadcrumbJsonLd([{ name: "Contact Us", path: "/contact" }])]} />
      <PageBanner
        crumb="Contact Us"
        eyebrow="Contact us"
        title="Let’s talk about your"
        highlight="career goals"
        intro="Questions about courses, eligibility, batches or fees? Call, WhatsApp or visit us — our counsellors are happy to help."
        image={photos.intro[1].src}
      />

      {/* contact channels */}
      <section aria-labelledby="channels-title" className="pb-12 pt-6 sm:pb-16 sm:pt-10 lg:pb-20">
        <div className="mx-auto w-full px-8 sm:px-14 lg:px-16">
          <h2 id="channels-title" className="sr-only">
            Ways to reach us
          </h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
            {channels.map((c) => (
              <li key={c.label}>
                <a
                  href={c.href}
                  {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="group flex h-full flex-col rounded-[1.5rem] bg-white p-6 ring-1 ring-line transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_50px_-30px_rgba(31,99,210,0.5)] hover:ring-secondary/40"
                >
                  <span className="flex items-center justify-between">
                    <span className={`grid h-12 w-12 place-items-center rounded-2xl ${c.tone}`}>
                      <c.icon className="h-5 w-5" />
                    </span>
                    <span className="grid h-9 w-9 place-items-center rounded-full text-muted ring-1 ring-line transition duration-300 group-hover:-rotate-45 group-hover:bg-brand group-hover:text-white group-hover:ring-brand">
                      <ArrowRightIcon className="h-4 w-4" />
                    </span>
                  </span>
                  <span className="mt-6 text-sm font-medium text-muted">{c.label}</span>
                  <span className="mt-1 break-words font-display text-lg font-semibold text-ink">{c.value}</span>
                  <span className="mt-auto pt-3 text-sm text-secondary">{c.note}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* location */}
      <section aria-labelledby="location-title" className="pb-12 sm:pb-16 lg:pb-20">
        <div className="mx-auto grid w-full gap-6 px-8 sm:px-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-8 lg:px-16">
          <div className="flex flex-col rounded-[1.75rem] bg-surface p-6 ring-1 ring-line sm:p-8">
            <Eyebrow>Our campus</Eyebrow>
            <h2 id="location-title" className="mt-4 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              Visit us in <span className="text-secondary">Calicut</span>
            </h2>
            <address className="mt-6 space-y-5 not-italic">
              <p className="flex gap-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white text-secondary ring-1 ring-line">
                  <PinIcon className="h-5 w-5" />
                </span>
                <span className="text-sm leading-relaxed text-muted">
                  <span className="block font-semibold text-ink">{site.name}</span>
                  {fullAddress()}
                </span>
              </p>
              <p className="flex gap-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white text-secondary ring-1 ring-line">
                  <PhoneIcon className="h-5 w-5" />
                </span>
                <span className="text-sm leading-relaxed text-muted">
                  <span className="block font-semibold text-ink">Phone</span>
                  <a href={`tel:${site.phone.tel}`} className="hover:text-secondary">
                    {site.phone.display}
                  </a>
                </span>
              </p>
              {isSet(site.openingHours) && (
                <p className="flex gap-4">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white text-secondary ring-1 ring-line">
                    <ClockIcon className="h-5 w-5" />
                  </span>
                  <span className="text-sm leading-relaxed text-muted">
                    <span className="block font-semibold text-ink">Hours</span>
                    {site.openingHours}
                  </span>
                </p>
              )}
            </address>
            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group mt-8 inline-flex w-fit items-center gap-4 rounded-full bg-brand py-1.5 pl-6 pr-1.5 font-semibold text-white transition hover:bg-secondary lg:mt-auto"
            >
              Get directions
              <span className="grid h-9 w-9 place-items-center rounded-full bg-accent text-brand transition group-hover:translate-x-0.5">
                <ArrowRightIcon className="h-4 w-4" />
              </span>
            </a>
          </div>

          <div data-reveal="zoom" className="relative min-h-80 overflow-hidden rounded-[1.75rem] bg-surface ring-1 ring-line lg:min-h-[28rem]">
            <iframe
              title={`Map showing ${site.name}`}
              src={`https://www.google.com/maps?q=${mapsQuery}&output=embed`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="absolute inset-0 h-full w-full border-0"
            />
          </div>
        </div>
      </section>

      <Faq />
    </>
  );
}
