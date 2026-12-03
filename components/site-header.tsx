"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { SocialLinks } from "@/components/social-links";

type SiteHeaderProps = { authMode?: "sign-in" | "sign-up" };

export function SiteHeader({ authMode }: SiteHeaderProps = {}) {
  const [signedIn, setSignedIn] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [hasScrolled, setHasScrolled] = useState(false);

  useEffect(() => {
    try {
      const supabase = createClient();
      void supabase.auth.getSession().then(({ data, error }) => {
        if (error) console.error("Could not check the current session.", error);
        setSignedIn(Boolean(data.session));
      });
      const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
        setSignedIn(Boolean(session));
      });
      return () => subscription.unsubscribe();
    } catch (error) {
      console.error(error);
    }
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false);
    }
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [menuOpen]);

  useEffect(() => {
    function updateScrollState() {
      setHasScrolled(window.scrollY > 8);
    }
    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    return () => window.removeEventListener("scroll", updateScrollState);
  }, []);

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <>
      <header className={`site-header${hasScrolled ? " is-scrolled" : ""}`}>
        <button
          className={`menu-toggle${menuOpen ? " is-open" : ""}`}
          type="button"
          aria-expanded={menuOpen}
          aria-controls="site-menu"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span />
          <span />
          <span className="menu-label">{menuOpen ? "Close" : "Menu"}</span>
        </button>
        <Link className="wordmark" href="/" aria-label="Fieldnotes home" onClick={closeMenu}>
          <svg className="wordmark-home-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="m3.75 10.5 8.25-7 8.25 7v9.75h-6v-6h-4.5v6h-6V10.5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          </svg>
          <span className="wordmark-label"><span>Field</span>notes<span className="wordmark-dot">.</span></span>
        </Link>
        <div className="header-actions">
          <Link
            className="account-trigger"
            href={signedIn ? "/dashboard" : authMode === "sign-in" ? "/sign-up" : "/sign-in"}
          >
            {signedIn ? "Your studio" : authMode === "sign-in" ? "Create account" : "Sign in"}
          </Link>
          {!authMode ? (
            <Link className="header-write-link" href={signedIn ? "/dashboard" : "/sign-up"}>
              {signedIn ? "Write a story" : "Join Fieldnotes"}
            </Link>
          ) : null}
        </div>
        {menuOpen ? (
          <nav className="site-menu" id="site-menu" aria-label="Main navigation">
            <div className="site-menu-intro">
              <p className="eyebrow">Take your time</p>
              <p>Good words. Good company. Room to breathe.</p>
            </div>
            <div className="site-menu-links">
              <Link href="/#notes" onClick={closeMenu}><span>Read the library</span><span aria-hidden="true">↗</span></Link>
              <Link href="/#writers" onClick={closeMenu}><span>Meet the writers</span><span aria-hidden="true">↗</span></Link>
              <Link href="/#about" onClick={closeMenu}><span>About Fieldnotes</span><span aria-hidden="true">↗</span></Link>
              <Link href="/#newsletter" onClick={closeMenu}><span>The monthly letter</span><span aria-hidden="true">↗</span></Link>
              {signedIn ? (
                <>
                  <Link href="/messages" onClick={closeMenu}><span>Your messages</span><span aria-hidden="true">↗</span></Link>
                  <Link href="/dashboard#profile-settings" onClick={closeMenu}><span>Settings</span><span aria-hidden="true">↗</span></Link>
                </>
              ) : null}
            </div>
            <div className="site-menu-cta">
              <p>{signedIn ? "Your notebook is ready." : "Have something worth keeping?"}</p>
              <Link className="menu-write-link" href={signedIn ? "/dashboard" : "/sign-up"} onClick={closeMenu}>
                {signedIn ? "Open your studio" : "Become a writer"} <span aria-hidden="true">↗</span>
              </Link>
            </div>
            <section className="site-menu-tools" aria-label="Find Fieldnotes online">
              <SocialLinks placement="menu" />
            </section>
          </nav>
        ) : null}
      </header>
      {menuOpen ? (
        <button className="menu-dismiss" type="button" aria-label="Close navigation menu" onClick={closeMenu} />
      ) : null}
    </>
  );
}
