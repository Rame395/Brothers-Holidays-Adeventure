export function HeroCloudTransition() {
  return (
    <div
      aria-hidden="true"
      className="relative z-30 -mt-14 sm:-mt-20 lg:-mt-28 h-14 sm:h-20 lg:h-28 w-full pointer-events-none select-none"
      style={{
        background:
          "linear-gradient(to bottom, rgba(255,255,255,0) 0%, rgba(255,255,255,0.7) 58%, #ffffff 100%)",
      }}
    />
  );
}
