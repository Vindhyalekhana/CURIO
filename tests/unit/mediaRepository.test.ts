import { describe, it, expect, beforeEach } from "vitest";
import { mediaRepository } from "@/db/repositories/mediaRepository";
import { db } from "@/db/database";
import { createMediaSchema } from "@/types/media";

describe("Media Repository & Persistence Tests", () => {
  beforeEach(async () => {
    await db.mediaItems.clear();
    await db.libraryEntries.clear();
  });

  it("validates media input schema correctly", () => {
    const validBook = {
      type: "book" as const,
      title: "The Shadow of the Wind",
      creator: "Carlos Ruiz Zafón",
      genres: ["Gothic Fiction", "Mystery"],
      status: "want_to_read" as const,
      progress: 0,
    };

    const result = createMediaSchema.safeParse(validBook);
    expect(result.success).toBe(true);
  });

  it("rejects invalid media input missing required fields", () => {
    const invalidItem = {
      type: "book" as const,
      title: "",
      creator: "",
      status: "want_to_read" as const,
    };

    const result = createMediaSchema.safeParse(invalidItem);
    expect(result.success).toBe(false);
  });

  it("creates, retrieves, and filters books and movies by type", async () => {
    const book = await mediaRepository.createMediaWithEntry({
      type: "book",
      title: "Frankenstein",
      creator: "Mary Shelley",
      releaseYear: 1818,
      genres: ["Gothic", "Horror"],
      status: "completed",
      progress: 280,
      totalUnits: 280,
      rating: 5,
    });

    const movie = await mediaRepository.createMediaWithEntry({
      type: "movie",
      title: "Nosferatu",
      creator: "F. W. Murnau",
      releaseYear: 1922,
      genres: ["Horror", "Silent"],
      status: "want_to_watch",
      rating: 4,
    });

    const allBooks = await mediaRepository.getByType("book");
    const allMovies = await mediaRepository.getByType("movie");

    expect(allBooks).toHaveLength(1);
    expect(allBooks[0].media.title).toBe("Frankenstein");

    expect(allMovies).toHaveLength(1);
    expect(allMovies[0].media.title).toBe("Nosferatu");
  });

  it("updates media metadata cleanly", async () => {
    const created = await mediaRepository.createMediaWithEntry({
      type: "book",
      title: "Dracula",
      creator: "Bram Stoker",
      status: "want_to_read",
    });

    await mediaRepository.updateMedia(created.media.id, {
      title: "Dracula (Annotated)",
      releaseYear: 1897,
      genres: ["Gothic", "Vampire"],
      description: "Original epistolary gothic masterpiece.",
    });

    const updated = await mediaRepository.getEnrichedById(created.media.id);
    expect(updated).toBeDefined();
    expect(updated?.media.title).toBe("Dracula (Annotated)");
    expect(updated?.media.releaseYear).toBe(1897);
    expect(updated?.media.genres).toContain("Vampire");
  });

  it("updates reading/watching progress and auto-completes when total is reached", async () => {
    const created = await mediaRepository.createMediaWithEntry({
      type: "book",
      title: "The Picture of Dorian Gray",
      creator: "Oscar Wilde",
      status: "in_progress",
      progress: 50,
      totalUnits: 250,
    });

    // Update progress mid-way
    await mediaRepository.updateProgress(created.entry.id, 150, 250);
    let updated = await mediaRepository.getEnrichedById(created.media.id);
    expect(updated?.entry.progress).toBe(150);
    expect(updated?.entry.status).toBe("in_progress");

    // Complete reading
    await mediaRepository.updateProgress(created.entry.id, 250, 250);
    updated = await mediaRepository.getEnrichedById(created.media.id);
    expect(updated?.entry.progress).toBe(250);
    expect(updated?.entry.status).toBe("completed");
    expect(updated?.entry.completedAt).toBeDefined();
  });

  it("updates personal ratings", async () => {
    const created = await mediaRepository.createMediaWithEntry({
      type: "movie",
      title: "Metropolis",
      creator: "Fritz Lang",
      status: "completed",
    });

    await mediaRepository.updateRating(created.entry.id, 5);
    const updated = await mediaRepository.getEnrichedById(created.media.id);
    expect(updated?.entry.rating).toBe(5);
  });

  it("demonstrates data persistence across simulated browser refresh re-query", async () => {
    // 1. Add a book
    const created = await mediaRepository.createMediaWithEntry({
      type: "book",
      title: "Jane Eyre",
      creator: "Charlotte Brontë",
      releaseYear: 1847,
      status: "want_to_read",
    });

    // 2. Simulate refresh by doing fresh direct query from IndexedDB
    let stored = await mediaRepository.getEnrichedById(created.media.id);
    expect(stored).toBeDefined();
    expect(stored?.media.title).toBe("Jane Eyre");
    expect(stored?.entry.status).toBe("want_to_read");

    // 3. Edit status to currently reading
    await mediaRepository.updateStatus(created.entry.id, "in_progress");

    // 4. Simulate second refresh
    stored = await mediaRepository.getEnrichedById(created.media.id);
    expect(stored?.entry.status).toBe("in_progress");

    // 5. Complete and verify persistence
    await mediaRepository.updateStatus(created.entry.id, "completed");
    stored = await mediaRepository.getEnrichedById(created.media.id);
    expect(stored?.entry.status).toBe("completed");
    expect(stored?.entry.completedAt).toBeDefined();
  });
});
