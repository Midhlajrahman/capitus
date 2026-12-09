import { photos } from "@/lib/content";
import { Eyebrow } from "../Eyebrow";
import { ImageSlot } from "../ImageSlot";

// 12-col mosaic: row 1 = 5/4/3, row 2 = 3/5/4
const spans = ["lg:col-span-5", "lg:col-span-4", "lg:col-span-3", "lg:col-span-3", "lg:col-span-5", "lg:col-span-4"];

export function Gallery() {
  return (
    <section id="gallery" aria-labelledby="gallery-title" className="pb-16 sm:pb-24">
      <div className="mx-auto w-full px-8 sm:px-14 lg:px-16">
        <div className="mx-auto max-w-xl text-center">
          <Eyebrow>Campus life</Eyebrow>
          <h2 id="gallery-title" className="mt-4 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Life at Capitus
          </h2>
          <p className="mt-3 text-muted">A glimpse of our classrooms, mentoring sessions and student life in Calicut.</p>
        </div>
        <ul className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-12">
          {photos.gallery.map((p, i) => (
            <li key={p.label} className={`group relative h-44 overflow-hidden rounded-2xl sm:h-56 lg:h-64 ${spans[i]}`}>
              <ImageSlot photo={p} sizes="(min-width: 1024px) 30rem, 50vw" className="transition duration-700 group-hover:scale-110" />
              {/* caption slides up on hover (always visible on touch screens) */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 flex items-end bg-linear-to-t from-brand-dark/80 via-brand-dark/10 to-transparent p-4 transition duration-500 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100"
              >
                <span className="translate-y-0 rounded-full bg-white/95 px-3.5 py-1.5 text-sm font-semibold text-ink transition duration-500 [@media(hover:hover)]:translate-y-3 [@media(hover:hover)]:group-hover:translate-y-0">
                  {p.label}
                </span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
