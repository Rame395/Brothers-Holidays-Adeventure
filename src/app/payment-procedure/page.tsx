import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Banknote, Building2, CreditCard, Info } from "lucide-react";
import { CompanyPageHero } from "@/components/company/CompanyPageHero";
import { CompanyPagesFooterNav } from "@/components/company/CompanyPagesFooterNav";
import { RidgeTrekkerWatermark } from "@/components/company/RidgeTrekkerWatermark";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildBreadcrumbJsonLd, buildFaqJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Payment Procedure & Details",
  description:
    "How to pay your 20% advance deposit and Kathmandu arrival balance for Brothers Holidays Adventure treks, tours, and expeditions.",
};

const STEPS = [
  {
    step: "Step 01",
    title: "20% Advance Booking Deposit",
    desc: "Once we confirm your route dates, pay a 20% advance deposit to lock in your departure, lead guide, and Kathmandu hotel allocation.",
  },
  {
    step: "Step 02",
    title: "Permits & Mountain Flight Allocation",
    desc: "Our Kathmandu office issues your TIMS, national park or restricted-area permits, and confirms domestic flights into Lukla, Pokhara, or Nepalgunj.",
  },
  {
    step: "Step 03",
    title: "Remaining 80% Balance in Kathmandu",
    desc: "Settle the remaining balance during your pre-trek briefing at our Thamel office before departure via cash, card, or wire confirmation.",
  },
];

const PAYMENT_METHODS = [
  {
    icon: Building2,
    title: "International Bank Wire (SWIFT)",
    subtitle: "Recommended for advance deposits & group bookings",
    details: [
      "Beneficiary: Brothers Holidays Adventure Pvt. Ltd.",
      "Currency: US Dollars (USD)",
      "Processing Time: 2–4 international business days",
      "Please send your wire receipt copy so we can log your booking immediately before funds clear.",
    ],
  },
  {
    icon: CreditCard,
    title: "Visa, MasterCard & American Express",
    subtitle: "Pay online by invoice link or at our Thamel desk",
    details: [
      "Accepted Cards: Visa, MasterCard, American Express, UnionPay",
      "Instant digital receipt issued on confirmation",
      "Standard Nepali merchant card gateway surcharge of 3.5% applies on card settlements.",
    ],
  },
  {
    icon: Banknote,
    title: "Cash on Arrival in Kathmandu",
    subtitle: "Zero card or bank transfer fee for arrival balance",
    details: [
      "Accepted Currencies: USD, EUR, GBP, AUD, JPY, or NPR at prevailing Nepal Rastra Bank rates",
      "Foreign USD bills must be clean, crisp notes issued 2013 or later (standard Nepali banking policy).",
      "Official VAT/tax invoice stamped and signed at your pre-trip briefing.",
    ],
  },
];

export default function PaymentProcedurePage() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Company", path: "/about" },
          { name: "Payment Procedure & Details", path: "/payment-procedure" },
        ])}
      />
      <JsonLd
        data={buildFaqJsonLd([
          {
            question:
              "How do I pay for a trek or tour with Brothers Holidays Adventure?",
            answer:
              "You pay a 20% advance deposit via wire transfer or verified payment link to confirm your booking, and settle the remaining 80% balance upon arrival at our Thamel office in Kathmandu.",
          },
          {
            question:
              "Which currencies are accepted for the arrival balance in Kathmandu?",
            answer:
              "We accept USD, EUR, GBP, AUD, JPY, and NPR at prevailing Nepal Rastra Bank rates, with an official stamped invoice issued at your pre-trip briefing.",
          },
        ])}
      />

      <main className="min-h-screen bg-white text-[#111827]">
        <CompanyPageHero
          eyebrow="Company · Settlement Guide"
          title="Payment Procedure & Details"
          subtitle="Reserve your Himalayan departure with a simple 20% deposit and settle the balance comfortably when you arrive in Kathmandu—no hidden fees or unclear exchange surprises."
          imageSrc="/images/trips/langtang.jpg"
          imageAlt="Langtang Himalayan valley alpine village and snowy ridges in Nepal"
        />

        <div className="relative w-full overflow-hidden bg-white py-12 sm:py-16">
          <RidgeTrekkerWatermark flip />

          <div className="relative z-10 max-w-5xl mx-auto px-5 sm:px-8 space-y-10">
            {/* 3-Step Settlement Timeline */}
            <section>
          <div className="grid sm:grid-cols-3 gap-5">
            {STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-[14px] border border-[#e7e3dc] bg-white p-6 space-y-2.5"
              >
                <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#3f6e15]">
                  {item.step}
                </span>
                <h2 className="font-sans text-base font-bold text-[#111827]">
                  {item.title}
                </h2>
                <p className="text-sm text-[#374151] leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Payment Methods */}
        <section className="max-w-5xl mx-auto px-5 sm:px-8 mt-10 space-y-5">
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold uppercase tracking-wide text-[#111827]">
            Accepted Payment Methods
          </h2>

          <div className="grid md:grid-cols-3 gap-5">
            {PAYMENT_METHODS.map((method) => {
              const Icon = method.icon;
              return (
                <article
                  key={method.title}
                  className="rounded-[14px] border border-[#e7e3dc] bg-white p-6 space-y-4 flex flex-col"
                >
                  <div className="space-y-2">
                    <span className="grid h-9 w-9 place-items-center rounded-[10px] bg-[#faf9f6] border border-[#e7e3dc] text-[#3f6e15]">
                      <Icon className="w-4.5 h-4.5 stroke-[1.75]" />
                    </span>
                    <h3 className="font-sans text-base font-bold text-[#111827]">
                      {method.title}
                    </h3>
                    <p className="text-xs font-medium text-[#374151]">
                      {method.subtitle}
                    </p>
                  </div>

                  <ul className="space-y-2 pt-3 border-t border-[#f0ede7] text-xs sm:text-[13px] text-[#374151] leading-relaxed">
                    {method.details.map((line, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#3f6e15] shrink-0" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
        </section>

        {/* Direct Wire Request Notice */}
        <section className="max-w-5xl mx-auto px-5 sm:px-8 mt-10">
          <div className="rounded-[14px] border border-[#e7e3dc] bg-white p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="flex items-start gap-3.5 max-w-2xl">
              <Info className="w-5 h-5 text-[#3f6e15] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h3 className="font-sans text-base font-bold text-[#111827]">
                  Request Direct Bank Coordinates or Payment Link
                </h3>
                <p className="text-sm text-[#374151] leading-relaxed">
                  To protect travellers from spoofed wire details, our finance desk issues signed SWIFT instructions and verified card payment links directly on your confirmed booking invoice.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                href="/terms-and-conditions"
                className="text-xs font-semibold text-[#374151] hover:text-[#111827]"
              >
                Terms &amp; Conditions
              </Link>
              <Link
                href="/contact"
                className="group inline-flex items-center gap-2 rounded-full border border-[#3f6e15]/25 bg-white pl-4 pr-1.5 py-2 text-xs font-semibold text-[#111827] hover:border-[#3f6e15] hover:bg-[#3f6e15] hover:text-white transition-colors"
              >
                <span>Request Invoice Details</span>
                <span className="grid h-6 w-6 place-items-center rounded-full bg-[#3f6e15]/10 text-[#3f6e15] group-hover:bg-white/20 group-hover:text-white">
                  <ArrowRight className="w-3 h-3" />
                </span>
              </Link>
            </div>
          </div>
        </section>

        <CompanyPagesFooterNav currentPath="/payment-procedure" />
          </div>
        </div>
      </main>
    </>
  );
}
