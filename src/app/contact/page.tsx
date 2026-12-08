import type { Metadata } from "next";
import { ContactClient } from "@/components/contact/ContactClient";
import { JsonLd } from "@/components/seo/JsonLd";
import { getSiteSettings } from "@/lib/data";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildPageMetadata,
} from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("/contact");
}

export default async function ContactPage() {
  const settings = await getSiteSettings();

  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Contact Us", path: "/contact" },
        ])}
      />
      <JsonLd
        data={buildFaqJsonLd([
          {
            question:
              "How quickly does Brothers Holidays Adventure respond to trip inquiries?",
            answer:
              "Our Kathmandu operations planners respond directly via email and WhatsApp within 24 hours with route availability, custom itinerary options, and transparent USD pricing.",
          },
          {
            question:
              "Where is the Brothers Holidays Adventure office located?",
            answer:
              "Our main operations office is in Thamel, Kathmandu 44600, Nepal, open Sunday through Friday from 9:00 AM to 6:00 PM NPT.",
          },
        ])}
      />
      <ContactClient settings={settings} />
    </>
  );
}
