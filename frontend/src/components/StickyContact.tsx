import { site, whatsappHref } from "@/lib/site";
import { getContact } from "@/lib/cms";
import { PhoneIcon, WhatsAppIcon } from "./icons";

/**
 * Floating contact buttons (bottom-right), icon only. Server component, CSS only.
 *
 * WhatsApp: one clean green button, round on computers and tablets, soft-cornered square on phones (solid green gradient, white icon,
 *   soft green shadow). No white edge, no highlight, no outer ring.
 * Call: a solid navy button, same size as WhatsApp on phones, phones only (desktop visitors have the
 *   number in the header). Delete that <a> if you don't want it.
 * Both pop in once the page loader has gone (.anim-gate).
 */
export async function StickyContact() {
  const contact = await getContact();
  return (
    <div className="anim-gate fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-[max(1.25rem,env(safe-area-inset-right))] z-50 flex flex-col items-end gap-3 print:hidden sm:bottom-6 sm:right-6">
      {/* Call: phones only */}
      <a
        href={`tel:${contact.phone.tel}`}
        aria-label={`Call ${site.name}`}
        className="grid h-12 w-12 animate-pop place-items-center rounded-card bg-brand text-white shadow-[0_10px_24px_-8px_rgba(4,0,76,0.6)] transition duration-200 hover:scale-105 hover:bg-secondary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand motion-reduce:transition-none sm:hidden"
      >
        <PhoneIcon className="h-6 w-6" />
      </a>

      {/* WhatsApp */}
      <div className="relative h-12 w-12 animate-pop sm:h-16 sm:w-16 [animation-delay:150ms]">
        <a
          href={whatsappHref(contact)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with us on WhatsApp (opens in a new tab)"
          className="group relative grid h-full w-full place-items-center rounded-card bg-gradient-to-br sm:rounded-full from-[#25D366] to-[#128C7E] text-white shadow-[0_12px_28px_-8px_rgba(18,140,126,0.7)] transition duration-300 hover:-translate-y-0.5 hover:scale-105 hover:shadow-[0_16px_34px_-8px_rgba(18,140,126,0.85)] active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand motion-reduce:transition-none"
        >
          <WhatsAppIcon className="h-6 w-6 sm:h-8 sm:w-8 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110 motion-reduce:transition-none" />
        </a>
      </div>
    </div>
  );
}