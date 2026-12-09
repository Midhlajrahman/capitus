import Link from "next/link";
import { getCourses } from "@/lib/cms";
import { fullAddress, site, whatsappHref } from "@/lib/site";
import { ArrowRightIcon, ClockIcon, MailIcon, PhoneIcon, PinIcon, WhatsAppIcon } from "./icons";
import { Logo } from "./Logo";

async function copyrightYear() {
  "use cache";
  return new Date().getFullYear();
}

/** Values still in [BRACKETS] are unfilled placeholders (see site.ts) and must never be shown. */
const isSet = (v: string) => !v.startsWith("[");

const explore = [
  { label: "About Us", href: "/about" },
  { label: "Insights", href: "/blog" },
  { label: "Contact Us", href: "/contact" },
  { label: "Campus life", href: "/#gallery" },
  { label: "FAQ", href: "/#faq" },
];

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="group inline-flex items-center text-slate-300 transition hover:text-white">
      <span aria-hidden className="h-px w-0 bg-accent transition-all duration-300 group-hover:mr-2 group-hover:w-3" />
      {children}
    </Link>
  );
}

function ContactItem({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-3.5">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/[0.07] text-accent ring-1 ring-white/10">
        {icon}
      </span>
      <div className="min-w-0 text-sm leading-relaxed">
        <p className="text-xs font-medium uppercase tracking-[0.12em] text-slate-400">{label}</p>
        <div className="mt-0.5 text-slate-200">{children}</div>
      </div>
    </div>
  );
}

/** Site footer — also the page's contact section (#contact): CTA band, link columns, NAP, wordmark, legal bar. */
export async function Footer() {
  const year = await copyrightYear();
  const { professional, shortTerm } = await getCourses();
  return (
    <footer id="contact" className="mx-auto w-full scroll-mt-24 p-3 sm:p-4">
      <div className="relative isolate overflow-hidden rounded-[2rem] bg-brand-dark text-slate-300">
        <div aria-hidden className="bg-grid-light absolute inset-0 -z-10 opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent_55%)]" />
        <div aria-hidden className="absolute -right-32 -top-32 -z-10 h-96 w-96 rounded-full bg-secondary/25 blur-3xl" />

        {/* CTA band */}
        <div className="grid gap-8 border-b border-white/10 px-6 py-8 sm:px-10 sm:py-10 lg:grid-cols-[1.3fr_1fr] lg:items-end lg:px-14">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-accent ring-1 ring-white/15">
              <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-accent" />
              Get in touch
            </p>
            <h2 className="mt-4 max-w-2xl font-display text-2xl font-semibold leading-tight tracking-tight text-white sm:text-3xl lg:text-4xl">
              Start your journey towards a <span className="text-accent">global accounting career</span>
            </h2>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:justify-end">
            <a
              href={`tel:${site.phone.tel}`}
              className="group inline-flex items-center justify-between gap-4 rounded-full bg-accent py-1.5 pl-6 pr-1.5 font-semibold text-brand-dark transition hover:bg-accent-dark"
            >
              <span className="flex items-center gap-2">
                <PhoneIcon className="h-4 w-4" /> {site.phone.display}
              </span>
              <span className="grid h-10 w-10 place-items-center rounded-full bg-brand-dark text-white transition group-hover:translate-x-0.5">
                <ArrowRightIcon className="h-4 w-4" />
              </span>
            </a>
            <a
              href={whatsappHref()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-white/10 px-6 py-3.5 font-semibold text-white ring-1 ring-white/20 transition hover:bg-white hover:text-ink"
            >
              <WhatsAppIcon className="h-4 w-4" /> WhatsApp us
            </a>
          </div>
        </div>

        {/* columns */}
        <div className="grid gap-8 px-6 py-9 sm:grid-cols-2 sm:px-10 lg:grid-cols-[1.35fr_0.8fr_1fr_1.5fr] lg:gap-12 lg:px-14">
          <div>
            <Logo variant="light" className="h-9 w-auto" />
            <p className="mt-5 max-w-xs text-sm leading-relaxed">
              {site.name} offers coaching for CA, ACCA, CMA USA, CMA India and short-term accounting courses in Calicut,
              Kerala.
            </p>
            <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-white/[0.07] px-3.5 py-1.5 text-xs font-medium text-white ring-1 ring-white/15">
              <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-accent" /> {site.certification}
            </p>
            {site.social.length > 0 && (
              <ul className="mt-5 flex flex-wrap gap-2" aria-label="Social media">
                {site.social.map((s) => (
                  <li key={s.url}>
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex rounded-full bg-white/[0.07] px-3.5 py-1.5 text-xs font-medium text-white ring-1 ring-white/15 transition hover:bg-accent hover:text-brand-dark"
                    >
                      {s.name}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <nav aria-labelledby="footer-explore">
            <h2 id="footer-explore" className="text-sm font-semibold text-white">
              Explore
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {explore.map((l) => (
                <li key={l.label}>
                  <FooterLink href={l.href}>{l.label}</FooterLink>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-labelledby="footer-courses">
            <h2 id="footer-courses" className="text-sm font-semibold text-white">
              Courses
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {professional.map((c) => (
                <li key={c.slug}>
                  <FooterLink href={`/courses/${c.slug}`}>
                    {c.shortTitle !== c.title ? `${c.shortTitle} Coaching` : c.title}
                  </FooterLink>
                </li>
              ))}
              {shortTerm.length > 0 && (
                <li>
                  <FooterLink href="/courses/short-term">Short-term Accounting</FooterLink>
                </li>
              )}
            </ul>
          </nav>

          {/* NAP — must match Google Business Profile exactly */}
          <div>
            <h2 className="text-sm font-semibold text-white">Visit or contact us</h2>
            <address className="mt-4 space-y-3 not-italic">
              <ContactItem icon={<PinIcon className="h-4 w-4" />} label="Address">
                <span className="block font-semibold text-white">{site.name}</span>
                {fullAddress()}
                {isSet(site.mapUrl) && (
                  <a
                    href={site.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex items-center gap-1 font-semibold text-accent hover:underline"
                  >
                    Get directions <ArrowRightIcon className="h-3.5 w-3.5" />
                  </a>
                )}
              </ContactItem>
              <ContactItem icon={<PhoneIcon className="h-4 w-4" />} label="Phone">
                <a href={`tel:${site.phone.tel}`} className="font-semibold text-white hover:text-accent">
                  {site.phone.display}
                </a>
              </ContactItem>
              <ContactItem icon={<MailIcon className="h-4 w-4" />} label="Email">
                <a href={`mailto:${site.email}`} className="hover:text-accent">
                  {site.email}
                </a>
              </ContactItem>
              {isSet(site.openingHours) && (
                <ContactItem icon={<ClockIcon className="h-4 w-4" />} label="Hours">
                  {site.openingHours}
                </ContactItem>
              )}
            </address>
          </div>
        </div>

        {/* wordmark */}
        <p
          aria-hidden
          className="pointer-events-none -mb-[0.12em] -mt-4 select-none text-center font-display bg-linear-to-b from-white/15 to-white/0 bg-clip-text text-[18vw] font-bold leading-[0.8] tracking-tighter text-transparent lg:text-[10rem]"
        >
          capitus
        </p>

        {/* legal bar */}
        <div className="relative border-t border-white/10 bg-brand-dark/80 backdrop-blur">
          <div className="flex flex-col gap-4 px-6 py-4 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:px-10 lg:px-14">
            <p>
              © {year} {site.name}. All rights reserved.
            </p>
            <div className="flex items-center gap-5">
              <Link href="/terms" className="hover:text-white">
                Terms &amp; Conditions
              </Link>
              <Link href="/privacy-policy" className="hover:text-white">
                Privacy Policy
              </Link>
              <a
                href="#main-content"
                className="group inline-flex items-center gap-2 rounded-full bg-white/[0.07] py-1 pl-3 pr-1 font-medium text-white ring-1 ring-white/15 transition hover:bg-white hover:text-ink"
              >
                Back to top
                <span className="grid h-6 w-6 place-items-center rounded-full bg-accent text-brand-dark">
                  <ArrowRightIcon className="h-3 w-3 -rotate-90" />
                </span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
