"use client";

import { createContext, useContext } from "react";
import { defaultContact, type Contact } from "@/lib/site";

const ContactContext = createContext<Contact>(defaultContact);

/** Gives client components the contact details from the admin (set once, in the root layout). */
export function ContactProvider({ value, children }: { value: Contact; children: React.ReactNode }) {
  return <ContactContext value={value}>{children}</ContactContext>;
}

/** Contact details in a client component. Server components use `await getContact()` instead. */
export const useContact = () => useContext(ContactContext);
