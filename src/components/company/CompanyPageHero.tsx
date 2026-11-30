import Image from "next/image";

export function CompanyPageHero({
  eyebrow,
  title,
  subtitle,
  imageSrc,
  imageAlt,
  metaNote,
  objectPosition = "object-center",
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  imageSrc: string;
  imageAlt: string;
  metaNote?: string;
  objectPosition?: string;
}) {
  return (
    <section className="relative w-full h-[46vh] min-h-[340px] max-h-[460px] flex items-end overflow-hidden bg-[#081318] text-white">
      <Image
        src={imageSrc}
        alt={imageAlt}
        fill
        priority
        sizes="100vw"
        className={`object-cover ${objectPosition}`}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(to top, rgba(8,19,24,0.92) 0%, rgba(8,19,24,0.52) 55%, rgba(8,19,24,0.74) 100%)",
        }}
      />

      <div className="relative z-10 max-w-6xl mx-auto w-full px-5 sm:px-8 pt-28 pb-10 sm:pb-12 space-y-3">
        <div className="flex items-center gap-2.5">
          <span className="h-[1.5px] w-7 bg-[#a3cf75] shrink-0" />
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#a3cf75]">
            {eyebrow}
          </p>
        </div>

        <h1 className="font-serif text-3xl sm:text-5xl font-semibold uppercase tracking-wide text-white leading-[1.08] drop-shadow-sm">
          {title}
        </h1>

        <p className="text-sm sm:text-base text-white/85 max-w-2xl leading-relaxed">
          {subtitle}
        </p>

        {metaNote && (
          <p className="pt-1 text-xs font-medium text-white/70">{metaNote}</p>
        )}
      </div>
    </section>
  );
}
