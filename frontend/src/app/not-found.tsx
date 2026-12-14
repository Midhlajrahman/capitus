import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <>
    <div className="mx-auto w-full p-3 sm:p-4">
      <div className="rounded-card bg-linear-to-br from-secondary via-brand to-brand-dark pb-6">
        <div aria-hidden className="h-[4.75rem] sm:h-20" />
      </div>
    </div>
    <section id="main-content" className="mx-auto flex max-w-2xl flex-col items-center px-4 py-20 text-center">
      <p className="text-sm font-semibold uppercase tracking-wider text-accent-ink">404</p>
      <h1 className="mt-2 font-display text-4xl font-bold text-brand">Page not found</h1>
      <p className="mt-4 text-lg text-muted">
        The page you are looking for may have moved or is coming soon. Explore our courses or get in touch.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="rounded-inner bg-brand px-6 py-3 font-semibold text-white hover:bg-brand-dark">
          Go to home page
        </Link>
        <Link href="/contact" className="rounded-inner border border-brand px-6 py-3 font-semibold text-brand hover:bg-brand-soft">
          Enquire now
        </Link>
      </div>
    </section>
    </>
  );
}
