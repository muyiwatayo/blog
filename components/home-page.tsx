"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { PostCard } from "@/components/post-card";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { coverPhotoFor } from "@/lib/cover-photos";
import { useSavedNotes } from "@/hooks/use-saved-notes";
import { createClient } from "@/lib/supabase/client";
import { demoPosts } from "@/lib/demo-posts";
import { POST_TYPES, type Post, formatDate, isFreshNote } from "@/lib/types";

export function HomePage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All notes");
  const [notice, setNotice] = useState("");
  const { savedIds, toggleSaved: updateSaved } = useSavedNotes();

  // Header search lands on /?q=…#notes — carry the term into the library
  // filter so the results are already narrowed when the page opens.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("q");
    if (q) setQuery(q);
  }, []);

  useEffect(() => {
    let active = true;

    async function loadContent() {
      try {
        const supabase = createClient();
        const [userResult, postsResult] = await Promise.all([
          supabase.auth.getSession(),
          supabase
            .from("posts")
            .select("*")
            .eq("status", "published")
            .order("published_at", { ascending: false }),
        ]);
        if (userResult.error) throw userResult.error;
        if (postsResult.error) throw postsResult.error;

        const loadedPosts = (postsResult.data || []) as Post[];

        if (active) {
          setPosts(loadedPosts);
        }
      } catch (error) {
        if (active) {
          setLoadError(
            error instanceof Error ? error.message : "The library could not be loaded.",
          );
          setPosts(demoPosts);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadContent();
    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(
    () => [...new Set(posts.map((post) => post.category).filter(Boolean))],
    [posts],
  );
  const visiblePosts = useMemo(() => {
    const search = query.trim().toLocaleLowerCase();
    return posts.filter((post) => {
      const matchesFilter =
        filter === "All notes" || post.category === filter || post.post_type === filter;
      const matchesSearch =
        !search ||
        `${post.title} ${post.excerpt} ${post.author} ${post.post_type}`
          .toLocaleLowerCase()
          .includes(search);
      return matchesFilter && matchesSearch;
    });
  }, [filter, posts, query]);
  const featured = posts.find((post) => post.is_featured) || posts[0];
  const libraryPosts = visiblePosts.filter((post) => post.id !== featured?.id);

  function toggleSaved(id: string) {
    try {
      updateSaved(id);
    } catch (error) {
      console.error("Could not save this note in your browser.", error);
      setNotice("This browser could not save the note. Check its storage settings.");
    }
  }

  return (
    <div className="app-shell home-shell">
      <SiteHeader />
      <main id="top">
        <section className="hero-section">
          <div className="hero-copy">
            <h1>
              Essays, poems and letters <em>worth keeping</em>.
            </h1>
            <p className="hero-intro">Written slowly. Read whenever you like.</p>
            <div className="hero-actions">
              <a className="home-primary-link" href="#notes">
                Start reading <span aria-hidden="true">→</span>
              </a>
              <Link className="home-secondary-link" href="/sign-up">
                Write with us
              </Link>
            </div>
          </div>
          <div className="hero-art" aria-hidden="true">
            <Image
              fill
              unoptimized
              priority
              className="hero-photo"
              sizes="(max-width: 900px) 100vw, 1080px"
              src="/photos/hero.jpg"
              alt=""
            />
            <Image
              fill
              unoptimized
              className="hero-photo"
              sizes="(max-width: 900px) 100vw, 1080px"
              src="/photos/cover-letter.jpg"
              alt=""
            />
            <Image
              fill
              unoptimized
              className="hero-photo"
              sizes="(max-width: 900px) 100vw, 1080px"
              src="/photos/alt-pen.jpg"
              alt=""
            />
            <Image
              fill
              unoptimized
              className="hero-photo"
              sizes="(max-width: 900px) 100vw, 1080px"
              src="/photos/alt-book.jpg"
              alt=""
            />
          </div>
          <div className="hero-dots" aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
          </div>
        </section>

        <section className="featured-section" id="notes">
          <div className="section-heading">
            <h2>{loadError ? "Sample writing · offline preview" : "Featured"}</h2>
          </div>
          {loading ? (
            <div className="content-state" role="status">
              Gathering the latest notes…
            </div>
          ) : featured ? (
            <article className="featured-card">
              <Link
                className="featured-image"
                href={`/notes/${featured.id}`}
                aria-label={`Read ${featured.title}`}
              >
                {featured.image ? (
                  <Image
                    fill
                    unoptimized
                    loading="eager"
                    sizes="(max-width: 700px) 100vw, 55vw"
                    src={featured.image}
                    alt={`Cover for ${featured.title}`}
                  />
                ) : (
                  <Image
                    fill
                    unoptimized
                    loading="eager"
                    className="featured-cover-art"
                    sizes="(max-width: 700px) 100vw, 55vw"
                    src={coverPhotoFor(featured.post_type, featured.title)}
                    alt={`Cover for ${featured.title}`}
                  />
                )}
                {isFreshNote(featured.published_at || featured.created_at) ? (
                  <span className="new-flag">New</span>
                ) : null}
                <span className="image-label">{featured.post_type} / Quire</span>
              </Link>
              <div className="featured-content">
                <p className="post-meta">
                  {featured.post_type} <span /> {featured.category} <span />{" "}
                  {featured.read_time} min read
                </p>
                <Link className="featured-title-link" href={`/notes/${featured.id}`}>
                  <h2>{featured.title}</h2>
                </Link>
                <p>{featured.excerpt}</p>
                <div className="post-footer">
                  <span>
                    By{" "}
                    {featured.author_id ? (
                      <Link className="author-link" href={`/writers/${featured.author_id}`}>
                        {featured.author}
                      </Link>
                    ) : (
                      featured.author
                    )}{" "}
                    · {formatDate(featured.published_at || featured.created_at)}
                  </span>
                  <button
                    className={`save-button${savedIds.includes(featured.id) ? " saved" : ""}`}
                    type="button"
                    aria-pressed={savedIds.includes(featured.id)}
                    onClick={() => toggleSaved(featured.id)}
                  >
                    {savedIds.includes(featured.id) ? "Saved" : "Save note"}
                  </button>
                </div>
              </div>
            </article>
          ) : (
            <div className="content-state">
              <strong>The first note is still waiting to be written.</strong>
              <span>
                Start a story, letter, poem or birthday special in your writer studio.
              </span>
              <Link className="text-link" href="/sign-up">
                Become a writer <span aria-hidden="true">↗</span>
              </Link>
            </div>
          )}
        </section>

        <section className="library-section">
          <div className="library-top">
            <div>
              <h2>Latest notes</h2>
            </div>
            {loadError ? (
              <p className="connection-notice" role="status">
                Showing clearly marked sample notes because the live library could not
                be reached. Check the Supabase connection and refresh to load live
                stories.
              </p>
            ) : null}
            <label className="search-box">
              <span aria-hidden="true">⌕</span>
              <span className="sr-only">Search notes</span>
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search notes"
                type="search"
              />
            </label>
          </div>
          <div className="category-row" aria-label="Filter the library">
            {["All notes", ...categories, ...POST_TYPES].map((item) => (
              <button
                className={`category${filter === item ? " active" : ""}`}
                key={item}
                type="button"
                aria-pressed={filter === item}
                onClick={() => setFilter(item)}
              >
                {item}
              </button>
            ))}
          </div>
          {loading ? (
            <div className="content-state" role="status">
              Loading the library…
            </div>
          ) : libraryPosts.length ? (
            <div className="post-grid">
              {libraryPosts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  saved={savedIds.includes(post.id)}
                  onSave={toggleSaved}
                />
              ))}
            </div>
          ) : (
            <p className="empty-state">
              {query || filter !== "All notes"
                ? "No notes match that search. Try another phrase or format."
                : "There are no other notes in the library yet."}
            </p>
          )}
        </section>

      </main>
      <SiteFooter />
      {notice ? (
        <div className="data-notice" role="status">
          {notice}
          <button type="button" onClick={() => setNotice("")} aria-label="Dismiss message">
            ×
          </button>
        </div>
      ) : null}
    </div>
  );
}
