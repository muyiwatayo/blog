"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type LatestNote = {
  id: string;
  title: string;
  author: string;
};

/** How often we check for a note published while the reader is here. */
const POLL_INTERVAL_MS = 60_000;
/** How long the toast stays up before it retires itself. */
const VISIBLE_MS = 15_000;

/**
 * Tells readers a new note went live while they were reading Quire.
 *
 * The first look only records a baseline — loading a page never announces
 * anything. Any later change to the most recent published note raises a
 * dismissible toast that links straight to it, announced through a
 * permanently mounted aria-live region so screen readers pick it up.
 */
export function NewNoteToast() {
  const pathname = usePathname();
  const [note, setNote] = useState<LatestNote | null>(null);
  const baselineId = useRef<string | null>(null);
  const pathnameRef = useRef(pathname);
  const hideTimer = useRef<number | null>(null);
  const warnedRef = useRef(false);

  pathnameRef.current = pathname;

  function hideToast() {
    if (hideTimer.current !== null) {
      window.clearTimeout(hideTimer.current);
      hideTimer.current = null;
    }
    setNote(null);
  }

  useEffect(() => {
    let active = true;

    async function checkForNewNote() {
      try {
        const supabase = createClient();
        const { data, error } = await supabase
          .from("posts")
          .select("id, title, author")
          .eq("status", "published")
          .order("published_at", { ascending: false })
          .limit(1)
          .maybeSingle();
        if (!active || error || !data) return;

        const latest = data as LatestNote;
        if (baselineId.current === null) {
          baselineId.current = latest.id;
          return;
        }
        if (latest.id === baselineId.current) return;

        baselineId.current = latest.id;
        // Never interrupt someone who is already reading the note.
        if (pathnameRef.current === `/notes/${latest.id}`) return;

        setNote(latest);
        if (hideTimer.current !== null) window.clearTimeout(hideTimer.current);
        hideTimer.current = window.setTimeout(() => {
          if (active) setNote(null);
          hideTimer.current = null;
        }, VISIBLE_MS);
      } catch (error) {
        // Supabase is unconfigured in local development; warn once, not every minute.
        if (!warnedRef.current) {
          warnedRef.current = true;
          console.error("Could not check for a new note.", error);
        }
      }
    }

    void checkForNewNote();
    const timer = window.setInterval(() => void checkForNewNote(), POLL_INTERVAL_MS);

    return () => {
      active = false;
      window.clearInterval(timer);
      if (hideTimer.current !== null) {
        window.clearTimeout(hideTimer.current);
        hideTimer.current = null;
      }
    };
  }, []);

  const onItsPage = note !== null && pathname === `/notes/${note.id}`;

  return (
    <div className="new-note-toast-region" role="status" aria-live="polite">
      {note && !onItsPage ? (
        <div className="new-note-toast">
          <div className="new-note-toast-copy">
            <span className="new-note-toast-label">New note</span>
            <Link className="new-note-toast-link" href={`/notes/${note.id}`} onClick={hideToast}>
              {note.title}
            </Link>
            <span className="new-note-toast-byline">by {note.author}</span>
          </div>
          <button
            type="button"
            className="new-note-toast-close"
            aria-label="Dismiss the new note notification"
            onClick={hideToast}
          >
            ×
          </button>
        </div>
      ) : null}
    </div>
  );
}
