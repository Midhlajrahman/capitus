import { site, whatsappHref } from "@/lib/site";
import { PhoneIcon, WhatsAppIcon } from "./icons";

/** Floating WhatsApp + call buttons (bottom-right). Server component, no JS. */
export function StickyContact() {
  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-3 print:hidden">
      <a
        href={`tel:${site.phone.tel}`}
        aria-label={`Call ${site.name}`}
        className="grid h-14 w-14 place-items-center rounded-full bg-brand text-white shadow-lg ring-2 ring-white hover:bg-brand-dark sm:hidden"
      >
        <PhoneIcon className="h-6 w-6" />
      </a>
      <a
        href={whatsappHref()}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with us on WhatsApp (opens in a new tab)"
        className="grid h-14 w-14 place-items-center rounded-full bg-whatsapp text-white shadow-lg ring-2 ring-white hover:brightness-110"
      >
        <WhatsAppIcon className="h-7 w-7" />
      </a>
    </div>
  );
}
