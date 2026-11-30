import { useId } from 'react';
import { JerseyDesign } from '../../types/models';

interface JerseyArtworkProps {
  design: JerseyDesign;
  imageUrl?: string;
  view?: 'front' | 'back';
  personalisation?: { playerName?: string; number?: string };
  className?: string;
  alt?: string;
}

/**
 * Renders the REAL official transparent PNG studio football jersey when `imageUrl`
 * is present (front view), and falls back seamlessly to a crisp high-detail studio
 * back/front illustration for custom back-of-shirt personalisation previews.
 */
export function JerseyArtwork({
  design,
  imageUrl,
  view = 'front',
  personalisation,
  className = 'w-full h-full',
  alt = 'Football Jersey',
}: JerseyArtworkProps) {
  const uid = useId().replace(/:/g, '');
  const sleeveColor = design.sleeveColor ?? design.primaryColor;
  const stripeCount = design.stripeCount ?? 7;

  if (imageUrl && view === 'front') {
    return (
      <img
        src={imageUrl}
        alt={alt}
        loading="lazy"
        decoding="async"
        className={`object-contain select-none drop-shadow-[0_26px_34px_rgba(0,0,0,0.7)] ${className}`}
      />
    );
  }

  const torsoPath =
    'M 108 58 C 122 44, 146 38, 172 38 L 228 38 C 254 38, 278 44, 292 58 L 368 122 L 334 196 L 296 172 L 292 388 C 292 400, 282 408, 270 409 L 130 409 C 118 408, 108 400, 108 388 L 104 172 L 66 196 L 32 122 Z';

  const bodyOnlyPath =
    'M 114 54 C 134 40, 152 38, 172 38 L 228 38 C 248 38, 266 40, 286 54 L 296 172 L 292 388 C 292 400, 282 408, 270 409 L 130 409 C 118 408, 108 400, 108 388 L 104 172 Z';

  const leftSleevePath = 'M 114 54 L 32 122 L 66 196 L 104 172 Z';
  const rightSleevePath = 'M 286 54 L 368 122 L 334 196 L 296 172 Z';

  const playerName = personalisation?.playerName?.trim().toUpperCase();
  const playerNumber = personalisation?.number?.trim();

  return (
    <svg
      viewBox="0 0 400 440"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label={alt}
    >
      <defs>
        <clipPath id={`clip-jersey-${uid}`}>
          <path d={torsoPath} />
        </clipPath>
        <clipPath id={`clip-body-${uid}`}>
          <path d={bodyOnlyPath} />
        </clipPath>

        {/* Realistic 3D cylindrical studio lighting overlay */}
        <linearGradient id={`shade-horiz-${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#000000" stopOpacity="0.34" />
          <stop offset="18%" stopColor="#000000" stopOpacity="0.06" />
          <stop offset="42%" stopColor="#FFFFFF" stopOpacity="0.14" />
          <stop offset="68%" stopColor="#000000" stopOpacity="0.02" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.38" />
        </linearGradient>

        {/* Top stadium spotlight & lower hem drape shadow */}
        <linearGradient id={`shade-vert-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.16" />
          <stop offset="22%" stopColor="#FFFFFF" stopOpacity="0.03" />
          <stop offset="78%" stopColor="#000000" stopOpacity="0.04" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.28" />
        </linearGradient>

        {/* Gradient fade pattern */}
        <linearGradient id={`fade-pat-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={design.primaryColor} />
          <stop offset="56%" stopColor={design.primaryColor} />
          <stop offset="100%" stopColor={design.secondaryColor} />
        </linearGradient>

        {/* Subtle athletic micro-weave mesh */}
        <pattern
          id={`weave-${uid}`}
          width="8"
          height="8"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M 0 4 L 4 0 L 8 4 L 4 8 Z"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity="0.055"
            strokeWidth="0.7"
          />
        </pattern>

        {/* Jacquard geometric diamond texture */}
        <pattern
          id={`jacquard-${uid}`}
          width="24"
          height="24"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M 12 2 L 22 12 L 12 22 L 2 12 Z"
            fill="none"
            stroke={design.secondaryColor}
            strokeOpacity="0.2"
            strokeWidth="1.2"
          />
          <circle cx="12" cy="12" r="1.5" fill={design.accentColor} fillOpacity="0.16" />
        </pattern>

        <filter id={`drop-${uid}`} x="-12%" y="-8%" width="124%" height="122%">
          <feDropShadow dx="0" dy="18" stdDeviation="14" floodColor="#000000" floodOpacity="0.58" />
        </filter>
      </defs>

      <g filter={`url(#drop-${uid})`}>
        {/* Base Silhouette */}
        <path
          d={torsoPath}
          fill={design.pattern === 'gradient-fade' ? `url(#fade-pat-${uid})` : design.primaryColor}
        />

        {/* Sleeves Override (e.g. Arsenal white sleeves / Dortmund black sleeves) */}
        {design.sleeveColor && (
          <>
            <path d={leftSleevePath} fill={sleeveColor} />
            <path d={rightSleevePath} fill={sleeveColor} />
          </>
        )}

        {/* Body Pattern Layer */}
        <g clipPath={design.sleeveColor ? `url(#clip-body-${uid})` : `url(#clip-jersey-${uid})`}>
          {design.pattern === 'vertical-stripes' &&
            Array.from({ length: stripeCount }).map((_, idx) => {
              if (idx % 2 === 0) return null;
              const startX = 96;
              const width = 208 / stripeCount;
              return (
                <rect
                  key={idx}
                  x={startX + idx * width}
                  y="32"
                  width={width}
                  height="390"
                  fill={design.secondaryColor}
                />
              );
            })}

          {design.pattern === 'pinstripes' &&
            Array.from({ length: stripeCount }).map((_, idx) => {
              const x = 104 + (idx + 0.5) * (192 / stripeCount);
              return (
                <rect
                  key={idx}
                  x={x}
                  y="32"
                  width="2.2"
                  height="390"
                  fill={design.secondaryColor}
                  fillOpacity="0.65"
                />
              );
            })}

          {design.pattern === 'half-split' && (
            <rect
              x={view === 'front' ? '200' : '96'}
              y="32"
              width="120"
              height="390"
              fill={design.secondaryColor}
            />
          )}

          {design.pattern === 'center-band' && (
            <>
              <rect x="172" y="32" width="56" height="390" fill={design.secondaryColor} />
              <rect x="165" y="32" width="4" height="390" fill={design.accentColor} />
              <rect x="231" y="32" width="4" height="390" fill={design.accentColor} />
            </>
          )}

          {design.pattern === 'chevron' && (
            <g stroke={design.secondaryColor} strokeWidth="14" strokeOpacity="0.45" fill="none">
              <path d="M 80 120 L 200 175 L 320 120" />
              <path d="M 80 185 L 200 240 L 320 185" />
              <path d="M 80 250 L 200 305 L 320 250" />
              <path d="M 80 315 L 200 370 L 320 315" />
            </g>
          )}

          {design.pattern === 'geometric-jacquard' && (
            <rect x="30" y="32" width="340" height="390" fill={`url(#jacquard-${uid})`} />
          )}

          {design.pattern === 'retro-diamonds' && (
            <g opacity="0.34">
              {[110, 152, 194, 236, 278].map((y, row) =>
                [108, 148, 188, 228, 268].map((x, col) => (
                  <polygon
                    key={`${row}-${col}`}
                    points={`${x + 20},${y} ${x + 40},${y + 20} ${x + 20},${y + 40} ${x},${y + 20}`}
                    fill={(row + col) % 2 === 0 ? design.secondaryColor : design.accentColor}
                  />
                ))
              )}
            </g>
          )}

          {/* Side athletic piping */}
          <path
            d="M 106 172 L 111 398"
            stroke={design.accentColor}
            strokeWidth="3.5"
            strokeOpacity="0.55"
          />
          <path
            d="M 294 172 L 289 398"
            stroke={design.accentColor}
            strokeWidth="3.5"
            strokeOpacity="0.55"
          />
        </g>

        {/* Raglan Seam Lines */}
        <path
          d="M 114 54 L 104 172"
          stroke="#000000"
          strokeOpacity="0.22"
          strokeWidth="1.5"
        />
        <path
          d="M 286 54 L 296 172"
          stroke="#000000"
          strokeOpacity="0.22"
          strokeWidth="1.5"
        />

        {/* Shoulder Stripes Accent */}
        {design.brandMark === 'tri-stripe' && (
          <g stroke={design.accentColor} strokeWidth="2.8" strokeOpacity="0.82">
            <line x1="118" y1="53" x2="54" y2="106" />
            <line x1="124" y1="59" x2="60" y2="112" />
            <line x1="130" y1="65" x2="66" y2="118" />
            <line x1="282" y1="53" x2="346" y2="106" />
            <line x1="276" y1="59" x2="340" y2="112" />
            <line x1="270" y1="65" x2="334" y2="118" />
          </g>
        )}

        {/* Sleeve Cuffs */}
        <path
          d="M 32 122 L 66 196"
          stroke={design.collarColor}
          strokeWidth="9"
          strokeLinecap="butt"
          clipPath={`url(#clip-jersey-${uid})`}
        />
        <path
          d="M 368 122 L 334 196"
          stroke={design.collarColor}
          strokeWidth="9"
          strokeLinecap="butt"
          clipPath={`url(#clip-jersey-${uid})`}
        />

        {/* Collar Construction */}
        <path d="M 158 39 Q 200 66 242 39 L 234 49 Q 200 72 166 49 Z" fill="#0B0C10" />
        {design.collarStyle === 'v-neck' ? (
          <>
            <path
              d="M 152 40 L 200 92 L 248 40"
              fill="none"
              stroke={design.collarColor}
              strokeWidth="11"
              strokeLinejoin="round"
            />
            <path
              d="M 157 42 L 200 86 L 243 42"
              fill="none"
              stroke={design.accentColor}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
          </>
        ) : design.collarStyle === 'polo-retro' ? (
          <>
            <path
              d="M 154 40 L 178 86 L 200 72 L 222 86 L 246 40 Z"
              fill={design.collarColor}
              stroke="#000000"
              strokeOpacity="0.25"
              strokeWidth="1"
            />
            <line
              x1="200"
              y1="72"
              x2="200"
              y2="100"
              stroke={design.accentColor}
              strokeWidth="2.5"
            />
          </>
        ) : (
          <>
            <path
              d="M 154 41 Q 200 84 246 41"
              fill="none"
              stroke={design.collarColor}
              strokeWidth="11"
              strokeLinecap="round"
            />
            <path
              d="M 158 43 Q 200 79 242 43"
              fill="none"
              stroke={design.accentColor}
              strokeWidth="2"
              strokeLinecap="round"
            />
          </>
        )}

        {/* FRONT VIEW DETAILS */}
        {view === 'front' && (
          <g>
            {/* Kitmaker Mark (viewer's left chest) */}
            <g
              transform="translate(154, 134)"
              fill={design.accentColor === design.primaryColor ? design.numberColor : design.accentColor}
            >
              {design.brandMark === 'tri-stripe' ? (
                <g transform="rotate(-24)">
                  <rect x="-10" y="-4" width="4" height="12" rx="0.5" />
                  <rect x="-3" y="-7" width="4" height="15" rx="0.5" />
                  <rect x="4" y="-10" width="4" height="18" rx="0.5" />
                </g>
              ) : design.brandMark === 'kitlocker-wing' ? (
                <path d="M -14 3 Q -3 11 16 -6 Q -1 3 -10 -3 Z" />
              ) : (
                <polygon points="0,-9 11,0 0,9 -11,0" />
              )}
            </g>

            {/* Club / Nation Crest (viewer's right chest) */}
            <g transform="translate(246, 134)">
              {design.crestShape === 'circle' ? (
                <circle
                  r="16"
                  fill={design.crestBg}
                  stroke={design.accentColor}
                  strokeWidth="2.2"
                />
              ) : (
                <path
                  d="M -14 -15 L 14 -15 L 14 2 Q 14 14 0 19 Q -14 14 -14 2 Z"
                  fill={design.crestBg}
                  stroke={design.accentColor}
                  strokeWidth="2.2"
                />
              )}
              <text
                x="0"
                y="4"
                textAnchor="middle"
                fill={design.crestFg}
                fontFamily="Barlow Condensed, sans-serif"
                fontWeight="800"
                fontSize="10"
                letterSpacing="0.5"
              >
                {design.crestMonogram}
              </text>
            </g>

            {/* Sponsor Wordmark */}
            {design.sponsorText && (
              <g>
                <text
                  x="200"
                  y="214"
                  textAnchor="middle"
                  fill={design.numberColor}
                  fontFamily="Barlow Condensed, sans-serif"
                  fontWeight="800"
                  fontSize="24"
                  letterSpacing="3"
                >
                  {design.sponsorText}
                </text>
                <rect
                  x="174"
                  y="223"
                  width="52"
                  height="2"
                  fill={design.accentColor}
                  fillOpacity="0.65"
                />
              </g>
            )}

            {/* Authentic Jock Tag */}
            <g transform="translate(254, 384)">
              <rect
                x="0"
                y="0"
                width="24"
                height="11"
                rx="1.5"
                fill="#0C1829"
                fillOpacity="0.8"
                stroke="#E65A5A"
                strokeWidth="0.8"
              />
              <text
                x="12"
                y="8"
                textAnchor="middle"
                fill="#F0ECE1"
                fontFamily="JetBrains Mono, monospace"
                fontSize="5"
                fontWeight="700"
              >
                KL·26
              </text>
            </g>
          </g>
        )}

        {/* BACK VIEW DETAILS (DYNAMIC PERSONALISATION) */}
        {view === 'back' && (
          <g>
            <text
              x="200"
              y="88"
              textAnchor="middle"
              fill={design.numberColor}
              fillOpacity="0.6"
              fontFamily="JetBrains Mono, monospace"
              fontSize="7"
              letterSpacing="2"
            >
              KIT LOCKER · AUTHENTIC
            </text>

            {(playerName || playerNumber) && design.pattern === 'vertical-stripes' && (
              <rect
                x="130"
                y="108"
                width="140"
                height="204"
                rx="6"
                fill={design.primaryColor}
                fillOpacity="0.92"
              />
            )}

            {playerName && (
              <text
                x="200"
                y="142"
                textAnchor="middle"
                fill={design.numberColor}
                fontFamily="Barlow Condensed, sans-serif"
                fontWeight="800"
                fontSize="29"
                letterSpacing="3"
              >
                {playerName.slice(0, 14)}
              </text>
            )}

            {playerNumber && (
              <text
                x="200"
                y="272"
                textAnchor="middle"
                fill={design.numberColor}
                stroke={design.accentColor}
                strokeWidth="1.5"
                strokeOpacity="0.6"
                fontFamily="Barlow Condensed, sans-serif"
                fontWeight="900"
                fontSize="136"
              >
                {playerNumber.slice(0, 2)}
              </text>
            )}
          </g>
        )}

        {/* Realistic Fabric Weave + Cylindrical Studio Shading */}
        <path d={torsoPath} fill={`url(#weave-${uid})`} />
        <path d={torsoPath} fill={`url(#shade-horiz-${uid})`} />
        <path d={torsoPath} fill={`url(#shade-vert-${uid})`} />

        {/* Subtle Natural Cloth Drape Folds */}
        <path
          d="M 134 250 Q 138 320 130 404"
          stroke="#000000"
          strokeOpacity="0.12"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d="M 268 242 Q 262 320 270 404"
          stroke="#000000"
          strokeOpacity="0.14"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <path
          d="M 176 260 Q 180 330 174 405"
          stroke="#FFFFFF"
          strokeOpacity="0.06"
          strokeWidth="5"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}
