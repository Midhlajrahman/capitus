/**
 * Shared pieces of the hero's design language (see HeroEditorial.tsx), reused by every section:
 * cut-corner backgrounds, glowing guide-line nodes, and the dark navy panel backdrop.
 */

/** Cut-corner background behind a button or tile. Sits behind the content so focus outlines aren't clipped. */
export function Chamfer({ className, size = 12 }: { className: string; size?: number }) {
  return (
    <span
      aria-hidden
      className={`absolute inset-0 -z-10 transition-colors ${className}`}
      style={{
        clipPath: `polygon(0 0, calc(100% - ${size}px) 0, 100% ${size}px, 100% 100%, ${size}px 100%, 0 calc(100% - ${size}px))`,
      }}
    />
  );
}

/** Small glowing dot with a ring, placed where thin guide lines meet. */
export function Node({ className = "" }: { className?: string }) {
  return (
    <span aria-hidden className={`absolute grid h-6 w-6 place-items-center rounded-full bg-brand-dark ring-1 ring-white/25 ${className}`}>
      <span className="h-2 w-2 rounded-full bg-accent shadow-[0_0_12px_2px_rgba(233,255,122,0.6)]" />
    </span>
  );
}

/** Backdrop for dark navy panels: blue glow + soft light arcs, as in the hero. Put inside a `relative isolate overflow-hidden` panel. */
export function DarkGlow() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
      <div className="absolute left-1/2 top-1/3 h-[30rem] w-[30rem] -translate-x-1/2 rounded-full bg-secondary/35 blur-[110px]" />
      <div className="absolute -right-40 -top-56 h-[38rem] w-[70rem] rotate-[-8deg] rounded-[50%] border-t-[3px] border-secondary-light/35 blur-[3px]" />
      <div className="absolute -bottom-72 -left-40 h-[36rem] w-[60rem] rotate-[10deg] rounded-[50%] border-t-2 border-secondary/40 blur-[2px]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(74,29,255,0.22),transparent_55%)]" />
    </div>
  );
}
