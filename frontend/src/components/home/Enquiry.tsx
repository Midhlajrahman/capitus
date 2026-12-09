import Link from "next/link";
import { Eyebrow } from "../Eyebrow";
import { fullAddress, site, whatsappHref } from "@/lib/site";
import { ArrowRightIcon, ClockIcon, DownloadIcon, MailIcon, PhoneIcon, PinIcon, WhatsAppIcon } from "../icons";
import { EnquiryForm } from "./EnquiryForm";

/** Closing CTA band + enquiry form. */
export function Enquiry() {
  return (
    <section id="enquire" aria-labelledby="enquire-title" className="relative isolate overflow-hidden bg-linear-to-b from-white via-brand-soft to-white pb-16 pt-16 sm:pb-24 sm:pt-20">
      <div aria-hidden className="bg-grid absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_60%_50%_at_50%_20%,black,transparent)]" />
      <div id="contact" className="mx-auto w-full px-8 sm:px-14 lg:px-16">
        <div className="mx-auto max-w-2xl text-center">
          <Eyebrow>Get started</Eyebrow>
          <h2 id="enquire-title" className="mt-4 font-display text-3xl font-semibold tracking-tight text-ink sm:text-5xl">
            Start Your Journey Towards a Global Accounting Career
          </h2>
          <p className="mt-4 text-muted">
            Tell us which course you&apos;re interested in and our team will get back to you with batch timings, fees
            and admission details.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="#enquiry-form"
              className="group inline-flex items-center justify-between gap-4 rounded-full bg-brand py-1.5 pl-6 pr-1.5 font-semibold text-white transition hover:bg-secondary"
            >
              Enroll Now
              <span className="grid h-9 w-9 place-items-center rounded-full bg-white text-brand transition group-hover:translate-x-0.5">
                <ArrowRightIcon className="h-4 w-4" />
              </span>
            </Link>
            <a
              href={site.brochureUrl}
              download
              className="inline-flex items-center justify-center gap-2 rounded-full border border-brand/20 bg-white px-6 py-3 font-semibold text-brand transition hover:border-brand"
            >
              <DownloadIcon className="h-5 w-5" /> Download Brochure
            </a>
          </div>
        </div>

        <div className="mt-14 grid gap-6 lg:grid-cols-[1fr_1.6fr]">
          <ul className="space-y-3 self-start">
            {[
              { Icon: PhoneIcon, label: "Call us", value: site.phone.display, href: `tel:${site.phone.tel}` },
              { Icon: WhatsAppIcon, label: "WhatsApp", value: "Chat with us", href: whatsappHref(), external: true },
              { Icon: MailIcon, label: "Email", value: site.email, href: `mailto:${site.email}` },
              { Icon: PinIcon, label: "Visit us", value: fullAddress() },
              { Icon: ClockIcon, label: "Working hours", value: site.openingHours },
            ].map(({ Icon, label, value, href, external }) => (
              <li key={label} className="flex items-start gap-4 rounded-2xl border border-line bg-white p-4">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-secondary">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="min-w-0 leading-snug">
                  <span className="block text-xs text-muted">{label}</span>
                  {href ? (
                    <a
                      href={href}
                      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className="block break-words font-semibold text-ink hover:text-secondary"
                    >
                      {value}
                    </a>
                  ) : (
                    <span className="block break-words font-semibold text-ink">{value}</span>
                  )}
                </span>
              </li>
            ))}
          </ul>

          <div id="enquiry-form" className="relative scroll-mt-28 rounded-[1.75rem] border border-line bg-white p-6 shadow-[0_20px_60px_-30px_rgba(4,0,76,0.35)] sm:p-8">
            <h3 className="font-display text-xl font-semibold text-ink">Send an enquiry</h3>
            <p className="mb-6 mt-1 text-sm text-muted">Fields marked * are required.</p>
            <EnquiryForm />
          </div>
        </div>
      </div>
    </section>
  );
}
