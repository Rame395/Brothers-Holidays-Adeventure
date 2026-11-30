import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CompanyPageHero } from "@/components/company/CompanyPageHero";
import { CompanyPagesFooterNav } from "@/components/company/CompanyPagesFooterNav";
import { RidgeTrekkerWatermark } from "@/components/company/RidgeTrekkerWatermark";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildBreadcrumbJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Brothers Holidays Adventure collects, protects, and uses traveller personal and passport information solely for permits, mountain flights, and trek operations.",
};

const POLICY_SECTIONS = [
  {
    title: "1. Information We Collect",
    body: [
      "When you inquire, create an account, or book a trek with Brothers Holidays Adventure Pvt. Ltd., we collect only the details necessary to plan your trip: your name, email address, phone/WhatsApp number, travel dates, dietary or medical notes relevant to mountain safety, and group size.",
      "Once a trip is confirmed, Nepal government permit offices (TAAN/TIMS, Department of National Parks, Department of Immigration, and Nepal Mountaineering Association) legally require a digital passport copy, passport-sized photograph, nationality, and emergency contact details.",
    ],
  },
  {
    title: "2. How We Use Your Details",
    body: [
      "Your information is used strictly to communicate itinerary details, reserve Kathmandu hotels, purchase domestic mountain flights, issue trekking and climbing permits, arrange travel insurance verification, and support rescue coordination if needed on the trail.",
      "We do not sell, rent, or trade guest lists or contact details to any third-party marketers.",
    ],
  },
  {
    title: "3. Limited Operational Sharing",
    body: [
      "We share specific traveller records only with essential Nepali service providers executing your trip—including domestic airlines (e.g., for Lukla/Pokhara e-tickets), government conservation/permit counters, licensed Tibet/Bhutan partner operators when crossing borders, and emergency helicopter rescue providers if activated under your policy.",
    ],
  },
  {
    title: "4. Account Security & Data Retention",
    body: [
      "Account authentication uses encrypted password hashing and protected session tokens. Passport scans used for trekking permits are restricted to our Kathmandu operations desk and purged upon written request after your trip concludes, except where Nepali tax and accounting laws require retaining invoice records.",
    ],
  },
  {
    title: "5. Cookies & Site Preferences",
    body: [
      "We use essential cookies to keep you signed in and local browser storage to remember your saved wishlist treks and side-by-side trip comparisons. Analytics cookies are used solely in aggregate to understand route popularity and site performance.",
    ],
  },
  {
    title: "6. Your Rights & Data Requests",
    body: [
      "You may access, export, update, or permanently delete your account data anytime from your account dashboard or by emailing our Kathmandu desk directly at info@brothersholidays.com.",
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Company", path: "/about" },
          { name: "Privacy Policy", path: "/privacy-policy" },
        ])}
      />

      <main className="min-h-screen bg-white text-[#111827]">
        <CompanyPageHero
          eyebrow="Company · Data Protection"
          title="Privacy Policy"
          subtitle="We respect your privacy. Here is exactly what information Brothers Holidays Adventure collects for Himalayan trek logistics and how we safeguard it."
          imageSrc="/images/trips/foothills.jpg"
          imageAlt="Forested Himalayan foothills rising toward snow peaks in Nepal"
          metaNote="Last updated: November 2026 · Contact: info@brothersholidays.com"
        />

        <div className="relative w-full overflow-hidden bg-white py-12 sm:py-16">
          <RidgeTrekkerWatermark />

          <section className="relative z-10 max-w-4xl mx-auto px-5 sm:px-8">
            <div className="space-y-5">
            {POLICY_SECTIONS.map((sec) => (
              <article
                key={sec.title}
                className="rounded-[14px] border border-[#e7e3dc] bg-white p-6 sm:p-7 space-y-3"
              >
                <h2 className="font-sans text-lg sm:text-xl font-bold text-[#111827]">
                  {sec.title}
                </h2>
                <div className="space-y-2.5 text-sm sm:text-[15px] text-[#374151] leading-relaxed">
                  {sec.body.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>
              </article>
            ))}

            <div className="rounded-[14px] border border-[#e7e3dc] bg-white p-6 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-0.5">
                <p className="text-sm font-bold text-[#111827]">
                  Need to update or delete your stored records?
                </p>
                <p className="text-xs text-[#374151]">
                  Message our Kathmandu operations desk directly and we will respond promptly.
                </p>
              </div>
              <Link
                href="/contact"
                className="group inline-flex items-center gap-2 rounded-full border border-[#3f6e15]/25 bg-white pl-4 pr-1.5 py-2 text-xs font-semibold text-[#111827] hover:border-[#3f6e15] hover:bg-[#3f6e15] hover:text-white transition-colors"
              >
                <span>Contact Us</span>
                <span className="grid h-6 w-6 place-items-center rounded-full bg-[#3f6e15]/10 text-[#3f6e15] group-hover:bg-white/20 group-hover:text-white">
                  <ArrowRight className="w-3 h-3" />
                </span>
              </Link>
            </div>

            <CompanyPagesFooterNav currentPath="/privacy-policy" />
          </div>
        </section>
        </div>
      </main>
    </>
  );
}
