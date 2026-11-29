import type { ResolveMetadataResponse } from "../types";
import { validateAndSanitizeUrl, verifyHostSafe } from "./ssrfGuard";
import { isYouTubeUrl, resolveYouTubeMetadata } from "../providers/youtubeProvider";
import { isGoogleBooksUrl, resolveGoogleBooksMetadata } from "../providers/googleBooksProvider";
import { resolveGenericUrl } from "../providers/genericProvider";

/**
 * Universal metadata resolver for user-supplied URLs
 */
export async function resolveMetadata(rawUrl: string): Promise<ResolveMetadataResponse> {
  const sanitized = validateAndSanitizeUrl(rawUrl);
  if (!sanitized.valid || !sanitized.url) {
    return {
      success: false,
      provider: "generic",
      detectedType: "book",
      metadata: {
        title: "",
        creator: "",
        genres: [],
        sourceUrl: rawUrl || "",
        sourceProvider: "generic",
        domain: "",
        detectedType: "book",
      },
      isGenericFallback: true,
      error: sanitized.error || "Invalid URL provided.",
    };
  }

  const url = sanitized.url;

  // 1. YouTube Adapter
  if (isYouTubeUrl(url)) {
    const hostCheck = await verifyHostSafe(url.hostname);
    if (!hostCheck.safe) {
      return {
        success: false,
        provider: "youtube",
        detectedType: "movie",
        metadata: resolveGenericUrl(url),
        isGenericFallback: true,
        error: hostCheck.error || "Access to requested host is restricted.",
      };
    }

    try {
      const metadata = await resolveYouTubeMetadata(url);
      return {
        success: true,
        provider: "youtube",
        detectedType: "movie",
        metadata,
        isGenericFallback: false,
      };
    } catch {
      return {
        success: true,
        provider: "youtube",
        detectedType: "movie",
        metadata: resolveGenericUrl(url),
        isGenericFallback: true,
        warning: "Could not retrieve live YouTube metadata. You may enter details manually.",
      };
    }
  }

  // 2. Google Books Adapter
  if (isGoogleBooksUrl(url)) {
    const hostCheck = await verifyHostSafe(url.hostname);
    if (!hostCheck.safe) {
      return {
        success: false,
        provider: "google_books",
        detectedType: "book",
        metadata: resolveGenericUrl(url),
        isGenericFallback: true,
        error: hostCheck.error || "Access to requested host is restricted.",
      };
    }

    try {
      const metadata = await resolveGoogleBooksMetadata(url);
      return {
        success: true,
        provider: "google_books",
        detectedType: "book",
        metadata,
        isGenericFallback: false,
      };
    } catch {
      return {
        success: true,
        provider: "google_books",
        detectedType: "book",
        metadata: resolveGenericUrl(url),
        isGenericFallback: true,
        warning: "Could not retrieve live Google Books metadata. You may enter details manually.",
      };
    }
  }

  // 3. Generic URL Fallback (Safe In-Memory Extraction, Zero Blind Scraping)
  const metadata = resolveGenericUrl(url);
  return {
    success: true,
    provider: "generic",
    detectedType: metadata.detectedType,
    metadata,
    isGenericFallback: true,
    warning: `Metadata could not be automatically extracted from ${metadata.domain}. Please review and enter details manually.`,
  };
}
