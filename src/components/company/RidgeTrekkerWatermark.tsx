export function RidgeTrekkerWatermark({
  className = "",
  flip = false,
}: {
  className?: string;
  flip?: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-0 bottom-0 z-0 select-none overflow-hidden ${className}`}
    >
      <svg
        viewBox="0 0 1440 340"
        preserveAspectRatio="xMidYMax slice"
        className={`w-full h-[210px] sm:h-[260px] lg:h-[310px] ${
          flip ? "-scale-x-100" : ""
        }`}
      >
        {/* Rolling Himalayan foothill ridge */}
        <path
          d="M0 340 L0 265 C95 220 155 192 225 194 C285 196 340 238 415 262 C495 288 575 282 670 258 C785 228 895 245 1015 256 C1135 268 1275 232 1440 252 L1440 340 Z"
          fill="#e1e6da"
          opacity="0.92"
        />
        <path
          d="M0 340 L0 296 C150 268 270 278 405 292 C565 308 725 274 915 286 C1105 298 1280 268 1440 288 L1440 340 Z"
          fill="#d4ddca"
          opacity="0.95"
        />

        {/* Subtle alpine grass tufts along ridge shoulder */}
        <path
          d="M368 248 L363 230 M372 248 L374 226 M377 249 L385 233 M382 251 L392 240 M360 247 L352 235"
          stroke="#c5d0b9"
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        {/* Stylized alpine pine cluster along right shoulder */}
        <g fill="#ced7c3" opacity="0.92">
          <polygon points="1165,204 1149,238 1181,238" />
          <polygon points="1165,222 1143,262 1187,262" />
          <polygon points="1198,186 1179,224 1217,224" />
          <polygon points="1198,208 1173,254 1223,254" />
          <polygon points="1230,208 1215,240 1245,240" />
          <polygon points="1230,224 1210,260 1250,260" />
          <polygon points="1258,220 1246,246 1270,246" />
        </g>

        {/* Standing trekker with backpack & trekking poles on the left ridge */}
        <g fill="#c5d0ba" stroke="#c5d0ba" opacity="0.95">
          <line
            x1="154"
            y1="145"
            x2="137"
            y2="240"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <line
            x1="216"
            y1="148"
            x2="233"
            y2="240"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle cx="185" cy="84" r="10.5" stroke="none" />
          <path
            d="M170 98 C163 101 160 112 161 132 L164 152 L169 152 L168 198 L175 198 L182 162 L188 162 L195 198 L202 198 L201 150 L206 149 L207 115 C206 102 199 97 189 96 L176 96 Z"
            stroke="none"
          />
          <rect
            x="166"
            y="98"
            width="20"
            height="38"
            rx="6"
            stroke="none"
          />
          <path
            d="M167 107 L154 143 M202 108 L216 146"
            fill="none"
            strokeWidth="5.5"
            strokeLinecap="round"
          />
        </g>
      </svg>
    </div>
  );
}
