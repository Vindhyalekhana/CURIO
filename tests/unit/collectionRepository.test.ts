import { describe, it, expect, beforeEach } from "vitest";
import "fake-indexeddb/auto";
import { collectionRepository } from "@/db/repositories/collectionRepository";
import { mediaRepository } from "@/db/repositories/mediaRepository";
import { db } from "@/db/database";

beforeEach(async () => {
  await db.collections.clear();
  await db.collectionItems.clear();
  await db.mediaItems.clear();
  await db.libraryEntries.clear();
});

describe("collectionRepository", () => {
  it("creates, retrieves, and updates collections", async () => {
    // 1. Create
    const col = await collectionRepository.createCollection({
      name: "Gothic Autumn",
      description: "Dark, atmospheric stories for October.",
    });

    expect(col.id).toBeTruthy();
    expect(col.name).toBe("Gothic Autumn");
    expect(col.description).toBe("Dark, atmospheric stories for October.");

    // 2. Retrieve
    const fetched = await collectionRepository.getById(col.id);
    expect(fetched).toBeDefined();
    expect(fetched?.name).toBe("Gothic Autumn");

    // 3. Update
    await collectionRepository.updateCollection(col.id, {
      name: "Late Gothic Autumn",
      description: "Expanded anthology.",
    });

    const updated = await collectionRepository.getById(col.id);
    expect(updated?.name).toBe("Late Gothic Autumn");
    expect(updated?.description).toBe("Expanded anthology.");
  });

  it("handles empty collections cleanly", async () => {
    const col = await collectionRepository.createCollection({
      name: "Empty Cabinet",
    });

    const items = await collectionRepository.getItemsInCollection(col.id);
    expect(items).toHaveLength(0);

    const allEnriched = await collectionRepository.getAllEnriched();
    expect(allEnriched).toHaveLength(1);
    expect(allEnriched[0].items).toHaveLength(0);
  });

  it("adds and removes books and films from collections", async () => {
    const col = await collectionRepository.createCollection({
      name: "Masterpieces",
    });

    const book = await mediaRepository.createMediaWithEntry({
      type: "book",
      title: "Frankenstein",
      creator: "Mary Shelley",
      status: "completed",
    });

    const movie = await mediaRepository.createMediaWithEntry({
      type: "movie",
      title: "Blade Runner",
      creator: "Ridley Scott",
      status: "completed",
    });

    // Add book & movie
    await collectionRepository.addMediaToCollection(col.id, book.entry.id);
    await collectionRepository.addMediaToCollection(col.id, movie.entry.id);

    let items = await collectionRepository.getItemsInCollection(col.id);
    expect(items).toHaveLength(2);
    expect(items.some((i) => i.media.title === "Frankenstein")).toBe(true);
    expect(items.some((i) => i.media.title === "Blade Runner")).toBe(true);

    // Remove book
    await collectionRepository.removeMediaFromCollection(col.id, book.entry.id);
    items = await collectionRepository.getItemsInCollection(col.id);
    expect(items).toHaveLength(1);
    expect(items[0].media.title).toBe("Blade Runner");
  });

  it("prevents duplicate membership in the same collection", async () => {
    const col = await collectionRepository.createCollection({
      name: "Singular Collection",
    });

    const book = await mediaRepository.createMediaWithEntry({
      type: "book",
      title: "1984",
      creator: "George Orwell",
      status: "want_to_read",
    });

    // Add first time
    const item1 = await collectionRepository.addMediaToCollection(col.id, book.entry.id);
    // Add second time — should return existing and not insert a duplicate
    const item2 = await collectionRepository.addMediaToCollection(col.id, book.entry.id);

    expect(item1.id).toBe(item2.id);

    const items = await collectionRepository.getItemsInCollection(col.id);
    expect(items).toHaveLength(1);
  });

  it("allows multiple collections to contain the same media item", async () => {
    const colA = await collectionRepository.createCollection({ name: "Favorites" });
    const colB = await collectionRepository.createCollection({ name: "Science Fiction" });

    const movie = await mediaRepository.createMediaWithEntry({
      type: "movie",
      title: "2001: A Space Odyssey",
      creator: "Stanley Kubrick",
      status: "completed",
    });

    await collectionRepository.addMediaToCollection(colA.id, movie.entry.id);
    await collectionRepository.addMediaToCollection(colB.id, movie.entry.id);

    const inColA = await collectionRepository.getItemsInCollection(colA.id);
    const inColB = await collectionRepository.getItemsInCollection(colB.id);

    expect(inColA).toHaveLength(1);
    expect(inColB).toHaveLength(1);
    expect(inColA[0].media.title).toBe("2001: A Space Odyssey");
    expect(inColB[0].media.title).toBe("2001: A Space Odyssey");

    const forMedia = await collectionRepository.getCollectionsForMedia(movie.entry.id);
    expect(forMedia).toHaveLength(2);
  });

  it("deleting a collection cascades and removes all associated collectionItems", async () => {
    const col = await collectionRepository.createCollection({ name: "To Be Deleted" });

    const book = await mediaRepository.createMediaWithEntry({
      type: "book",
      title: "Temporary Book",
      creator: "Temp",
      status: "want_to_read",
    });

    await collectionRepository.addMediaToCollection(col.id, book.entry.id);

    let memberships = await db.collectionItems.where("collectionId").equals(col.id).toArray();
    expect(memberships).toHaveLength(1);

    // Delete collection
    await collectionRepository.deleteCollection(col.id);

    const colCheck = await collectionRepository.getById(col.id);
    expect(colCheck).toBeUndefined();

    memberships = await db.collectionItems.where("collectionId").equals(col.id).toArray();
    expect(memberships).toHaveLength(0);

    // Ensure the original media in the library was NOT deleted
    const mediaCheck = await mediaRepository.getEnrichedById(book.media.id);
    expect(mediaCheck).toBeDefined();
  });

  it("deleting a media item cascades and removes all of its collection associations", async () => {
    const col = await collectionRepository.createCollection({ name: "Persistent Cabinet" });

    const book = await mediaRepository.createMediaWithEntry({
      type: "book",
      title: "Doomed Book",
      creator: "Doomed Author",
      status: "want_to_read",
    });

    await collectionRepository.addMediaToCollection(col.id, book.entry.id);

    let items = await collectionRepository.getItemsInCollection(col.id);
    expect(items).toHaveLength(1);

    // Delete media item via mediaRepository.deleteMedia
    await mediaRepository.deleteMedia(book.media.id);

    // Collection should still exist, but the membership record must be cleanly scrubbed
    items = await collectionRepository.getItemsInCollection(col.id);
    expect(items).toHaveLength(0);

    const remainingMemberships = await db.collectionItems
      .where("libraryEntryId")
      .equals(book.entry.id)
      .toArray();
    expect(remainingMemberships).toHaveLength(0);
  });
});
