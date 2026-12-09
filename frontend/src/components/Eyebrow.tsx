/** Small section label shown above every section heading (consistent rhythm across the site). */
export function Eyebrow({ children, tone = "light" }: { children: React.ReactNode; tone?: "light" | "dark" }) {
  return (
    <p
      className={`inline-flex w-fit items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] ${
        tone === "dark" ? "bg-white/10 text-secondary-light ring-1 ring-white/15" : "bg-brand-soft text-secondary"
      }`}
    >
      <span aria-hidden className={`h-1.5 w-1.5 rounded-full ${tone === "dark" ? "bg-secondary-light" : "bg-secondary"}`} />
      {children}
    </p>
  );
}
