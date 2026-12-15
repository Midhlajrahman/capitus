import Image from "next/image";
import { Eyebrow } from "../Eyebrow";
import { sectionTitle } from "../SectionHead";
import { getContact, getFaqs } from "@/lib/cms";
import { faqJsonLd, serializeJsonLd } from "@/lib/jsonld";
import { whatsappHref } from "@/lib/site";
import { MailIcon, PhoneIcon, PlusIcon, WhatsAppIcon } from "../icons";
import { PHOTO_QUALITY } from "@/lib/images";

/**
 * FAQ: sticky intro + "still have questions" card on the left, numbered accordion on the right.
 * Native <details name="faq"> = exclusive accordion with no JS; content stays in the HTML for SEO.
 * Opening animates via ::details-content where supported (see .faq-item in globals.css).
 * Questions come from Django admin (FAQs) via getFaqs(); with none active the section is hidden.
 * `jsonLd` adds FAQPage structured data built from the same questions (use it on one page only: the home page).
 */
export async function Faq({ jsonLd = false }: { jsonLd?: boolean } = {}) {
  const faqs = await getFaqs();
  if (faqs.length === 0) return null;
  const contact = await getContact();
  return (
    <section id="faq" aria-labelledby="faq-title" className="glass-stage pb-12 sm:pb-16 lg:pb-20">
      {jsonLd && (
        <script
          type="application/ld+json"
          // Server-generated from the admin's FAQs; serializeJsonLd escapes "<".
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqJsonLd(faqs)) }}
        />
      )}
      <div className="mx-auto grid w-full gap-10 px-4 sm:px-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16 lg:px-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <Eyebrow>FAQ</Eyebrow>
          <h2 id="faq-title" className={`title-ink mt-4 ${sectionTitle}`}>
            Questions students <span className="text-secondary">ask us most</span>
          </h2>
          <p className="mt-3 max-w-md text-[15px] leading-relaxed text-pretty text-muted sm:text-base">
            Got questions about CA, ACCA or CMA coaching in Calicut? Start here — and if your question isn&apos;t
            listed, our counsellors are happy to help.
          </p>

          <div
            data-reveal
            className="relative mt-10 rounded-card sm:mt-14 glass bg-white/55 p-6 ring-1 ring-line shadow-[0_30px_60px_-45px_rgba(16,24,80,0.45)] sm:p-7"
          >
            {/* counsellor cut-out popping out of the card over a lime circle */}
            <div aria-hidden className="pointer-events-none absolute bottom-[3.75rem] right-3 h-44 w-36 sm:bottom-16 sm:right-6 sm:h-72 sm:w-56">
              <span className="absolute bottom-6 left-1/2 h-32 w-32 -translate-x-1/2 rounded-full bg-accent sm:bottom-10 sm:h-52 sm:w-52" />
              <span className="absolute bottom-6 left-1/2 h-32 w-32 -translate-x-1/2 translate-y-2 rounded-full ring-1 ring-ink/10 sm:bottom-10 sm:h-52 sm:w-52 sm:translate-y-3" />
              <Image quality={PHOTO_QUALITY}
                src="/images/hero-student.webp"
                alt=""
                width={838}
                height={1081}
                sizes="14rem"
                className="absolute bottom-0 left-1/2 h-full w-auto max-w-none -translate-x-1/2"
              />
            </div>

            <div className="relative max-w-[55%] sm:max-w-[52%]">
              <p className="whitespace-nowrap font-display text-xs font-semibold uppercase tracking-[0.14em] text-secondary">Talk to a counsellor</p>
              <p className="mt-2 font-display text-2xl font-semibold leading-tight text-ink">Still have questions?</p>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Get clear answers on courses, eligibility, batches and fees.
              </p>
            </div>

            <div className="relative mt-6 flex max-w-[55%] flex-col gap-2.5 sm:max-w-[15rem]">
              <a
                href={`tel:${contact.phone.tel}`}
                className="cut inline-flex flex-1 items-center justify-center gap-2 bg-brand px-4 py-3 text-sm font-semibold text-white transition hover:bg-secondary glass-btn"
              >
                <PhoneIcon className="h-4 w-4" /> Call us
              </a>
              <a
                href={whatsappHref(contact)}
                target="_blank"
                rel="noopener noreferrer"
                className="cut inline-flex flex-1 items-center justify-center gap-2 bg-surface px-4 py-3 text-sm font-semibold text-ink transition hover:ring-[#25d366]"
              >
                <WhatsAppIcon className="h-4 w-4 text-[#25d366]" /> WhatsApp
              </a>
            </div>

            <div className="relative mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line pt-4 text-sm">
              <a href={`mailto:${contact.email}`} className="inline-flex items-center gap-2 text-muted hover:text-ink">
                <MailIcon className="h-4 w-4 text-secondary" /> {contact.email}
              </a>
              <a href={`tel:${contact.phone.tel}`} className="inline-flex items-center gap-2 font-semibold text-ink hover:text-secondary">
                <PhoneIcon className="h-4 w-4 text-secondary" /> {contact.phone.display}
              </a>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          {faqs.map((f, i) => (
            <details
              key={`${i}-${f.q}`}
              name="faq"
              open={i === 0}
              className="faq-item group rounded-card bg-white ring-1 ring-line transition-[background-color,box-shadow] duration-300 hover:ring-secondary/40 open:bg-brand-soft/60 open:ring-secondary/30"
            >
              <summary className="flex cursor-pointer list-none items-center gap-4 rounded-card px-5 py-4 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary sm:px-6 sm:py-5">
                <span
                  aria-hidden
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-inner bg-surface font-display text-sm font-semibold text-muted transition-colors group-open:bg-secondary group-open:text-white"
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="flex-1 text-[0.95rem] font-semibold leading-snug text-ink sm:text-base">{f.q}</h3>
                <span
                  aria-hidden
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-inner ring-1 ring-line transition duration-300 group-hover:ring-secondary/40 group-open:rotate-45 group-open:bg-brand group-open:text-white group-open:ring-brand"
                >
                  <PlusIcon className="h-4 w-4" />
                </span>
              </summary>
              <div className="px-5 pb-5 pl-[4.25rem] text-sm leading-relaxed text-muted sm:px-6 sm:pb-6 sm:pl-[4.75rem]">
                <p>{f.a}</p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
