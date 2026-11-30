interface ClubCrestProps {
  monogram: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  shape?: 'shield' | 'circle' | 'diamond' | 'crest-classic';
  crestUrl?: string;
  size?: number;
  className?: string;
}

export function ClubCrest({
  monogram,
  primaryColor,
  secondaryColor,
  accentColor,
  shape = 'shield',
  crestUrl,
  size = 56,
  className = '',
}: ClubCrestProps) {
  if (crestUrl) {
    return (
      <img
        src={crestUrl}
        alt={`${monogram} crest`}
        width={size}
        height={size}
        loading="lazy"
        className={`object-contain drop-shadow-[0_8px_18px_rgba(0,0,0,0.6)] ${className}`}
        style={{ width: size, height: size }}
      />
    );
  }

  const lightPrimary =
    primaryColor.toLowerCase() === '#f5f6f8' ||
    primaryColor.toLowerCase() === '#f4f7fa' ||
    primaryColor.toLowerCase() === '#f3f4f6' ||
    primaryColor.toLowerCase() === '#f7f7f5' ||
    primaryColor.toLowerCase() === '#f8f9fa' ||
    primaryColor.toLowerCase() === '#fde100' ||
    primaryColor.toLowerCase() === '#ffdf00' ||
    primaryColor.toLowerCase() === '#ffb612';

  const textColor = lightPrimary ? '#0B0D11' : '#F4F5F2';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`crest-grad-${monogram}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={primaryColor} />
          <stop offset="100%" stopColor={secondaryColor} />
        </linearGradient>
      </defs>

      {shape === 'circle' ? (
        <>
          <circle
            cx="32"
            cy="32"
            r="27"
            fill={`url(#crest-grad-${monogram})`}
            stroke={accentColor}
            strokeWidth="2.5"
          />
          <circle
            cx="32"
            cy="32"
            r="22"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity="0.22"
            strokeWidth="1"
          />
        </>
      ) : shape === 'diamond' ? (
        <polygon
          points="32,4 58,32 32,60 6,32"
          fill={`url(#crest-grad-${monogram})`}
          stroke={accentColor}
          strokeWidth="2.5"
        />
      ) : (
        <>
          <path
            d="M 10 10 L 54 10 L 54 33 C 54 46, 44 55, 32 59 C 20 55, 10 46, 10 33 Z"
            fill={`url(#crest-grad-${monogram})`}
            stroke={accentColor}
            strokeWidth="2.5"
          />
          <path
            d="M 14 14 L 50 14 L 50 32 C 50 42, 42 50, 32 54 C 22 50, 14 42, 14 32 Z"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity="0.2"
            strokeWidth="1"
          />
        </>
      )}

      <text
        x="32"
        y="37"
        textAnchor="middle"
        fill={textColor}
        fontFamily="Barlow Condensed, sans-serif"
        fontWeight="800"
        fontSize={monogram.length > 3 ? '15' : '18'}
        letterSpacing="0.8"
      >
        {monogram}
      </text>
    </svg>
  );
}
