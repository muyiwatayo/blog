"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { PostCard } from "@/components/post-card";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { LogoMark } from "@/components/brand";
import { coverPhotoFor } from "@/lib/cover-photos";
import { useSavedNotes } from "@/hooks/use-saved-notes";
import { createClient } from "@/lib/supabase/client";
import { demoPosts } from "@/lib/demo-posts";
import { POST_TYPES, type Post, type Profile, formatDate, isFreshNote } from "@/lib/types";

type Writer = Profile & { postCount: number };

export function HomePage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [writers, setWriters] = useState<Writer[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All notes");
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const { savedIds, toggleSaved: updateSaved } = useSavedNotes();

  useEffect(() => {
    let active = true;

    async function loadContent() {
      try {
        const supabase = createClient();
        const [userResult, postsResult, profilesResult] = await Promise.all([
          supabase.auth.getSession(),
          supabase
            .from("posts")
            .select("*")
            .eq("status", "published")
            .order("published_at", { ascending: false }),
          supabase.from("profiles").select("*").order("created_at", { ascending: false }).limit(60),
        ]);
        if (userResult.error) throw userResult.error;
        if (postsResult.error) throw postsResult.error;
        if (profilesResult.error) throw profilesResult.error;
        const userId = userResult.data.session?.user.id || null;

        const loadedPosts = (postsResult.data || []) as Post[];
        const loadedProfiles = (profilesResult.data || []) as Profile[];
        const counts = loadedPosts.reduce<Record<string, number>>((acc, post) => {
          acc[post.author_id] = (acc[post.author_id] || 0) + 1;
          return acc;
        }, {});

        if (active) {
          setPosts(loadedPosts);
          setWriters(
            loadedProfiles.map((profile) => ({
              ...profile,
              postCount: counts[profile.id] || 0,
            })),
          );
          setCurrentUserId(userId);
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
            <LogoMark className="hero-mark" size={46} />
            <h1>
              Quire
              <svg
                className="hero-underline"
                viewBox="0 0 340 22"
                fill="none"
                aria-hidden="true"
                focusable="false"
              >
                <path
                  pathLength={1}
                  d="M7 14C64 6 128 18 196 10s94-6 137 3"
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </svg>
            </h1>
            <p className="hero-intro">Essays, poems and letters worth keeping.</p>
            <div className="hero-actions">
              <a className="home-primary-link" href="#notes">
                Start reading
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
        </section>

        <div className="retro-ticker" aria-hidden="true">
          <div className="retro-ticker-track">
            <span>Quire — essays, poems and letters worth keeping</span>
            <span>Written slowly, read whenever you like</span>
            <span>A Nigerian startup · University of Jos</span>
            <span>Quire — essays, poems and letters worth keeping</span>
            <span>Written slowly, read whenever you like</span>
            <span>A Nigerian startup · University of Jos</span>
          </div>
        </div>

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

        <section className="about-section" id="about">
          <div className="about-mark" aria-hidden="true">
            ✳
          </div>
          <div>
            <h2>A little more room to think.</h2>
          </div>
          <p>
            A Nigerian startup created by Martins Odeshina, a 200-level student
            at the University of Jos.
          </p>
        </section>

        <section className="writers-section" id="writers">
          <div className="writers-section-head">
            <div>
              <h2>Meet the writers</h2>
            </div>
            <Link className="text-link" href="/sign-up">
              Join and start writing <span aria-hidden="true">↗</span>
            </Link>
          </div>
          {loading ? (
            <p className="writers-empty">Finding the writers…</p>
          ) : loadError ? (
            <p className="writers-empty">Writer profiles will appear when the live library is connected.</p>
          ) : writers.length ? (
            <div className="writers-grid">
              {writers.filter((writer) => writer.id !== currentUserId).map((writer) => {
                const name = writer.display_name || "Writer";
                return (
                  <article className="writer-card" key={writer.id}>
                    <div className="writer-card-top">
                      <div className="writer-avatar" aria-hidden="true">
                        {writer.avatar_url ? (
                          <Image
                            src={writer.avatar_url}
                            alt=""
                            width={48}
                            height={48}
                            unoptimized
                          />
                        ) : (
                          name.slice(0, 1).toUpperCase()
                        )}
                      </div>
                      <div>
                        <h3 className="writer-card-name">{name}</h3>
                        <p className="writer-card-meta">
                          {writer.postCount} {writer.postCount === 1 ? "note" : "notes"}
                        </p>
                      </div>
                    </div>
                    <p className="writer-card-bio">
                      {writer.bio || "A Quire writer making room for good ideas."}
                    </p>
                    <div className="writer-card-footer">
                      <Link href={`/writers/${writer.id}`}>Read their notes ↗</Link>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <p className="writers-empty">
              Writer profiles will appear here as people join the publication.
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
