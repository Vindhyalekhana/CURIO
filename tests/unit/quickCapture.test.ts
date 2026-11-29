import { describe, it, expect, beforeEach } from "vitest";
import {
  validateAndSanitizeUrl,
  isPrivateOrReservedIp,
  verifyHostSafe,
} from "@/features/capture/services/ssrfGuard";
import {
  isYouTubeUrl,
  extractYouTubeVideoId,
  resolveYouTubeMetadata,
} from "@/features/capture/providers/youtubeProvider";
import {
  isGoogleBooksUrl,
  extractGoogleBooksIdentifier,
  resolveGoogleBooksMetadata,
} from "@/features/capture/providers/googleBooksProvider";
import { resolveGenericUrl } from "@/features/capture/providers/genericProvider";
import { resolveMetadata } from "@/features/capture/services/metadataResolver";
import { mediaRepository } from "@/db/repositories/mediaRepository";
import { db } from "@/db/database";
import { validateBackupEnvelope } from "@/features/backup/schema";
import { backupService } from "@/features/backup/backupService";

describe("M7 Quick Capture — Unit & Integration Suite", () => {
  beforeEach(async () => {
    await db.mediaItems.clear();
    await db.libraryEntries.clear();
    await db.reflections.clear();
    await db.progressEvents.clear();
    await db.collections.clear();
    await db.collectionItems.clear();
  });

  describe("SSRF Guard & URL Sanitization", () => {
    it("rejects empty, non-string, or oversized URLs", () => {
      expect(validateAndSanitizeUrl("").valid).toBe(false);
      expect(validateAndSanitizeUrl("   ").valid).toBe(false);
      expect(validateAndSanitizeUrl("https://example.com/" + "a".repeat(2050)).valid).toBe(false);
    });

    it("rejects non-HTTP protocols (javascript:, file:, data:, ftp:)", () => {
      expect(validateAndSanitizeUrl("javascript:alert(document.cookie)").valid).toBe(false);
      expect(validateAndSanitizeUrl("file:///etc/passwd").valid).toBe(false);
      expect(validateAndSanitizeUrl("data:text/html,<script>alert(1)</script>").valid).toBe(false);
      expect(validateAndSanitizeUrl("ftp://ftp.example.com/file.txt").valid).toBe(false);
    });

    it("accepts valid HTTP and HTTPS URLs", () => {
      const res = validateAndSanitizeUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ");
      expect(res.valid).toBe(true);
      expect(res.url?.hostname).toBe("www.youtube.com");
    });

    it("identifies private and reserved IPv4 and IPv6 addresses", () => {
      // Loopback
      expect(isPrivateOrReservedIp("127.0.0.1")).toBe(true);
      expect(isPrivateOrReservedIp("127.255.0.1")).toBe(true);
      expect(isPrivateOrReservedIp("::1")).toBe(true);

      // RFC 1918 Private
      expect(isPrivateOrReservedIp("10.0.0.1")).toBe(true);
      expect(isPrivateOrReservedIp("172.16.0.1")).toBe(true);
      expect(isPrivateOrReservedIp("172.31.255.255")).toBe(true);
      expect(isPrivateOrReservedIp("192.168.1.1")).toBe(true);

      // Link local & Carrier NAT
      expect(isPrivateOrReservedIp("169.254.1.1")).toBe(true);
      expect(isPrivateOrReservedIp("100.64.0.1")).toBe(true);

      // Public IPs and Domain Names must be false
      expect(isPrivateOrReservedIp("8.8.8.8")).toBe(false);
      expect(isPrivateOrReservedIp("142.250.190.46")).toBe(false);
      expect(isPrivateOrReservedIp("youtube.com")).toBe(false);
      expect(isPrivateOrReservedIp("books.google.com")).toBe(false);
    });

    it("rejects local or private hostnames directly in validateAndSanitizeUrl", () => {
      expect(validateAndSanitizeUrl("http://localhost:3000/").valid).toBe(false);
      expect(validateAndSanitizeUrl("http://app.localhost/").valid).toBe(false);
      expect(validateAndSanitizeUrl("http://server.local/").valid).toBe(false);
      expect(validateAndSanitizeUrl("http://internal.arpa/").valid).toBe(false);
      expect(validateAndSanitizeUrl("http://127.0.0.1:8080/secret").valid).toBe(false);
      expect(validateAndSanitizeUrl("http://192.168.0.1/admin").valid).toBe(false);
    });
  });

  describe("YouTube Provider Adapter", () => {
    it("recognizes various YouTube URL patterns", () => {
      expect(isYouTubeUrl(new URL("https://www.youtube.com/watch?v=dQw4w9WgXcQ"))).toBe(true);
      expect(isYouTubeUrl(new URL("https://youtu.be/dQw4w9WgXcQ"))).toBe(true);
      expect(isYouTubeUrl(new URL("https://m.youtube.com/shorts/dQw4w9WgXcQ"))).toBe(true);
      expect(isYouTubeUrl(new URL("https://youtube.com/embed/dQw4w9WgXcQ"))).toBe(true);
      expect(isYouTubeUrl(new URL("https://vimeo.com/123456"))).toBe(false);
    });

    it("extracts 11-char video ID from different YouTube URL formats", () => {
      expect(extractYouTubeVideoId(new URL("https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=10s"))).toBe("dQw4w9WgXcQ");
      expect(extractYouTubeVideoId(new URL("https://youtu.be/dQw4w9WgXcQ?feature=share"))).toBe("dQw4w9WgXcQ");
      expect(extractYouTubeVideoId(new URL("https://www.youtube.com/shorts/dQw4w9WgXcQ"))).toBe("dQw4w9WgXcQ");
      expect(extractYouTubeVideoId(new URL("https://www.youtube.com/embed/dQw4w9WgXcQ"))).toBe("dQw4w9WgXcQ");
    });

    it("constructs YouTube fallback metadata when oEmbed is unreachable", async () => {
      const url = new URL("https://www.youtube.com/watch?v=INVALID_TEST_ID");
      const meta = await resolveYouTubeMetadata(url);
      expect(meta.detectedType).toBe("movie");
      expect(meta.sourceProvider).toBe("youtube");
      expect(meta.externalId).toBe("INVALID_TEST_ID");
      expect(meta.coverUrl).toContain("INVALID_TEST_ID");
    });
  });

  describe("Google Books Provider Adapter", () => {
    it("recognizes Google Books URLs", () => {
      expect(isGoogleBooksUrl(new URL("https://books.google.com/books?id=zyTCAlFPjgYC"))).toBe(true);
      expect(isGoogleBooksUrl(new URL("https://books.google.co.uk/books?id=zyTCAlFPjgYC"))).toBe(true);
      expect(isGoogleBooksUrl(new URL("https://goodreads.com/book/show/123"))).toBe(false);
    });

    it("extracts volume ID or ISBN from Google Books URL", () => {
      expect(extractGoogleBooksIdentifier(new URL("https://books.google.com/books?id=zyTCAlFPjgYC&printsec=frontcover"))).toEqual({ id: "zyTCAlFPjgYC" });
      expect(extractGoogleBooksIdentifier(new URL("https://books.google.com/books?isbn=9780141439518"))).toEqual({ isbn: "9780141439518" });
    });

    it("constructs graceful Google Books fallback metadata if volume lookup fails or hits quota", async () => {
      const url = new URL("https://books.google.com/books?id=TEST_VOL_ID");
      const meta = await resolveGoogleBooksMetadata(url);
      expect(meta.detectedType).toBe("book");
      expect(meta.sourceProvider).toBe("google_books");
      expect(meta.externalId).toBe("TEST_VOL_ID");
    });
  });

  describe("Generic Provider Adapter", () => {
    it("safely extracts title hints and infers movie type for cinematic domains", () => {
      const imdbUrl = new URL("https://www.imdb.com/title/tt0111161/");
      const imdbMeta = resolveGenericUrl(imdbUrl);
      expect(imdbMeta.detectedType).toBe("movie");
      expect(imdbMeta.domain).toBe("imdb.com");
      expect(imdbMeta.sourceProvider).toBe("generic");

      const letterboxdUrl = new URL("https://letterboxd.com/film/nosferatu-1922/");
      const lbMeta = resolveGenericUrl(letterboxdUrl);
      expect(lbMeta.detectedType).toBe("movie");
      expect(lbMeta.title).toBe("Nosferatu 1922");
    });

    it("safely extracts title hints and infers book type for literary domains", () => {
      const grUrl = new URL("https://www.goodreads.com/book/show/1885.A_Study_in_Scarlet");
      const grMeta = resolveGenericUrl(grUrl);
      expect(grMeta.detectedType).toBe("book");
      expect(grMeta.domain).toBe("goodreads.com");
      expect(grMeta.title).toContain("Study");
    });
  });

  describe("Metadata Resolver Orchestration", () => {
    it("returns error for invalid protocol", async () => {
      const res = await resolveMetadata("javascript:alert(1)");
      expect(res.success).toBe(false);
      expect(res.error).toContain("Invalid protocol");
    });

    it("returns generic fallback for unsupported domains without server-side scraping", async () => {
      const res = await resolveMetadata("https://en.wikipedia.org/wiki/Frankenstein");
      expect(res.success).toBe(true);
      expect(res.isGenericFallback).toBe(true);
      expect(res.provider).toBe("generic");
      expect(res.metadata.domain).toBe("en.wikipedia.org");
      expect(res.metadata.title).toBe("Frankenstein");
    });
  });

  describe("Repository Persistence & Duplicate Detection", () => {
    it("persists sourceUrl, externalId, and metadata attributes on media items", async () => {
      const created = await mediaRepository.createMediaWithEntry({
        type: "movie",
        title: "Metropolis",
        creator: "Fritz Lang",
        releaseYear: 1927,
        status: "want_to_watch",
        sourceUrl: "https://www.youtube.com/watch?v=gdtZv36auv4",
        sourceProvider: "youtube",
        externalId: "gdtZv36auv4",
      });

      expect(created.media.sourceUrl).toBe("https://www.youtube.com/watch?v=gdtZv36auv4");
      expect(created.media.externalId).toBe("gdtZv36auv4");
      expect(created.media.externalProvider).toBe("youtube");

      // Verify retrieval by ID
      const fetched = await mediaRepository.getEnrichedById(created.media.id);
      expect(fetched?.media.sourceUrl).toBe("https://www.youtube.com/watch?v=gdtZv36auv4");
    });

    it("detects existing duplicate items by exact or normalized sourceUrl", async () => {
      await mediaRepository.createMediaWithEntry({
        type: "book",
        title: "Pride and Prejudice",
        creator: "Jane Austen",
        releaseYear: 1813,
        status: "want_to_read",
        sourceUrl: "https://books.google.com/books?id=zyTCAlFPjgYC",
      });

      // Exact match
      const exact = await mediaRepository.findBySourceUrl("https://books.google.com/books?id=zyTCAlFPjgYC");
      expect(exact).toBeDefined();
      expect(exact?.media.title).toBe("Pride and Prejudice");

      // Normalized match with trailing slash
      const withSlash = await mediaRepository.findBySourceUrl("https://books.google.com/books?id=zyTCAlFPjgYC/");
      expect(withSlash).toBeDefined();

      // Non-existent URL returns undefined
      const notFound = await mediaRepository.findBySourceUrl("https://books.google.com/books?id=OTHER_BOOK");
      expect(notFound).toBeUndefined();
    });

    it("detects existing duplicate items by external ID", async () => {
      await mediaRepository.createMediaWithEntry({
        type: "movie",
        title: "Nosferatu",
        creator: "F. W. Murnau",
        releaseYear: 1922,
        status: "completed",
        externalId: "nosferatu-1922-ext",
      });

      const found = await mediaRepository.findByExternalId("nosferatu-1922-ext");
      expect(found).toBeDefined();
      expect(found?.media.title).toBe("Nosferatu");

      expect(await mediaRepository.findByExternalId("non-existent-id")).toBeUndefined();
    });
  });

  describe("Dexie v2 Schema & Backup Compatibility", () => {
    it("confirms Dexie database has loaded schema version 2 or newer with capture indexes", () => {
      expect(db.verno).toBeGreaterThanOrEqual(2);
      expect(db.mediaItems.schema.indexes.some((idx) => idx.name === "sourceUrl")).toBe(true);
      expect(db.mediaItems.schema.indexes.some((idx) => idx.name === "externalId")).toBe(true);
    });

    it("ensures backup export includes M7 media fields and validates cleanly", async () => {
      await mediaRepository.createMediaWithEntry({
        type: "book",
        title: "Dracula",
        creator: "Bram Stoker",
        releaseYear: 1897,
        status: "completed",
        sourceUrl: "https://openlibrary.org/works/OL85892W/Dracula",
        sourceProvider: "generic",
        externalId: "OL85892W",
      });

      const envelope = await backupService.createExportEnvelope();
      expect(envelope.data.mediaItems.length).toBe(1);
      expect(envelope.data.mediaItems[0].sourceUrl).toBe("https://openlibrary.org/works/OL85892W/Dracula");
      expect(envelope.data.mediaItems[0].sourceProvider).toBe("generic");

      const validation = validateBackupEnvelope(envelope);
      expect(validation.valid).toBe(true);
      expect(validation.preview?.counts.booksCount).toBe(1);
    });

    it("ensures legacy v1 backups without sourceUrl validate without errors", async () => {
      const envelope = await backupService.createExportEnvelope();
      const legacyEnvelope = {
        ...envelope,
        schemaVersion: 1,
        data: {
          ...envelope.data,
          mediaItems: [
            {
              id: "legacy-media-1",
              type: "book" as const,
              title: "Frankenstein",
              creator: "Mary Shelley",
              releaseYear: 1818,
              genres: ["Gothic", "Horror"],
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            },
          ],
          libraryEntries: [
            {
              id: "legacy-entry-1",
              mediaId: "legacy-media-1",
              status: "completed" as const,
              progress: 100,
              addedAt: new Date().toISOString(),
            },
          ],
        },
      };

      const result = validateBackupEnvelope(legacyEnvelope);
      expect(result.valid).toBe(true);
      expect(result.preview?.counts.booksCount).toBe(1);
    });
  });
});
