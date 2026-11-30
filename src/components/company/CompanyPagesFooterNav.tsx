import Link from "next/link";

const ALL_COMPANY_LINKS = [
  { label: "About Us", href: "/about" },
  { label: "Our Team", href: "/our-team" },
  { label: "Our Vision", href: "/our-vision" },
  { label: "Legal Documents", href: "/legal-documents" },
  { label: "Why Brothers Holidays", href: "/why-brothers-holidays" },
  { label: "Responsible Travel", href: "/responsible-travel" },
  { label: "Terms and Conditions", href: "/terms-and-conditions" },
  { label: "Payment Procedure", href: "/payment-procedure" },
  { label: "Privacy Policy", href: "/privacy-policy" },
];

export function CompanyPagesFooterNav({
  currentPath,
  className = "",
}: {
  currentPath: string;
  className?: string;
}) {
  return (
    <div
      className={`rounded-[14px] border border-[#e7e3dc] bg-white/95 p-5 sm:p-6 space-y-3 shadow-2xs ${className}`}
    >
      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#3f6e15]">
        Explore Company
      </p>
      <div className="flex flex-wrap items-center gap-2">
        {ALL_COMPANY_LINKS.map((item) => {
          const isCurrent = item.href === currentPath;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isCurrent ? "page" : undefined}
              className={`inline-flex items-center rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                isCurrent
                  ? "bg-[#3f6e15] text-white"
                  : "border border-[#e7e3dc] bg-[#faf9f6] text-[#111827] hover:border-[#3f6e15] hover:text-[#3f6e15]"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
