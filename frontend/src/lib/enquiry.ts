"use server";
/**
 * Course enquiry form → Django `POST /api/v1/enquiries/`.
 * Runs on the server, so the backend address and the shared secret never reach the browser. The visitor's
 * IP is passed on (with the secret) so the backend can rate-limit each visitor, not the whole website.
 * Personal details are never logged.
 */
import { headers } from "next/headers";

export type EnquiryField = "name" | "phone" | "email" | "message";
export type EnquiryState = {
  status: "idle" | "success" | "error";
  message?: string;
  errors?: Partial<Record<EnquiryField, string>>;
  values?: Partial<Record<EnquiryField, string>>;
};

const API_BASE_URL = (process.env.API_BASE_URL ?? "").replace(/\/$/, "");
const SECRET = process.env.REVALIDATE_SECRET ?? "";

const field = (data: FormData, name: string, max: number) => String(data.get(name) ?? "").trim().slice(0, max);

export async function sendEnquiry(courseSlug: string, _prev: EnquiryState, data: FormData): Promise<EnquiryState> {
  const values = {
    name: field(data, "name", 80),
    phone: field(data, "phone", 20),
    email: field(data, "email", 254),
    message: field(data, "message", 1000),
  };

  // same rules as the backend, checked here first for a quick answer
  const errors: EnquiryState["errors"] = {};
  if (values.name.length < 2) errors.name = "Please enter your name.";
  const digits = values.phone.replace(/\D/g, "");
  if (!/^\+?[\d\s()-]{7,20}$/.test(values.phone) || digits.length < 7 || digits.length > 15)
    errors.phone = "Please enter a valid phone number.";
  if (values.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) errors.email = "Please enter a valid email.";
  if (Object.keys(errors).length) return { status: "error", errors, values };

  if (!API_BASE_URL) return { status: "error", message: "Sorry, the form is unavailable right now.", values };

  const h = await headers();
  const clientIp = (h.get("x-forwarded-for")?.split(",")[0] ?? h.get("x-real-ip") ?? "").trim();

  try {
    const res = await fetch(`${API_BASE_URL}/api/v1/enquiries/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        ...(SECRET && clientIp ? { "X-Frontend-Secret": SECRET, "X-Client-IP": clientIp } : {}),
      },
      body: JSON.stringify({
        ...values,
        course: courseSlug || null,
        website: field(data, "website", 200), // spam trap
      }),
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });
    if (res.status === 201) return { status: "success" };
    if (res.status === 429)
      return { status: "error", message: "Too many enquiries from your connection. Please call or WhatsApp us.", values };
    if (res.status === 400) {
      const body = (await res.json().catch(() => ({}))) as Record<string, string[]>;
      const fieldErrors: EnquiryState["errors"] = {};
      for (const k of ["name", "phone", "email", "message"] as const) if (body[k]?.[0]) fieldErrors[k] = body[k][0];
      if (Object.keys(fieldErrors).length) return { status: "error", errors: fieldErrors, values };
    }
    console.warn(`[enquiry] backend answered HTTP ${res.status}`);
  } catch (err) {
    console.warn(`[enquiry] backend unreachable: ${err instanceof Error ? err.name : "error"}`);
  }
  return { status: "error", message: "Sorry, something went wrong. Please try again or call us.", values };
}
