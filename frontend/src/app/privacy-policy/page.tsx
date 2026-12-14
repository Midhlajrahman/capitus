import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { PageBanner } from "@/components/PageBanner";
import { breadcrumbJsonLd } from "@/lib/jsonld";
import { shareImages } from "@/lib/seo";
import { site } from "@/lib/site";

const path = "/privacy-policy";
const title = "Privacy Policy";
const description = `How ${site.name}, Calicut, collects, uses and protects the personal information you share on this website.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: path },
  openGraph: { type: "website", locale: "en_IN", siteName: site.name, title, description, url: path, images: shareImages(null, title) },
};

/** The privacy policy published on capitus.in, word for word. Have any change approved before editing it. */
export default function PrivacyPolicyPage() {
  return (
    <>
      <JsonLd data={[breadcrumbJsonLd([{ name: title, path }])]} />
      <PageBanner
        crumb={title}
        title="Privacy"
        highlight="Policy"
        intro="At Capitus, we are committed to protecting your privacy. This Privacy Policy outlines how we collect, use, and safeguard your personal information when you visit our website or interact with our services."
      />
      <div className="mx-auto w-full px-4 pb-12 pt-8 sm:px-14 sm:pb-16 sm:pt-10 lg:px-16 lg:pb-20">
        <div className="article-body max-w-[46rem]">
          <h2>Information We Collect</h2>
          <p>We may collect personal details such as your name, phone number, email address, and course preferences when you:</p>
          <ul>
            <li>Fill out forms on our website</li>
            <li>Contact us through phone or email</li>
            <li>Subscribe to our newsletter or marketing updates</li>
          </ul>
          <p>We may also collect non-personal information like browser type, IP address, and usage data to improve our services and user experience.</p>

          <h2>How We Use Your Information</h2>
          <p>Your information is used to:</p>
          <ul>
            <li>Respond to your inquiries and provide support</li>
            <li>Share course-related updates or promotional materials</li>
            <li>Improve our website and services</li>
            <li>Notify you about changes or offers</li>
          </ul>
          <p>We do not sell or rent your personal data to third parties.</p>

          <h2>Data Protection</h2>
          <p>We take appropriate measures to protect your personal information from unauthorized access, misuse, or disclosure.</p>

          <h2>Cookies</h2>
          <p>Our website may use cookies to enhance user experience. You can control or disable cookies through your browser settings.</p>

          <h2>Third-Party Links</h2>
          <p>Our website may contain links to other websites. We are not responsible for their privacy practices and encourage you to read their policies.</p>

          <h2>Your Consent</h2>
          <p>By using our website, you consent to our Privacy Policy.</p>

          <h2>Changes to This Policy</h2>
          <p>We may update this policy from time to time. All changes will be posted on this page.</p>
        </div>
      </div>
    </>
  );
}
