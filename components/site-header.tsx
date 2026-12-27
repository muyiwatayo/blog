"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import { SocialLinks } from "@/components/social-links";
import { LogoMark } from "@/components/brand";
import { InstallAppButton } from "@/components/pwa";

type SiteHeaderProps = { authMode?: "sign-in" | "sign-up" };

export function SiteHeader({ authMode }: SiteHeaderProps = {}) {
  const [signedIn, setSignedIn] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [hasScrolled, setHasScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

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

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    window.location.href = q ? `/?q=${encodeURIComponent(q)}#notes` : "/#notes";
  }

  return (
    <>
      <header className={`site-header${hasScrolled ? " is-scrolled" : ""}`}>
        <div className="header-inner">
          <Link className="wordmark" href="/" aria-label="Quire home" onClick={closeMenu}>
            <LogoMark className="wordmark-home-icon" size={26} />
            <span className="wordmark-label">
              Quire<span className="wordmark-dot">.</span>
            </span>
          </Link>

          <form
            className={`header-search${searchOpen ? " is-open" : ""}`}
            role="search"
            onSubmit={submitSearch}
          >
            <svg
              className="header-search-icon"
              viewBox="0 0 24 24"
              width="16"
              height="16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              type="search"
              placeholder="Search"
              aria-label="Search notes"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />
          </form>

          <nav className="header-nav" aria-label="Sections">
            <Link href="/#notes">Latest</Link>
          </nav>

          <div className="header-actions">
            <button
              className="header-search-toggle"
              type="button"
              aria-label="Search"
              aria-expanded={searchOpen}
              onClick={() => setSearchOpen((open) => !open)}
            >
              <svg
                viewBox="0 0 24 24"
                width="22"
                height="22"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
            </button>
            <Link
              className="account-trigger"
              href={signedIn ? "/dashboard" : authMode === "sign-in" ? "/sign-up" : "/sign-in"}
            >
              {signedIn ? "Your studio" : authMode === "sign-in" ? "Create account" : "Sign in"}
            </Link>
            {!authMode ? (
              <Link className="header-write-link" href={signedIn ? "/dashboard?write=1" : "/sign-up"}>
                Write
              </Link>
            ) : null}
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
          </div>
        </div>

        {menuOpen ? (
          <nav className="site-menu" id="site-menu" aria-label="Main navigation">
            <div className="site-menu-intro">
              <p>Good words. Good company. Room to breathe.</p>
            </div>
            <div className="site-menu-links">
              <Link href="/#notes" onClick={closeMenu}><span>Latest writing</span><span aria-hidden="true">↗</span></Link>
              <Link href="/sign-up" onClick={closeMenu}><span>Start writing</span><span aria-hidden="true">↗</span></Link>
              {signedIn ? (
                <>
                  <Link href="/messages" onClick={closeMenu}><span>Your messages</span><span aria-hidden="true">↗</span></Link>
                  <Link href="/dashboard#profile-settings" onClick={closeMenu}><span>Settings</span><span aria-hidden="true">↗</span></Link>
                </>
              ) : null}
              <InstallAppButton />
            </div>
            <div className="site-menu-cta">
              <p>{signedIn ? "Your notebook is ready." : "Have something worth keeping?"}</p>
              <Link className="menu-write-link" href={signedIn ? "/dashboard" : "/sign-up"} onClick={closeMenu}>
                {signedIn ? "Open your studio" : "Become a writer"} <span aria-hidden="true">↗</span>
              </Link>
            </div>
            <section className="site-menu-tools" aria-label="Find Quire online">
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
