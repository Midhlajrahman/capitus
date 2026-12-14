import Image from "next/image";
import { getTeam, type TeamMember } from "@/lib/cms";
import { PHOTO_QUALITY } from "@/lib/images";
import { Eyebrow } from "../Eyebrow";
import { LinkedInIcon } from "../icons";
import { ScrollRow } from "../ScrollRow";

const wrap = "mx-auto w-full px-4 sm:px-14 lg:px-16";

/** Up to two initials, for members without a photo ("Arjun Menon" → "AM"). */
const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");

function Member({ m }: { m: TeamMember }) {
  return (
    <li className="group relative aspect-[4/5] w-[78%] shrink-0 snap-start overflow-hidden rounded-card bg-brand-dark sm:w-[calc((100%-1rem)/2)] md:w-[calc((100%-2rem)/3)] xl:w-[calc((100%-3rem)/4)]">
      {m.photo ? (
        <Image
          quality={PHOTO_QUALITY}
          src={m.photo.src}
          alt={`${m.name}, ${m.role}`}
          fill
          sizes="(min-width: 1280px) 24vw, (min-width: 768px) 32vw, (min-width: 640px) 48vw, 78vw"
          className="object-cover object-top transition duration-700 group-hover:scale-105"
        />
      ) : (
        // no photo yet: initials on the brand gradient, above the text
        <div role="img" aria-label={m.name} className="absolute inset-0 bg-linear-to-br from-secondary via-brand to-brand-dark">
          <span className="bg-grid-light absolute inset-0 opacity-60" aria-hidden />
          <span
            aria-hidden
            className="absolute inset-x-0 top-[32%] -translate-y-1/2 text-center font-display text-6xl font-semibold tracking-tight text-white/90"
          >
            {initials(m.name)}
          </span>
        </div>
      )}

      {/* dark fade so the white text reads on any photo */}
      <span aria-hidden className="absolute inset-0 bg-linear-to-t from-black/80 via-black/25 via-25% to-transparent to-50%" />

      {m.linkedin && (
        <a
          href={m.linkedin}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${m.name} on LinkedIn (opens in a new tab)`}
          className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white/90 text-brand shadow-sm backdrop-blur transition hover:bg-accent"
        >
          <LinkedInIcon className="h-4 w-4" />
        </a>
      )}

      <div className="absolute inset-x-0 bottom-0 p-5 text-white">
        <div className="flex items-end justify-between gap-3">
          {m.qualifications.length > 0 ? (
            <ul aria-label="Qualifications" className="flex min-w-0 flex-wrap gap-x-2 gap-y-1 text-[11px] font-bold uppercase tracking-wider text-accent">
              {m.qualifications.map((q) => (
                <li key={q} className="whitespace-nowrap">
                  {q}
                </li>
              ))}
            </ul>
          ) : (
            <span />
          )}
          <div className="max-w-[60%] shrink-0 text-right">
            <h3 className="font-display text-sm font-bold leading-tight">{m.name}</h3>
            <p className="mt-1 text-xs leading-snug text-white/75">{m.role}</p>
          </div>
        </div>
      </div>
    </li>
  );
}

/**
 * "Our team" on the About page: a sideways row of photo cards (portrait or initials, qualifications,
 * name and role over a dark fade, LinkedIn). Members come from Django admin (Team), in display order; hidden while none are active.
 */
export async function Team() {
  const team = await getTeam();
  if (team.length === 0) return null;
  return (
    <section aria-labelledby="team-title" className={`${wrap} py-8 sm:py-10 lg:py-12`}>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <Eyebrow>Our team</Eyebrow>
          <h2 id="team-title" className="mt-4 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            The people behind <span className="text-secondary">your success</span>
          </h2>
        </div>
        <p className="max-w-md leading-relaxed text-muted">
          Qualified faculty and counsellors who guide every student from the first class to the final exam.
        </p>
      </div>

      <ScrollRow label="team members">
        {team.map((m) => (
          <Member key={m.id} m={m} />
        ))}
      </ScrollRow>
    </section>
  );
}
