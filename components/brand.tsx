import type { SVGProps } from "react";

/**
 * Quire brand marks and hand-built SVG artwork.
 * Everything here is plain SVG so the publication never depends on a raster logo.
 */

type LogoMarkProps = SVGProps<SVGSVGElement> & {
  size?: number;
  /** Colour that shows through the nib's vent and slit. */
  cutout?: string;
};

/** A fountain-pen nib — the Quire mark. */
export function LogoMark({ size = 28, cutout = "#ffffff", ...props }: LogoMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path
        d="M16 2.4c5.3 5.5 9.2 11.2 9.2 16.9 0 5.7-3.8 9.6-9.2 10.6-5.4-1-9.2-4.9-9.2-10.6C6.8 13.6 10.7 7.9 16 2.4Z"
        fill="currentColor"
      />
      <path
        d="M16 6.6v8.2"
        stroke={cutout}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="16" cy="18.5" r="3.1" fill={cutout} />
      <path
        d="M16 21.6v6.6"
        stroke={cutout}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** The wordmark, set in the publication serif. */
export function Wordmark({
  className,
  markSize = 26,
  cutout,
}: {
  className?: string;
  markSize?: number;
  cutout?: string;
}) {
  return (
    <span className={className ? `wordmark-lockup ${className}` : "wordmark-lockup"}>
      <LogoMark className="wordmark-mark" size={markSize} cutout={cutout} />
      <span className="wordmark-text">Quire</span>
    </span>
  );
}

const coverPalettes: Record<string, { bg: string; wash: string; accent: string }> = {
  Essay: { bg: "#eef2ff", wash: "#c7d2fe", accent: "#4f46e5" },
  Poem: { bg: "#f1f4ff", wash: "#dee4ff", accent: "#3b5bdb" },
  Story: { bg: "#edfaf3", wash: "#d3f3e4", accent: "#0ca678" },
  Novel: { bg: "#f4f0ff", wash: "#e4dbff", accent: "#7048e8" },
  Letter: { bg: "#fff9db", wash: "#fff0b8", accent: "#f08c00" },
  "Birthday special": { bg: "#ffeef5", wash: "#ffd6e4", accent: "#e64980" },
};

/**
 * Generated cover artwork used whenever a post has no uploaded image,
 * so the feed never falls back to a grey box.
 */
export function CoverArt({
  type = "Essay",
  className,
}: {
  type?: string;
  className?: string;
}) {
  const palette = coverPalettes[type] || { bg: "#f6f6f4", wash: "#e8e8e4", accent: "#4f46e5" };
  const initial = (type || "N").trim().slice(0, 1).toUpperCase();

  return (
    <svg
      className={className ? `cover-art ${className}` : "cover-art"}
      viewBox="0 0 800 500"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
      role="presentation"
    >
      <rect width="800" height="500" fill={palette.bg} />
      <circle cx="672" cy="96" r="132" fill={palette.wash} />
      <circle cx="118" cy="430" r="96" fill={palette.wash} opacity="0.7" />

      <g transform="rotate(-4 400 250)">
        <rect x="212" y="74" width="376" height="356" rx="6" fill="#ffffff" stroke="#e9e6e3" strokeWidth="2" />
        <path
          d="M252 168h236M252 214h296M252 260h270M252 306h296M252 352h180"
          stroke="#e2ded9"
          strokeWidth="9"
          strokeLinecap="round"
        />
        <path
          d="M252 122h150"
          stroke={palette.accent}
          strokeWidth="12"
          strokeLinecap="round"
        />
      </g>

      <text
        x="48"
        y="74"
        fill="#8a8580"
        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
        fontSize="19"
        letterSpacing="6"
      >
        {type.toUpperCase()}
      </text>

      <text
        x="400"
        y="330"
        textAnchor="middle"
        fill={palette.accent}
        opacity="0.16"
        fontFamily="Georgia, 'Times New Roman', serif"
        fontSize="300"
        fontWeight="700"
      >
        {initial}
      </text>

      <path
        d="M604 372c34-30 62-6 44 20 30-8 30 34-6 34 16 30-22 44-44 18-16 26-56 12-44-20-30 6-34-34-4-40-12-30 30-46 50-12"
        fill="none"
        stroke={palette.accent}
        strokeWidth="7"
        strokeLinecap="round"
        opacity="0.85"
      />
    </svg>
  );
}

/**
 * Wide editorial illustration that opens the home page.
 * Paper, rules, a nib and a little ink — drawn entirely in SVG.
 */
export function HeroArtwork(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 1200 520"
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
      focusable="false"
      role="presentation"
      {...props}
    >
      <rect width="1200" height="520" fill="#ffffff" />
      <circle cx="1006" cy="146" r="158" fill="#4f46e5" opacity="0.1" />
      <circle cx="150" cy="120" r="72" fill="#1a1a1a" opacity="0.06" />

      {/* stacked cards on the left */}
      <g transform="rotate(-8 190 330)">
        <rect x="76" y="248" width="240" height="168" rx="8" fill="#ffffff" stroke="#e6e2de" strokeWidth="2" />
        <path d="M104 300h150M104 336h184M104 372h120" stroke="#e9e5e1" strokeWidth="9" strokeLinecap="round" />
      </g>
      <g transform="rotate(-2 210 350)">
        <rect x="104" y="268" width="240" height="168" rx="8" fill="#ffffff" stroke="#e6e2de" strokeWidth="2" />
        <path d="M132 320h150M132 356h184M132 392h112" stroke="#e9e5e1" strokeWidth="9" strokeLinecap="round" />
        <path d="M132 296h96" stroke="#4f46e5" strokeWidth="11" strokeLinecap="round" />
      </g>

      {/* the sheet in the middle */}
      <g transform="rotate(-3 600 262)">
        <rect x="404" y="60" width="404" height="404" rx="10" fill="#fdfcfb" stroke="#e6e2de" strokeWidth="2" />
        <rect x="448" y="112" width="212" height="30" rx="6" fill="#4f46e5" />
        <path
          d="M452 176c46-16 104 14 152-6"
          stroke="#4f46e5"
          strokeWidth="9"
          fill="none"
          strokeLinecap="round"
        />
        <path
          d="M448 236h316M448 288h316M448 340h316M448 392h214"
          stroke="#e9e5e1"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <path d="M448 236h176" stroke="#1a1a1a" strokeWidth="10" strokeLinecap="round" opacity="0.5" />
      </g>

      {/* bookmark ribbon */}
      <path
        d="M866 84h74v252l-37-34-37 34V84Z"
        fill="#4f46e5"
        opacity="0.9"
      />

      {/* pen nib, lower right */}
      <g transform="rotate(24 1010 360)">
        <path
          d="M1010 258c22 23 38 47 38 71 0 24-16 40-38 45-22-5-38-21-38-45 0-24 16-48 38-71Z"
          fill="#4f46e5"
        />
        <circle cx="1010" cy="328" r="13" fill="#ffffff" />
        <path d="M1010 342v30" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" />
      </g>

      {/* ink squiggle */}
      <path
        d="M906 430c46-26 88 22 132-4 42-24 84 18 124-8"
        stroke="#1a1a1a"
        strokeWidth="6"
        fill="none"
        strokeLinecap="round"
        opacity="0.35"
      />

      {/* small marks */}
      <path d="M330 96v34M313 113h34" stroke="#4f46e5" strokeWidth="6" strokeLinecap="round" />
      <path d="M1128 292v26M1115 305h26" stroke="#1a1a1a" strokeWidth="5" strokeLinecap="round" opacity="0.4" />
      <circle cx="352" cy="452" r="9" fill="#4f46e5" />
      <circle cx="1146" cy="120" r="7" fill="#1a1a1a" opacity="0.35" />

      <text
        x="600"
        y="496"
        textAnchor="middle"
        fill="#8a8580"
        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
        fontSize="19"
        letterSpacing="7"
      >
        QUIRE · WRITTEN BY HAND
      </text>
    </svg>
  );
}
