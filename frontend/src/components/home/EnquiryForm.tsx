"use client";

import { useId, useState, type FormEvent } from "react";
import { courses } from "@/lib/content";

/**
 * Phase 1: UI only — nothing is sent anywhere. Phase 3 wires this to a
 * Server Action / Route Handler that validates (zod) and calls Django server-side.
 */
export function EnquiryForm() {
  const [status, setStatus] = useState<"idle" | "preview">("idle");
  const id = useId();

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!e.currentTarget.checkValidity()) {
      e.currentTarget.reportValidity();
      return;
    }
    setStatus("preview");
  }

  const field =
    "mt-1.5 block w-full rounded-md border border-slate-400 bg-white px-3.5 py-2.5 text-ink placeholder:text-slate-500 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30";
  const label = "block text-sm font-semibold text-ink";

  return (
    <form onSubmit={onSubmit} noValidate={false} className="space-y-5" aria-describedby={`${id}-note`}>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-name`} className={label}>
            Full name <span aria-hidden className="text-red-700">*</span>
          </label>
          <input id={`${id}-name`} name="name" type="text" required minLength={2} maxLength={100} autoComplete="name" className={field} />
        </div>
        <div>
          <label htmlFor={`${id}-phone`} className={label}>
            Phone / WhatsApp <span aria-hidden className="text-red-700">*</span>
          </label>
          <input
            id={`${id}-phone`}
            name="phone"
            type="tel"
            required
            inputMode="tel"
            pattern="^\+?[0-9 \-]{10,16}$"
            maxLength={16}
            autoComplete="tel"
            placeholder="e.g. 98765 43210"
            className={field}
          />
        </div>
        <div>
          <label htmlFor={`${id}-email`} className={label}>
            Email <span className="font-normal text-muted">(optional)</span>
          </label>
          <input id={`${id}-email`} name="email" type="email" maxLength={254} autoComplete="email" className={field} />
        </div>
        <div>
          <label htmlFor={`${id}-course`} className={label}>
            Course of interest <span aria-hidden className="text-red-700">*</span>
          </label>
          <select id={`${id}-course`} name="course" required defaultValue="" className={field}>
            <option value="" disabled>
              Select a course
            </option>
            {courses.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.title}
              </option>
            ))}
            <option value="not-sure">Not sure yet — need guidance</option>
          </select>
        </div>
      </div>

      <div>
        <label htmlFor={`${id}-message`} className={label}>
          Message <span className="font-normal text-muted">(optional)</span>
        </label>
        <textarea id={`${id}-message`} name="message" rows={4} maxLength={1000} className={field} />
      </div>

      {/* Honeypot: hidden from people and assistive tech; bots tend to fill it. */}
      <div aria-hidden className="absolute left-[-10000px] h-px w-px overflow-hidden">
        <label htmlFor={`${id}-website`}>Leave this field empty</label>
        <input id={`${id}-website`} name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="flex items-start gap-3">
        <input id={`${id}-consent`} name="consent" type="checkbox" required className="mt-1 h-4 w-4 rounded border-slate-400 accent-brand" />
        <label htmlFor={`${id}-consent`} className="text-sm text-muted">
          I agree to be contacted by Capitus Global Business School about my enquiry. We only use your details to
          respond to you.
        </label>
      </div>

      <button
        type="submit"
        className="w-full rounded-md bg-brand px-6 py-3 font-semibold text-white hover:bg-brand-dark sm:w-auto"
      >
        Send enquiry
      </button>

      <p id={`${id}-note`} role="status" aria-live="polite" className="text-sm text-muted">
        {status === "preview"
          ? "Thanks! Online enquiries are being set up — for now please call or WhatsApp us using the details alongside."
          : ""}
      </p>
    </form>
  );
}
