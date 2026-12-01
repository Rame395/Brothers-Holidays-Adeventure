export function TrekkingCanvasArt() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 select-none overflow-hidden"
    >
      {/* 1. Subtle Topographic Elevation Contour Pattern */}
      <svg
        className="absolute inset-0 h-full w-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id="bha-topo-pattern"
            width="360"
            height="360"
            patternUnits="userSpaceOnUse"
          >
            <g fill="none" stroke="#3f6e15" strokeWidth="1" opacity="0.075">
              <path d="M-30,110 C40,70 110,95 165,145 C220,195 295,180 390,130" />
              <path d="M-25,138 C48,96 116,120 168,168 C222,218 296,204 385,158" />
              <ellipse cx="95" cy="265" rx="68" ry="38" />
              <ellipse cx="95" cy="265" rx="44" ry="23" />
              <ellipse cx="275" cy="75" rx="58" ry="32" />
              <path
                d="M18,345 C82,292 146,288 204,240 C262,192 292,135 348,92"
                strokeDasharray="3 7"
                strokeLinecap="round"
                strokeWidth="1.2"
              />
            </g>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#bha-topo-pattern)" />
      </svg>

      {/* 2. Upper Horizon: Painted Himalayan Peaks Artwork Blended Into Warm Canvas */}
      <div className="absolute top-0 inset-x-0 h-[250px] sm:h-[320px] overflow-hidden [mask-image:linear-gradient(to_bottom,black_55%,transparent_100%)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/footer-himalaya-peaks.jpg"
          alt=""
          className="h-full w-full object-cover object-center mix-blend-multiply opacity-50"
        />
      </div>

      {/* 3. Outer Side Margins: Alpine Pine Watercolor Art (Desktop Wide Screens) */}
      <div className="hidden xl:block absolute left-0 top-[28%] w-[260px] h-[300px] opacity-35 mix-blend-multiply [mask-image:radial-gradient(ellipse_at_left,black_35%,transparent_80%)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/footer-alpine-pines.jpg"
          alt=""
          className="h-full w-full object-cover object-left"
        />
      </div>
      <div className="hidden xl:block absolute right-0 top-[52%] w-[260px] h-[300px] opacity-35 mix-blend-multiply [mask-image:radial-gradient(ellipse_at_right,black_35%,transparent_80%)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/footer-alpine-pines.jpg"
          alt=""
          className="h-full w-full object-cover object-right -scale-x-100"
        />
      </div>

      {/* 4. Bottom Panorama: Editorial Watercolor Himalayan Trekkers & Bridge Illustration */}
      <div className="absolute bottom-0 inset-x-0 flex justify-center [mask-image:linear-gradient(to_bottom,transparent_0%,black_22%,black_100%)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/trekking-bg-illustration.jpg"
          alt=""
          className="w-full max-w-[1380px] h-[250px] sm:h-[330px] lg:h-[400px] object-contain object-bottom mix-blend-multiply opacity-85"
        />
      </div>
    </div>
  );
}
