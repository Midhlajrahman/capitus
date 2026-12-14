"use client";

import Script from "next/script";
import { useEffect } from "react";
import { site } from "@/lib/site";

type Gtag = (command: "event", name: string, params?: Record<string, string>) => void;

/** Count something in Google Analytics (does nothing when analytics is off). Never send names, phones or emails. */
export function trackEvent(name: string, params?: Record<string, string>) {
  (window as unknown as { gtag?: Gtag }).gtag?.("event", name, params);
}

/**
 * Google Analytics 4: page views plus clicks on phone and WhatsApp links (enquiries are counted by EnquiryForm).
 * Only loaded when NEXT_PUBLIC_GA_ID is set, and after the page itself so it never slows it down.
 */
export function Analytics() {
  const id = site.googleAnalyticsId;

  useEffect(() => {
    if (!id) return;
    const onClick = (e: MouseEvent) => {
      const href = (e.target as Element | null)?.closest?.("a")?.href ?? "";
      if (href.startsWith("tel:")) trackEvent("phone_click");
      else if (href.startsWith("https://wa.me/")) trackEvent("whatsapp_click");
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [id]);

  if (!/^G-[A-Z0-9]+$/.test(id)) return null;
  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${id}`} strategy="lazyOnload" />
      <Script id="ga4" strategy="lazyOnload">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag("js",new Date());gtag("config","${id}");`}
      </Script>
    </>
  );
}
