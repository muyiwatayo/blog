"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Scroll reveal for Quire.
 *
 * Elements are only hidden after this script has marked them, so a slow or
 * missing script can never leave content invisible. Anything already on screen
 * is left alone, and the whole effect is skipped when the visitor prefers
 * reduced motion.
 */

const REVEAL_SELECTORS = [
  ".section-heading",
  ".featured-card",
  ".library-top",
  ".category-row",
  ".post-grid > *",
  ".about-section",
  ".writers-section-head",
  ".writers-grid > *",
  ".footer-main > *",
  ".auth-card",
  ".legal-heading",
  ".legal-sections section",
  ".note-article",
  ".profile-hero",
  ".dashboard-profile-header",
  ".dashboard-stats > *",
  ".content-state",
];

const STAGGER_MS = 55;
const FAILSAFE_MS = 5000;

export function RevealInit() {
  const pathname = usePathname();

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) return;

    const root = document.documentElement;
    root.classList.add("reveal-ready");

    const seen = new Set<Element>();
    const targets: HTMLElement[] = [];
    for (const selector of REVEAL_SELECTORS) {
      document.querySelectorAll<HTMLElement>(selector).forEach((element) => {
        if (seen.has(element)) return;
        seen.add(element);
        if (element.classList.contains("reveal")) return;
        // Only elements below the fold are animated; anything visible on load
        // stays exactly where it is.
        if (element.getBoundingClientRect().top > window.innerHeight * 0.92) {
          targets.push(element);
        }
      });
    }

    if (targets.length === 0) return;

    const revealAll = () => targets.forEach((element) => element.classList.add("is-revealed"));

    if (!("IntersectionObserver" in window)) {
      revealAll();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-revealed");
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.05 },
    );

    targets.forEach((element, index) => {
      element.classList.add("reveal");
      element.style.transitionDelay = `${Math.min(index % 6, 5) * STAGGER_MS}ms`;
      observer.observe(element);
    });

    const failsafe = window.setTimeout(revealAll, FAILSAFE_MS);

    return () => {
      window.clearTimeout(failsafe);
      observer.disconnect();
      // Never leave a page element stranded mid-animation on a route change.
      revealAll();
    };
  }, [pathname]);

  return null;
}
