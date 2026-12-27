"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/**
 * Route transition for Quire.
 *
 * The wrapper is re-keyed on every pathname change, so each navigation
 * replays a short ink-curtain sweep over the new page — the retro
 * "turning to a different sheet" feel. The curtain is a fixed
 * pseudo-element on a wrapper that never carries a transform, so
 * position: fixed children (menu backdrop, reading bar) keep working.
 *
 * Everything here is cosmetic and switches off entirely under
 * prefers-reduced-motion.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return (
    <div key={pathname} className="page-transition">
      {children}
    </div>
  );
}
