/**
 * Real photography used when a post has no uploaded cover, so the feed never
 * falls back to a grey box or generated artwork. All images live in
 * /public/photos and are licensed for commercial use (StockSnap / Wikimedia).
 */

const photos = {
  essay: "/photos/cover-essay.jpg",
  poem: "/photos/cover-poem.jpg",
  letter: "/photos/cover-letter.jpg",
  story: "/photos/cover-story.jpg",
  birthday: "/photos/cover-birthday.jpg",
  journal: "/photos/alt-journal.jpg",
  pen: "/photos/alt-pen.jpg",
  book: "/photos/alt-book.jpg",
} as const;

type PhotoKey = keyof typeof photos;

const byType: Record<string, PhotoKey[]> = {
  Essay: ["essay", "book"],
  Poem: ["poem", "journal"],
  Letter: ["letter", "pen"],
  Story: ["story", "journal"],
  "Birthday special": ["birthday", "journal"],
};

const fallback: PhotoKey[] = ["journal", "book", "pen"];

/**
 * Picks a photo deterministically from the post type, alternating between two
 * candidates by title so neighbouring cards in a feed do not all look alike.
 */
export function coverPhotoFor(type?: string | null, seed?: string | null): string {
  const candidates = (type && byType[type]) || fallback;
  const source = `${type || ""}${seed || ""}`;
  let hash = 0;
  for (let index = 0; index < source.length; index += 1) {
    hash = (hash * 31 + source.charCodeAt(index)) >>> 0;
  }
  return photos[candidates[hash % candidates.length]];
}
