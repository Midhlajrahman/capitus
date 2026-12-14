"use client";

import { useActionState, useEffect, useId } from "react";
import { trackEvent } from "@/components/Analytics";
import { ArrowRightIcon, CheckIcon, ChevronDownIcon } from "@/components/icons";
import {
  sendEnquiry,
  type EnquiryField,
  type EnquiryState,
} from "@/lib/enquiry";

const initial: EnquiryState = { status: "idle" };

const inputClass =
  "mt-1.5 block w-full rounded-lg border border-line bg-white px-3 py-2.5 text-[0.95rem] text-ink placeholder:text-muted/50 transition focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/10 aria-[invalid=true]:border-red-500";
const labelClass = "block text-sm font-medium text-ink";
/** Roomier fields for the full-width layout on the contact page. */
const wideInputClass =
  "mt-2 block w-full rounded-inner border border-line bg-surface/60 px-4 py-3 text-[0.95rem] text-ink placeholder:text-muted/50 transition hover:border-brand/30 focus:border-brand focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand/10 aria-[invalid=true]:border-red-500";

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

export type CourseOptionGroup = { label: string; options: { slug: string; title: string }[] };

/**
 * Enquiry form: name and phone (required), email and message. On a course page the course is fixed
 * (`courseSlug`); on the contact page `courses` adds an optional "Interested in" list instead.
 * `wide` lays the fields out in two columns with the button at the bottom right (contact page);
 * the default is the compact one-column form for the course page sidebar.
 */
export function EnquiryForm({
  courseSlug = "",
  courseName,
  courses,
  submitLabel = "Request a call back",
  wide = false,
}: {
  courseSlug?: string;
  courseName?: string;
  courses?: CourseOptionGroup[];
  submitLabel?: string;
  wide?: boolean;
}) {
  const field = wide ? wideInputClass : inputClass;
  const [state, action, pending] = useActionState(
    sendEnquiry.bind(null, courseSlug),
    initial,
  );
  useEffect(() => {
    if (state.status === "success") trackEvent("generate_lead");
  }, [state]);
  const hasCourses = !courseSlug && !!courses?.some((g) => g.options.length);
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
          {courseName
            ? `A counsellor will call you about ${courseName} soon.`
            : "A counsellor will call you back soon."}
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
    <form action={action} noValidate className={wide ? "relative grid gap-5 sm:grid-cols-2" : "relative space-y-4"}>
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
          className={field}
          {...errProps("name")}
        />
        {errorText("name")}
      </div>
      {/* compact: phone + email share a row; wide: the wrapper disappears so the fields join the form grid */}
      <div className={wide ? "contents" : "grid gap-4 sm:grid-cols-2 sm:gap-3"}>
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
            className={field}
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
            className={field}
            {...errProps("email")}
          />
          {errorText("email")}
        </div>
      </div>
      {hasCourses && (
        <div>
          <label htmlFor={id("course")} className={labelClass}>
            Interested in
          </label>
          <div className="relative">
            <select
              id={id("course")}
              name="course"
              defaultValue={state.course ?? ""}
              className={`${field} appearance-none pr-10`}
            >
              <option value="">Not sure yet / general question</option>
              {courses!.map((g) =>
                g.options.length ? (
                  <optgroup key={g.label} label={g.label}>
                    {g.options.map((o) => (
                      <option key={o.slug} value={o.slug}>
                        {o.title}
                      </option>
                    ))}
                  </optgroup>
                ) : null,
              )}
            </select>
            <ChevronDownIcon
              aria-hidden
              className={`pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-muted ${wide ? "right-4 mt-1" : "right-3 mt-[3px]"}`}
            />
          </div>
        </div>
      )}
      <div className={wide ? "sm:col-span-2" : undefined}>
        <label htmlFor={id("message")} className={labelClass}>
          Message
        </label>
        <textarea
          id={id("message")}
          name="message"
          rows={wide ? 4 : 3}
          maxLength={1000}
          placeholder="e.g. batch timings or fees"
          defaultValue={state.values?.message}
          className={`${field} resize-none`}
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
          className={`rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700 ${wide ? "sm:col-span-2" : ""}`}
        >
          {state.message}
        </p>
      )}

      {wide ? (
        // button at the right, privacy note at the left (stacked on phones)
        <div className="flex flex-col gap-4 border-t border-line pt-5 sm:col-span-2 sm:flex-row-reverse sm:items-center sm:justify-between">
          <button
            type="submit"
            disabled={pending}
            className="group inline-flex items-center justify-center gap-4 cut bg-brand py-3.5 px-6 font-semibold text-white transition hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-wait disabled:opacity-70 glass-btn"
          >
            {pending ? "Sending…" : submitLabel}
            <span aria-hidden className="grid place-items-center transition group-hover:translate-x-0.5">
              <ArrowRightIcon className="h-4 w-4" />
            </span>
          </button>
          <p className="text-xs leading-relaxed text-muted">We only use your details to reply to this enquiry.</p>
        </div>
      ) : (
        <>
          <button
            type="submit"
            disabled={pending}
            className="w-full rounded-lg bg-brand px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-wait disabled:opacity-70"
          >
            {pending ? "Sending…" : submitLabel}
          </button>
          <p className="text-xs leading-relaxed text-muted">We only use your details to reply to this enquiry.</p>
        </>
      )}
    </form>
  );
}
