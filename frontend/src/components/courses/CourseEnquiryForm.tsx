"use client";

import { useActionState, useId } from "react";
import { CheckIcon } from "@/components/icons";
import {
  sendEnquiry,
  type EnquiryField,
  type EnquiryState,
} from "@/lib/enquiry";

const initial: EnquiryState = { status: "idle" };

const inputClass =
  "mt-1.5 block w-full rounded-lg border border-line bg-white px-3 py-2.5 text-[0.95rem] text-ink placeholder:text-muted/50 transition focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/10 aria-[invalid=true]:border-red-500";
const labelClass = "block text-sm font-medium text-ink";

/** Marks a required field: a red star, read out as "required". */
function Required() {
  return (
    <>
      <span aria-hidden className="text-red-500">
        *
      </span>
      <span className="sr-only">(required)</span>
    </>
  );
}

/** Course enquiry: name and phone (required), email and message (compact so it fits beside the content). */
export function CourseEnquiryForm({
  courseSlug,
  courseName,
}: {
  courseSlug: string;
  courseName: string;
}) {
  const [state, action, pending] = useActionState(
    sendEnquiry.bind(null, courseSlug),
    initial,
  );
  const uid = useId();
  const id = (f: string) => `${uid}-${f}`;

  if (state.status === "success") {
    return (
      <div
        role="status"
        className="rounded-lg border border-line bg-surface px-4 py-5"
      >
        <p className="flex items-center gap-2 font-semibold text-ink">
          <CheckIcon className="h-5 w-5 text-secondary" /> Thank you, we have
          your enquiry
        </p>
        <p className="mt-1.5 text-sm leading-relaxed text-muted">
          A counsellor will call you about {courseName} soon.
        </p>
      </div>
    );
  }

  const err = (f: EnquiryField) => state.errors?.[f];
  const errProps = (f: EnquiryField) =>
    err(f)
      ? { "aria-invalid": true as const, "aria-describedby": id(`${f}-error`) }
      : {};
  const errorText = (f: EnquiryField) =>
    err(f) ? (
      <p id={id(`${f}-error`)} className="mt-1.5 text-sm text-red-600">
        {err(f)}
      </p>
    ) : null;

  return (
    <form action={action} noValidate className="relative space-y-4">
      <div>
        <label htmlFor={id("name")} className={labelClass}>
          Full name <Required />
        </label>
        <input
          id={id("name")}
          name="name"
          required
          minLength={2}
          maxLength={80}
          autoComplete="name"
          defaultValue={state.values?.name}
          className={inputClass}
          {...errProps("name")}
        />
        {errorText("name")}
      </div>
      {/* phone + email share a row (stacked on phones) to keep the form short */}
      <div className="grid gap-4 sm:grid-cols-2 sm:gap-3">
        <div>
          <label htmlFor={id("phone")} className={labelClass}>
            Phone <Required />
          </label>
          <input
            id={id("phone")}
            name="phone"
            type="tel"
            required
            maxLength={20}
            autoComplete="tel"
            inputMode="tel"
            placeholder="+91 98765 43210"
            defaultValue={state.values?.phone}
            className={inputClass}
            {...errProps("phone")}
          />
          {errorText("phone")}
        </div>
        <div>
          <label htmlFor={id("email")} className={labelClass}>
            Email
          </label>
          <input
            id={id("email")}
            name="email"
            type="email"
            maxLength={254}
            autoComplete="email"
            defaultValue={state.values?.email}
            className={inputClass}
            {...errProps("email")}
          />
          {errorText("email")}
        </div>
      </div>
      <div>
        <label htmlFor={id("message")} className={labelClass}>
          Message
        </label>
        <textarea
          id={id("message")}
          name="message"
          rows={3}
          maxLength={1000}
          placeholder="e.g. batch timings or fees"
          defaultValue={state.values?.message}
          className={`${inputClass} resize-none`}
          {...errProps("message")}
        />
        {errorText("message")}
      </div>

      {/* spam trap: hidden from people, bots fill it in */}
      <div
        aria-hidden
        className="absolute -left-[9999px] h-px w-px overflow-hidden"
      >
        <label htmlFor={id("website")}>Leave this empty</label>
        <input
          id={id("website")}
          name="website"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      {state.message && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700"
        >
          {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg bg-brand px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-wait disabled:opacity-70"
      >
        {pending ? "Sending…" : "Request a call back"}
      </button>
      <p className="text-xs leading-relaxed text-muted">
        We only use your details to reply to this enquiry.
      </p>
    </form>
  );
}
