/**
 * Small label above a section heading, in the hero's "/ Step 1 /" style: the label between two slashes.
 * Deliberately quiet so the big heading below it leads.
 */
export function Eyebrow({ children, tone = "light" }: { children: React.ReactNode; tone?: "light" | "dark" }) {
  const dark = tone === "dark";
  return (
    <p data-reveal="wipe" className={`inline-flex w-fit items-center gap-2 font-display text-sm font-semibold ${dark ? "text-accent" : "text-secondary"}`}>
      <span aria-hidden className="opacity-60">/</span>
      {children}
      <span aria-hidden className="opacity-60">/</span>
    </p>
  );
}
