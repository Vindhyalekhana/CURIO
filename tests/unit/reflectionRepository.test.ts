import { describe, it, expect, beforeEach } from "vitest";
import "fake-indexeddb/auto";
import Dexie from "dexie";
import { reflectionRepository } from "@/db/repositories/reflectionRepository";
import { db } from "@/db/database";

// Reset the database between tests
beforeEach(async () => {
  await db.reflections.clear();
});

describe("reflectionRepository", () => {
  it("creates a standalone reflection (no libraryEntryId)", async () => {
    const r = await reflectionRepository.create({
      content: "An interesting thought about reading.",
      quote: "To be, or not to be.",
    });
    expect(r.id).toBeTruthy();
    expect(r.content).toBe("An interesting thought about reading.");
    expect(r.quote).toBe("To be, or not to be.");
    expect(r.libraryEntryId).toBe("");
    expect(r.createdAt).toBeTruthy();
    expect(r.updatedAt).toBeTruthy();
  });

  it("creates a reflection linked to a library entry", async () => {
    const r = await reflectionRepository.create({
      libraryEntryId: "entry-abc-123",
      content: "What a profound ending.",
    });
    expect(r.libraryEntryId).toBe("entry-abc-123");
    expect(r.content).toBe("What a profound ending.");
    expect(r.quote).toBeUndefined();
  });

  it("getAll returns newest first", async () => {
    // Create three reflections with deliberately ordered content
    await reflectionRepository.create({ content: "First entry" });
    await new Promise((r) => setTimeout(r, 5)); // ensure different timestamps
    await reflectionRepository.create({ content: "Second entry" });
    await new Promise((r) => setTimeout(r, 5));
    await reflectionRepository.create({ content: "Third entry" });

    const all = await reflectionRepository.getAll();
    expect(all.length).toBe(3);
    expect(all[0].content).toBe("Third entry");
    expect(all[1].content).toBe("Second entry");
    expect(all[2].content).toBe("First entry");
  });

  it("getByEntryId returns only reflections for that entry", async () => {
    await reflectionRepository.create({
      libraryEntryId: "entry-1",
      content: "Linked to entry 1",
    });
    await reflectionRepository.create({
      libraryEntryId: "entry-2",
      content: "Linked to entry 2",
    });
    await reflectionRepository.create({
      content: "Standalone — no entry",
    });

    const forEntry1 = await reflectionRepository.getByEntryId("entry-1");
    expect(forEntry1).toHaveLength(1);
    expect(forEntry1[0].content).toBe("Linked to entry 1");

    const forEntry2 = await reflectionRepository.getByEntryId("entry-2");
    expect(forEntry2).toHaveLength(1);
    expect(forEntry2[0].content).toBe("Linked to entry 2");
  });

  it("update changes content and updatedAt", async () => {
    const r = await reflectionRepository.create({
      content: "Original content",
      quote: "Original quote",
    });
    const originalUpdatedAt = r.updatedAt;

    await new Promise((resolve) => setTimeout(resolve, 10)); // ensure time moves
    await reflectionRepository.update(r.id, {
      content: "Revised content",
      quote: "Revised quote",
    });

    const updated = await reflectionRepository.getById(r.id);
    expect(updated).toBeDefined();
    expect(updated!.content).toBe("Revised content");
    expect(updated!.quote).toBe("Revised quote");
    expect(updated!.updatedAt).not.toBe(originalUpdatedAt);
  });

  it("delete removes the reflection", async () => {
    const r = await reflectionRepository.create({
      content: "To be deleted",
    });
    await reflectionRepository.delete(r.id);
    const result = await reflectionRepository.getById(r.id);
    expect(result).toBeUndefined();
  });

  it("persistence simulation: create → query → update → re-query → verify", async () => {
    // Step 1: create
    const r = await reflectionRepository.create({
      libraryEntryId: "book-entry-99",
      content: "Initial thought on chapter three.",
      quote: "The only way out is through.",
    });

    // Step 2: query back immediately (simulates reload)
    const fetched = await reflectionRepository.getById(r.id);
    expect(fetched).toBeDefined();
    expect(fetched!.content).toBe("Initial thought on chapter three.");

    // Step 3: update
    await reflectionRepository.update(r.id, {
      content: "Revised thought after re-reading.",
    });

    // Step 4: re-query and verify update persisted
    const updated = await reflectionRepository.getById(r.id);
    expect(updated!.content).toBe("Revised thought after re-reading.");
    expect(updated!.libraryEntryId).toBe("book-entry-99"); // unchanged
    expect(updated!.quote).toBe("The only way out is through."); // unchanged
  });
});
