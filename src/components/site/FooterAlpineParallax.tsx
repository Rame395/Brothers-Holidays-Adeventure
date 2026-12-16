"use client";

import Image from "next/image";

export function FooterAlpineParallax({
  containerRef: _containerRef,
}: {
  containerRef?: React.RefObject<HTMLElement | null>;
}) {
  void _containerRef;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none absolute inset-0 w-full h-full overflow-hidden z-0"
    >
      <Image
        src="/images/footer-mountain-bg.webp"
        alt=""
        fill
        sizes="100vw"
        quality={85}
        className="object-cover object-[center_32%]"
      />
      {/* Seamless top blend with page background */}
      <div
        className="absolute inset-x-0 top-0 h-8"
        style={{
          background:
            "linear-gradient(to bottom, #faf9f7 0%, rgba(250,249,247,0) 100%)",
        }}
      />
      {/* Rich dark-teal contrast layer behind the text band while keeping peaks & trekkers clear above */}
      <div
        className="absolute inset-x-0 bottom-0 h-[66%] sm:h-[62%] lg:h-[58%]"
        style={{
          background:
            "linear-gradient(to top, rgba(3,27,30,0.96) 0%, rgba(4,36,40,0.9) 55%, rgba(4,36,40,0.68) 80%, rgba(4,36,40,0) 100%)",
        }}
      />
    </div>
  );
}

export default FooterAlpineParallax;
