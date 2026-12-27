"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { SocialLinks } from "@/components/social-links";
import { Wordmark } from "@/components/brand";
import { createClient } from "@/lib/supabase/client";

function ShareQuire() {
  const [message, setMessage] = useState("");

  async function copyLink(url: string) {
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(url);
        return;
      } catch (error) {
        console.warn("Clipboard API failed; trying the browser copy fallback.", error);
      }
    }

    const fallback = document.createElement("textarea");
    fallback.value = url;
    fallback.setAttribute("readonly", "");
    fallback.style.position = "fixed";
    fallback.style.opacity = "0";
    document.body.append(fallback);
    fallback.select();
    const copied = document.execCommand("copy");
    fallback.remove();
    if (copied) return;

    throw new Error("Clipboard access is unavailable in this browser.");
  }

  async function share() {
    setMessage("");
    const url = new URL("/", window.location.href).toString();
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Quire",
          text: "Essays, poems and letters worth keeping.",
          url,
        });
        setMessage("Quire shared.");
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }

    try {
      await copyLink(url);
      setMessage("Link copied. Share Quire with a friend.");
    } catch (error) {
      console.error("Could not share or copy the Quire link.", error);
      setMessage("Sharing isn’t available here. Copy the site address from your browser.");
    }
  }

  return (
    <div className="footer-share">
      <button type="button" onClick={() => void share()}>
        Share Quire <span aria-hidden="true">↗</span>
      </button>
      <span className="footer-share-message" role="status" aria-live="polite">
        {message}
      </span>
    </div>
  );
}

export function SiteFooter() {
  const [signedIn, setSignedIn] = useState(false);

  // Signed-in readers write and read inside their studio, so the marketing
  // footer steps out of the way for them.
  useEffect(() => {
    try {
      const supabase = createClient();
      void supabase.auth.getSession().then(({ data }) => {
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

  if (signedIn) return null;

  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand">
          <Link className="wordmark" href="/" aria-label="Quire home">
            <Wordmark markSize={24} />
          </Link>
          <p>Essays, poems and letters worth keeping.</p>
          <p>Written slowly. Read whenever you like.</p>
          <p className="footer-origin">
            A Nigerian startup created by Martins Odeshina, a 200-level student
            at the University of Jos.
          </p>
          <SocialLinks />
        </div>

        <div className="footer-navigation">
          <nav className="footer-column" aria-label="Explore Quire">
            <h2>Read</h2>
            <Link href="/#notes">Latest writing</Link>
            <Link href="/#writers">Meet the writers</Link>
            <Link href="/#about">About the publication</Link>
          </nav>
          <nav className="footer-column" aria-label="Your Quire account">
            <h2>Take part</h2>
            <Link href="/sign-up">Start writing</Link>
            <Link href="/sign-in">Sign in</Link>
            <Link href="/messages">Your messages</Link>
          </nav>
          <nav className="footer-column" aria-label="More from Quire">
            <h2>More</h2>
            <Link href="/terms">Terms of service</Link>
            <Link href="/privacy">Privacy</Link>
          </nav>
        </div>

        <div className="footer-contact">
          <p>Pass a good story along</p>
          <ShareQuire />
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} Quire</span>
        <nav className="footer-legal" aria-label="Legal">
          <Link href="/terms">Terms</Link>
          <Link href="/privacy">Privacy</Link>
        </nav>
        <span>Essays, poems, letters and everything in between.</span>
      </div>
    </footer>
  );
}
