import type { ResolvedMetadata } from "../types";

/**
 * Derives a human-readable title hint from URL path segments
 */
function deriveTitleHintFromUrl(url: URL): string {
  const parts = url.pathname.split("/").filter(Boolean);
  if (parts.length === 0) {
    return url.hostname;
  }

  // Get the last substantive slug
  let slug = parts[parts.length - 1];
  if (slug.length < 3 && parts.length > 1) {
    slug = parts[parts.length - 2];
  }

  // Clean common extensions and query artifacts
  slug = slug.replace(/\.(html|htm|php|asp)$/i, "");

  // If slug has hyphens or underscores, split and capitalize words
  if (slug.includes("-") || slug.includes("_")) {
    const words = slug
      .split(/[-_]+/)
      .filter((w) => w.length > 0)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());

    if (words.length > 0) {
      return words.join(" ");
    }
  }

  return slug || url.hostname;
}

/**
 * Infers media type from domain and path conventions
 */
function inferMediaType(url: URL): "book" | "movie" {
  const host = url.hostname.toLowerCase();
  const path = url.pathname.toLowerCase();

  // Cinematic / video domains
  if (
    host.includes("imdb.com") ||
    host.includes("letterboxd.com") ||
    host.includes("rottentomatoes.com") ||
    host.includes("themoviedb.org") ||
    host.includes("tmdb.org") ||
    host.includes("vimeo.com") ||
    host.includes("netflix.com") ||
    path.includes("/movie/") ||
    path.includes("/film/") ||
    path.includes("/title/")
  ) {
    return "movie";
  }

  // Book / literary domains
  if (
    host.includes("goodreads.com") ||
    host.includes("openlibrary.org") ||
    host.includes("librarything.com") ||
    host.includes("barnesandnoble.com") ||
    host.includes("storygraph.com") ||
    path.includes("/book/") ||
    path.includes("/works/")
  ) {
    return "book";
  }

  // Default to book
  return "book";
}

/**
 * Constructs a fallback metadata descriptor for unsupported URLs
 */
export function resolveGenericUrl(url: URL): ResolvedMetadata {
  const detectedType = inferMediaType(url);
  const titleHint = deriveTitleHintFromUrl(url);

  return {
    title: titleHint,
    creator: "",
    genres: detectedType === "book" ? ["Literature"] : ["Cinema"],
    sourceUrl: url.toString(),
    sourceProvider: "generic",
    domain: url.hostname.replace(/^www\./i, ""),
    detectedType,
  };
}
