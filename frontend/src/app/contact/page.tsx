import { EnquiryForm } from "@/components/EnquiryForm";
import { Eyebrow } from "@/components/Eyebrow";
import { JsonLd } from "@/components/JsonLd";
import { PageBanner } from "@/components/PageBanner";
import { Faq } from "@/components/home/Faq";
import { ArrowRightIcon, ClockIcon, MailIcon, PhoneIcon, PinIcon, WhatsAppIcon } from "@/components/icons";
import { getContact, getCourses } from "@/lib/cms";
import { breadcrumbJsonLd } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/seo";
import { fullAddress, site, whatsappHref, type Contact } from "@/lib/site";

export const generateMetadata = () => pageMetadata("contact");

/** Text Google Maps searches for, and the "Get directions" link (the one from Site settings, if given). */
function maps(contact: Contact) {
  const query = encodeURIComponent(`${site.name}, ${fullAddress(contact)}`);
  return { query, directionsUrl: contact.mapUrl || `https://www.google.com/maps/search/?api=1&query=${query}` };
}

const channels = (contact: Contact) => [
  {
    label: "Call us",
    value: contact.phone.display,
    note: "Speak to a counsellor",
    href: `tel:${contact.phone.tel}`,
    icon: PhoneIcon,
    tone: "bg-brand text-white",
  },
  {
    label: "WhatsApp",
    value: "Chat with our team",
    note: "Quick questions & details",
    href: whatsappHref(contact),
    external: true,
    icon: WhatsAppIcon,
    tone: "bg-[#25d366] text-white",
  },
  {
    label: "Email",
    value: contact.email,
    note: "We’ll reply by email",
    href: `mailto:${contact.email}`,
    icon: MailIcon,
    tone: "bg-secondary text-white",
  },
  {
    label: "Visit us",
    value: contact.address.short,
    note: "Get directions",
    href: maps(contact).directionsUrl,
    external: true,
    icon: PinIcon,
    tone: "bg-accent text-brand-dark",
  },
];

const nextSteps = [
  "Tell us which course you are interested in, or just ask a question.",
  "A counsellor calls you back on the number you give.",
  "Get clear answers on eligibility, batches and fees.",
];

/** General enquiry form; the course list comes from the admin (active courses only). */
async function Enquiry() {
  const contact = await getContact();
  const { professional, shortTerm } = await getCourses();
  const pick = (list: typeof professional) => list.map((c) => ({ slug: c.slug, title: c.title }));
  const courses = [
    { label: "Professional courses", options: pick(professional) },
    { label: "Short-term courses", options: pick(shortTerm) },
  ];

  return (
    <section id="enquire" aria-labelledby="enquire-title" className="glass-stage scroll-mt-28 pb-12 sm:pb-16 lg:pb-20">
      <div className="mx-auto grid w-full gap-10 px-4 sm:px-14 lg:grid-cols-12 lg:gap-16 lg:px-16">
        {/* left: guidance, stays in view while the form is filled */}
        <div className="lg:col-span-5 lg:sticky lg:top-28 lg:self-start">
          <Eyebrow>Enquiry</Eyebrow>
          <h2 id="enquire-title" className="mt-4 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Request a <span className="text-secondary">call back</span>
          </h2>
          <p className="mt-4 max-w-md leading-relaxed text-muted">
            Leave your details and a counsellor will get in touch to help you choose the right course.
          </p>

          {/* a real sequence, so numbered and joined by a line */}
          <ol className="mt-8 max-w-md">
            {nextSteps.map((step, i) => (
              <li key={step} className="relative flex gap-4 pb-6 last:pb-0">
                {i < nextSteps.length - 1 && (
                  <span aria-hidden className="absolute left-4 top-9 bottom-1 w-px -translate-x-1/2 bg-line" />
                )}
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-soft font-display text-sm font-semibold text-brand">
                  {i + 1}
                </span>
                <span className="pt-1 text-[0.95rem] leading-relaxed text-ink">{step}</span>
              </li>
            ))}
          </ol>

          <p className="mt-8 max-w-md border-t border-line pt-5 text-sm text-muted">
            Prefer to talk now? Call{" "}
            <a href={`tel:${contact.phone.tel}`} className="font-semibold text-ink underline-offset-4 hover:text-secondary hover:underline">
              {contact.phone.display}
            </a>
            .
          </p>
        </div>

        {/* right: the form, the only raised panel in the section */}
        <div className="lg:col-span-7">
          <div className="glass rounded-card border border-line bg-white/55 p-6 shadow-[0_30px_70px_-50px_rgba(15,23,80,0.45)] sm:p-10">
            <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1 border-b border-line pb-5">
              <h3 className="font-display text-xl font-semibold text-ink">Your details</h3>
              <p className="text-sm text-muted">
                Fields marked <span className="text-red-500">*</span> are required
              </p>
            </div>
            <div className="mt-6">
              <EnquiryForm courses={courses} submitLabel="Send enquiry" wide />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default async function ContactPage() {
  const contact = await getContact();
  const { query: mapsQuery, directionsUrl } = maps(contact);
  return (
    <>
      <JsonLd data={[breadcrumbJsonLd([{ name: "Contact Us", path: "/contact" }])]} />
      <PageBanner
        crumb="Contact Us"
        title="Let’s talk about your"
        highlight="career goals"
        intro="Questions about courses, eligibility, batches or fees? Call, WhatsApp, visit us or send an enquiry — our counsellors are happy to help."
      />

      {/* contact channels */}
      <section aria-labelledby="channels-title" className="glass-stage pb-12 pt-6 sm:pb-16 sm:pt-10 lg:pb-20">
        <div className="mx-auto w-full px-4 sm:px-14 lg:px-16">
          <h2 id="channels-title" className="sr-only">
            Ways to reach us
          </h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
            {channels(contact).map((c) => (
              <li key={c.label}>
                <a
                  href={c.href}
                  {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="group glass flex h-full flex-col rounded-card bg-white/55 p-6 ring-1 ring-line transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_50px_-30px_rgba(74,29,255,0.5)] hover:ring-secondary/40"
                >
                  <span className="flex items-center justify-between">
                    <span className={`grid h-12 w-12 place-items-center rounded-inner ${c.tone}`}>
                      <c.icon className="h-5 w-5" />
                    </span>
                    <span className="grid h-9 w-9 place-items-center rounded-inner text-muted ring-1 ring-line transition duration-300 group-hover:-rotate-45 group-hover:bg-brand group-hover:text-white group-hover:ring-brand">
                      <ArrowRightIcon className="h-4 w-4" />
                    </span>
                  </span>
                  <span className="mt-6 text-sm font-medium text-muted">{c.label}</span>
                  <span className="mt-1 break-words font-sans text-lg font-semibold text-ink">{c.value}</span>
                  <span className="mt-auto pt-3 text-sm text-secondary">{c.note}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Enquiry />

      {/* location */}
      <section aria-labelledby="location-title" className="glass-stage pb-12 sm:pb-16 lg:pb-20">
        <div className="mx-auto grid w-full gap-6 px-4 sm:px-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-8 lg:px-16">
          <div className="glass flex flex-col rounded-card bg-surface/55 p-6 ring-1 ring-line sm:p-8">
            <Eyebrow>Our campus</Eyebrow>
            <h2 id="location-title" className="mt-4 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              Visit us in <span className="text-secondary">Calicut</span>
            </h2>
            <address className="mt-6 space-y-5 not-italic">
              <p className="flex gap-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-inner bg-white text-secondary ring-1 ring-line">
                  <PinIcon className="h-5 w-5" />
                </span>
                <span className="text-sm leading-relaxed text-muted">
                  <span className="block font-semibold text-ink">{site.name}</span>
                  {fullAddress(contact)}
                </span>
              </p>
              <p className="flex gap-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-inner bg-white text-secondary ring-1 ring-line">
                  <PhoneIcon className="h-5 w-5" />
                </span>
                <span className="text-sm leading-relaxed text-muted">
                  <span className="block font-semibold text-ink">Phone</span>
                  <a href={`tel:${contact.phone.tel}`} className="hover:text-secondary">
                    {contact.phone.display}
                  </a>
                </span>
              </p>
              {contact.openingHours && (
                <p className="flex gap-4">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-inner bg-white text-secondary ring-1 ring-line">
                    <ClockIcon className="h-5 w-5" />
                  </span>
                  <span className="text-sm leading-relaxed text-muted">
                    <span className="block font-semibold text-ink">Hours</span>
                    {contact.openingHours}
                  </span>
                </p>
              )}
            </address>
            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group mt-8 inline-flex w-fit items-center gap-4 cut bg-brand py-3.5 px-6 font-semibold text-white transition hover:bg-secondary lg:mt-auto glass-btn"
            >
              Get directions
              <span aria-hidden className="grid place-items-center transition group-hover:translate-x-0.5">
                <ArrowRightIcon className="h-4 w-4" />
              </span>
            </a>
          </div>

          <div data-reveal="photo" className="relative min-h-80 overflow-hidden rounded-card bg-surface ring-1 ring-line lg:min-h-[28rem]">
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
