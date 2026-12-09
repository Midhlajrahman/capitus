import Link from "next/link";
import { courses } from "@/lib/content";
import { fullAddress, site, whatsappHref } from "@/lib/site";
import { ClockIcon, MailIcon, PhoneIcon, PinIcon, WhatsAppIcon } from "./icons";
import { Logo } from "./Logo";

async function copyrightYear() {
  "use cache";
  return new Date().getFullYear();
}

const linkCls = "text-slate-300 transition hover:text-secondary-light";

export async function Footer() {
  const year = await copyrightYear();
  return (
    <footer className="mx-auto w-full p-3 sm:p-4">
      <div className="relative overflow-hidden rounded-[2rem] bg-brand-dark text-slate-300">
        <div aria-hidden className="bg-grid-light absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_60%)]" />
        <div className="relative grid gap-10 px-5 py-14 sm:px-10 lg:px-12 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1.2fr_1.5fr]">
          <div>
            <Logo variant="light" className="h-9 w-auto" />
            <p className="mt-5 max-w-xs text-sm leading-relaxed">
              {site.name} offers coaching for CA, ACCA, CMA USA, CMA India and short-term accounting courses in Calicut,
              Kerala.
            </p>
            <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-1 text-xs font-medium text-white">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" /> {site.certification}
            </p>
            {site.social.length > 0 && (
              <ul className="mt-5 flex flex-wrap gap-2" aria-label="Social media">
                {site.social.map((s) => (
                  <li key={s.url}>
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex rounded-full border border-white/15 px-3 py-1.5 text-xs font-medium text-white hover:border-accent hover:text-secondary-light"
                    >
                      {s.name}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <nav aria-labelledby="footer-company">
            <h2 id="footer-company" className="text-sm font-semibold text-white">
              Company
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link href="/about" className={linkCls}>About Us</Link></li>
              <li><Link href="/blog" className={linkCls}>Insights</Link></li>
              <li><Link href="/contact" className={linkCls}>Contact</Link></li>
              <li><Link href="/#faq" className={linkCls}>FAQ</Link></li>
            </ul>
          </nav>

          <nav aria-labelledby="footer-courses">
            <h2 id="footer-courses" className="text-sm font-semibold text-white">
              Courses
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {courses.map((c) => (
                <li key={c.slug}>
                  <Link href={`/courses/${c.slug}`} className={linkCls}>
                    {c.shortTitle === "Short-term" ? "Short-term Accounting" : `${c.shortTitle} Coaching`}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* NAP — must match Google Business Profile exactly */}
          <div>
            <h2 className="text-sm font-semibold text-white">Contact Us</h2>
            <address className="mt-4 space-y-3 text-sm not-italic">
              <p className="flex gap-3">
                <MailIcon className="mt-0.5 h-4 w-4 shrink-0 text-secondary-light" />
                <a href={`mailto:${site.email}`} className={linkCls}>{site.email}</a>
              </p>
              <p className="flex gap-3">
                <PhoneIcon className="mt-0.5 h-4 w-4 shrink-0 text-secondary-light" />
                <a href={`tel:${site.phone.tel}`} className={linkCls}>{site.phone.display}</a>
              </p>
              <p className="flex gap-3">
                <WhatsAppIcon className="mt-0.5 h-4 w-4 shrink-0 text-secondary-light" />
                <a href={whatsappHref()} target="_blank" rel="noopener noreferrer" className={linkCls}>Chat on WhatsApp</a>
              </p>
              <p className="flex gap-3">
                <PinIcon className="mt-0.5 h-4 w-4 shrink-0 text-secondary-light" />
                <span>
                  <span className="block font-semibold text-white">{site.name}</span>
                  {fullAddress()}
                </span>
              </p>
              <p className="flex gap-3">
                <ClockIcon className="mt-0.5 h-4 w-4 shrink-0 text-secondary-light" />
                <span>{site.openingHours}</span>
              </p>
            </address>
          </div>
        </div>

        <div className="relative border-t border-white/10">
          <div className="flex flex-col gap-3 px-5 py-5 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:px-10 lg:px-12">
            <p>© {year} {site.name}. All rights reserved.</p>
            <p className="flex gap-4">
              <Link href="/terms" className="hover:text-white">Terms &amp; Conditions</Link>
              <Link href="/privacy-policy" className="hover:text-white">Privacy Policy</Link>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
