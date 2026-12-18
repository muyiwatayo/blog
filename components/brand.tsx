import type { SVGProps } from "react";

/**
 * Quire brand marks.
 * The logo is plain SVG so the publication never depends on a raster logo;
 * post and hero imagery is real photography (see lib/cover-photos.ts).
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
