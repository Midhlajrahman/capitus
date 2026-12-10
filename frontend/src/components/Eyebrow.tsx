/**
 * Small label above a section heading: a short rule, then the label in normal case.
 * Deliberately quiet (no pill, no dot) so the heading below it leads.
 */
export function Eyebrow({ children, tone = "light" }: { children: React.ReactNode; tone?: "light" | "dark" }) {
  const dark = tone === "dark";
  return (
    <p
      className={`inline-flex w-fit items-center gap-3 text-sm font-semibold ${dark ? "text-accent" : "text-secondary"}`}
    >
      <span aria-hidden className={`eyebrow-line h-px w-8 ${dark ? "bg-accent/70" : "bg-secondary/60"}`} />
      {children}
    </p>
  );
}
