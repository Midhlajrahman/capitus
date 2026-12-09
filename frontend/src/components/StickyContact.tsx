import { site, whatsappHref } from "@/lib/site";
import { PhoneIcon, WhatsAppIcon } from "./icons";

/**
 * Floating contact buttons (bottom-right). Server component, CSS only.
 * WhatsApp: a pulsing green button that slides out a "Chat with us" label on hover / keyboard focus.
 * Call: shown on phones only (desktop visitors have the number in the header).
 * Both pop in once the page loader has gone (.anim-gate).
 */
export function StickyContact() {
  return (
    <div className="anim-gate fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3 print:hidden sm:bottom-6 sm:right-6">
      <a
        href={`tel:${site.phone.tel}`}
        aria-label={`Call ${site.name}`}
        className="grid h-12 w-12 animate-pop place-items-center rounded-full bg-brand text-white shadow-[0_10px_25px_-8px_rgba(4,0,76,0.6)] ring-4 ring-white transition hover:bg-secondary sm:hidden"
      >
        <PhoneIcon className="h-5 w-5" />
      </a>

      <a
        href={whatsappHref()}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with us on WhatsApp (opens in a new tab)"
        className="group relative flex h-14 animate-pop items-center rounded-full bg-whatsapp text-white shadow-[0_12px_30px_-8px_rgba(37,211,102,0.65)] ring-4 ring-white transition-shadow duration-300 [animation-delay:150ms] hover:shadow-[0_16px_36px_-8px_rgba(37,211,102,0.8)]"
      >
        {/* label slides out to the left */}
        <span
          aria-hidden
          className="max-w-0 overflow-hidden whitespace-nowrap text-sm font-semibold opacity-0 transition-all duration-300 ease-out group-hover:max-w-40 group-hover:pl-5 group-hover:opacity-100 group-focus-visible:max-w-40 group-focus-visible:pl-5 group-focus-visible:opacity-100"
        >
          Chat with us
        </span>
        <span className="relative grid h-14 w-14 shrink-0 place-items-center">
          {/* soft pulse behind the icon */}
          <span aria-hidden className="absolute inset-1 -z-10 animate-ping-soft rounded-full bg-whatsapp/50" />
          <WhatsAppIcon className="h-7 w-7 transition-transform duration-300 group-hover:rotate-[-8deg] group-hover:scale-110" />
        </span>
      </a>
    </div>
  );
}
