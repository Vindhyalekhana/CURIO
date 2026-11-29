import type { ResolvedMetadata } from "../types";

/**
 * Checks if a given URL belongs to Google Books
 */
export function isGoogleBooksUrl(url: URL): boolean {
  const host = url.hostname.toLowerCase();
  return (
    host === "books.google.com" ||
    host.startsWith("books.google.") ||
    (host.includes("google.") && url.pathname.startsWith("/books"))
  );
}

/**
 * Extracts Google Books volume ID or ISBN from URL parameters
 */
export function extractGoogleBooksIdentifier(url: URL): { id?: string; isbn?: string } {
  // Check 'id' query parameter: ?id=...
  if (url.searchParams.has("id")) {
    const id = url.searchParams.get("id");
    if (id && id.trim()) {
      return { id: id.trim() };
    }
  }

  // Check 'isbn' parameter: ?isbn=...
  if (url.searchParams.has("isbn")) {
    const isbn = url.searchParams.get("isbn");
    if (isbn && isbn.trim()) {
      return { isbn: isbn.trim() };
    }
  }

  // Check path segments: /books/about/.../<id>
  const parts = url.pathname.split("/").filter(Boolean);
  const aboutIdx = parts.indexOf("about");
  if (aboutIdx !== -1 && parts[aboutIdx + 2]) {
    return { id: parts[aboutIdx + 2] };
  }

  return {};
}

/**
 * Fetches book metadata via public Google Books API
 */
export async function resolveGoogleBooksMetadata(url: URL): Promise<ResolvedMetadata> {
  const { id, isbn } = extractGoogleBooksIdentifier(url);

  const apiKeyParam = process.env.GOOGLE_BOOKS_API_KEY
    ? `&key=${encodeURIComponent(process.env.GOOGLE_BOOKS_API_KEY)}`
    : "";

  let apiUrl = "";
  if (id) {
    apiUrl = `https://www.googleapis.com/books/v1/volumes/${encodeURIComponent(id)}?${apiKeyParam ? apiKeyParam.slice(1) : ""}`;
  } else if (isbn) {
    apiUrl = `https://www.googleapis.com/books/v1/volumes?q=isbn:${encodeURIComponent(isbn)}${apiKeyParam}`;
  } else {
    // Fallback: search query parameter 'q'
    const q = url.searchParams.get("q");
    if (q) {
      apiUrl = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(q)}${apiKeyParam}`;
    }
  }

  const canonicalUrl = url.toString();

  if (!apiUrl) {
    return {
      title: "Google Books Volume",
      creator: "Author Unknown",
      genres: ["Literature"],
      sourceUrl: canonicalUrl,
      sourceProvider: "google_books",
      domain: "books.google.com",
      detectedType: "book",
    };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5000);

  try {
    const res = await fetch(apiUrl, {
      signal: controller.signal,
      headers: {
        "User-Agent": "CURIO-Metadata-Resolver/1.0",
        Accept: "application/json",
      },
    });

    clearTimeout(timeoutId);

    if (!res.ok) {
      throw new Error(`Google Books API returned HTTP ${res.status}`);
    }

    const json = await res.json();
    const item = json.volumeInfo ? json : json.items?.[0];
    const volumeInfo = item?.volumeInfo;

    if (!volumeInfo) {
      return {
        title: "Google Books Volume",
        creator: "Author Unknown",
        genres: ["Literature"],
        sourceUrl: canonicalUrl,
        sourceProvider: "google_books",
        externalId: id || isbn || undefined,
        domain: "books.google.com",
        detectedType: "book",
      };
    }

    // Publication year
    let releaseYear: number | undefined;
    if (volumeInfo.publishedDate) {
      const match = volumeInfo.publishedDate.match(/\b(\d{4})\b/);
      if (match) {
        releaseYear = parseInt(match[1], 10);
      }
    }

    // High quality cover URL with https protocol
    let coverUrl: string | undefined;
    if (volumeInfo.imageLinks) {
      const raw =
        volumeInfo.imageLinks.extraLarge ||
        volumeInfo.imageLinks.large ||
        volumeInfo.imageLinks.medium ||
        volumeInfo.imageLinks.thumbnail ||
        volumeInfo.imageLinks.smallThumbnail;
      if (raw) {
        coverUrl = raw.replace(/^http:\/\//i, "https://");
      }
    }

    const fullTitle = volumeInfo.subtitle
      ? `${volumeInfo.title}: ${volumeInfo.subtitle}`
      : volumeInfo.title || "Untitled Book";

    const creator =
      Array.isArray(volumeInfo.authors) && volumeInfo.authors.length > 0
        ? volumeInfo.authors.join(", ")
        : volumeInfo.publisher || "Author Unknown";

    return {
      title: fullTitle,
      creator,
      releaseYear,
      description: volumeInfo.description || undefined,
      coverUrl,
      genres: Array.isArray(volumeInfo.categories) && volumeInfo.categories.length > 0
        ? volumeInfo.categories
        : ["Literature"],
      sourceUrl: canonicalUrl,
      sourceProvider: "google_books",
      externalId: item.id || id || isbn || undefined,
      domain: "books.google.com",
      detectedType: "book",
    };
  } catch {
    clearTimeout(timeoutId);

    return {
      title: "Google Books Volume",
      creator: "Author Unknown",
      genres: ["Literature"],
      sourceUrl: canonicalUrl,
      sourceProvider: "google_books",
      externalId: id || isbn || undefined,
      domain: "books.google.com",
      detectedType: "book",
    };
  }
}
