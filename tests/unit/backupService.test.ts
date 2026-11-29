import { describe, it, expect, beforeEach } from "vitest";
import "fake-indexeddb/auto";
import { db } from "@/db/database";
import { backupService } from "@/features/backup/backupService";
import { validateBackupEnvelope } from "@/features/backup/schema";
import { mediaRepository } from "@/db/repositories/mediaRepository";
import { reflectionRepository } from "@/db/repositories/reflectionRepository";
import { collectionRepository } from "@/db/repositories/collectionRepository";
import type { BackupEnvelope } from "@/types/backup";

beforeEach(async () => {
  await db.collections.clear();
  await db.collectionItems.clear();
  await db.progressEvents.clear();
  await db.reflections.clear();
  await db.libraryEntries.clear();
  await db.mediaItems.clear();
});

describe("backupService & schema validation", () => {
  it("exports all 6 database tables preserving attributes and relationships without mutating live data", async () => {
    // 1. Seed sample data across all tables
    const book = await mediaRepository.createMediaWithEntry({
      type: "book",
      title: "The Picture of Dorian Gray",
      creator: "Oscar Wilde",
      releaseYear: 1890,
      status: "completed",
    });

    const film = await mediaRepository.createMediaWithEntry({
      type: "movie",
      title: "Metropolis",
      creator: "Fritz Lang",
      releaseYear: 1927,
      status: "want_to_watch",
    });

    const ref = await reflectionRepository.create({
      libraryEntryId: book.entry.id,
      content: "All art is quite useless.",
      quote: "The only way to get rid of temptation is to yield to it.",
    });

    const col = await collectionRepository.createCollection({
      name: "Decadent Classics",
      description: "19th & early 20th century works.",
    });

    const colItem = await collectionRepository.addMediaToCollection(col.id, book.entry.id);

    await db.progressEvents.add({
      id: "pe-seed-1",
      libraryEntryId: book.entry.id,
      progress: 100,
      recordedAt: new Date().toISOString(),
    });

    // 2. Export
    const envelope = await backupService.createExportEnvelope();

    // Verify envelope headers
    expect(envelope.app).toBe("CURIO");
    expect(envelope.version).toBe("1.0.0");
    expect(envelope.schemaVersion).toBe(3);
    expect(envelope.exportedAt).toBeTruthy();

    // Verify table records
    expect(envelope.data.mediaItems).toHaveLength(2);
    expect(envelope.data.libraryEntries).toHaveLength(2);
    expect(envelope.data.reflections).toHaveLength(1);
    expect(envelope.data.progressEvents).toHaveLength(1); // auto-created on completed book
    expect(envelope.data.collections).toHaveLength(1);
    expect(envelope.data.collectionItems).toHaveLength(1);

    expect(envelope.data.reflections[0].id).toBe(ref.id);
    expect(envelope.data.collections[0].id).toBe(col.id);
    expect(envelope.data.collectionItems[0].id).toBe(colItem.id);

    // 3. Confirm live database was NOT mutated or emptied during export
    const liveMedia = await db.mediaItems.toArray();
    expect(liveMedia).toHaveLength(2);
    const liveCols = await db.collections.toArray();
    expect(liveCols).toHaveLength(1);
  });

  it("successfully validates a well-formed backup envelope and computes preview counts", async () => {
    const book = await mediaRepository.createMediaWithEntry({
      type: "book",
      title: "Wuthering Heights",
      creator: "Emily Brontë",
      status: "in_progress",
    });

    const envelope = await backupService.createExportEnvelope();
    const jsonStr = JSON.stringify(envelope);

    const result = backupService.parseAndValidateBackupFile(jsonStr, "my-backup.json");
    expect(result.valid).toBe(true);
    expect(result.envelope).toBeDefined();
    expect(result.preview).toBeDefined();
    expect(result.preview?.filename).toBe("my-backup.json");
    expect(result.preview?.counts.booksCount).toBe(1);
    expect(result.preview?.counts.moviesCount).toBe(0);
    expect(result.preview?.counts.libraryEntriesCount).toBe(1);
  });

  it("rejects malformed non-JSON text", () => {
    const result = backupService.parseAndValidateBackupFile("INVALID_NON_JSON_CONTENT{{{");
    expect(result.valid).toBe(false);
    expect(result.errors?.[0]).toMatch(/Invalid JSON format/i);
  });

  it("rejects non-object root JSON values", () => {
    const result = backupService.parseAndValidateBackupFile(JSON.stringify(["array", "not", "object"]));
    expect(result.valid).toBe(false);
    expect(result.errors?.[0]).toMatch(/Expected a root JSON object/i);
  });

  it("rejects incorrect app identifier", async () => {
    const envelope = await backupService.createExportEnvelope();
    const corrupted = { ...envelope, app: "OTHER_APP" };

    const result = validateBackupEnvelope(corrupted);
    expect(result.valid).toBe(false);
    expect(result.errors?.some((e) => e.includes("Invalid application identifier"))).toBe(true);
  });

  it("rejects unsupported backup version", async () => {
    const envelope = await backupService.createExportEnvelope();
    const corrupted = { ...envelope, version: "9.9.9" };

    const result = validateBackupEnvelope(corrupted);
    expect(result.valid).toBe(false);
    expect(result.errors?.some((e) => e.includes("Unsupported backup format version"))).toBe(true);
  });

  it("rejects duplicate IDs within any table", async () => {
    const envelope = await backupService.createExportEnvelope();
    const dupId = "duplicate-uuid-123";

    envelope.data.collections = [
      { id: dupId, name: "Col 1", createdAt: new Date().toISOString() },
      { id: dupId, name: "Col 2", createdAt: new Date().toISOString() },
    ];

    const result = validateBackupEnvelope(envelope);
    expect(result.valid).toBe(false);
    expect(result.errors?.some((e) => e.includes("Duplicate ID detected in collections"))).toBe(true);
  });

  it("rejects broken foreign key references", async () => {
    const envelope = await backupService.createExportEnvelope();

    // 1. LibraryEntry referencing non-existent mediaId
    envelope.data.libraryEntries.push({
      id: "entry-orphaned",
      mediaId: "non-existent-media-id",
      status: "want_to_read",
      progress: 0,
      addedAt: new Date().toISOString(),
    });

    let result = validateBackupEnvelope(envelope);
    expect(result.valid).toBe(false);
    expect(result.errors?.some((e) => e.includes("references non-existent mediaId"))).toBe(true);

    // 2. CollectionItem referencing non-existent collectionId
    envelope.data.libraryEntries = []; // reset
    envelope.data.collectionItems.push({
      id: "ci-orphaned",
      collectionId: "non-existent-collection-id",
      libraryEntryId: "non-existent-entry-id",
    });

    result = validateBackupEnvelope(envelope);
    expect(result.valid).toBe(false);
    expect(result.errors?.some((e) => e.includes("references non-existent collectionId"))).toBe(true);
  });

  it("restores backup inside an atomic transaction, replacing existing data cleanly", async () => {
    // 1. Initial live data
    await mediaRepository.createMediaWithEntry({
      type: "book",
      title: "Initial Book To Be Replaced",
      creator: "Author A",
      status: "want_to_read",
    });

    let currentMedia = await db.mediaItems.toArray();
    expect(currentMedia).toHaveLength(1);
    expect(currentMedia[0].title).toBe("Initial Book To Be Replaced");

    // 2. Prepare mock backup payload with different items
    const restoredMediaId = "m-restored-1";
    const restoredEntryId = "e-restored-1";
    const restoredColId = "c-restored-1";
    const restoredCiId = "ci-restored-1";

    const targetEnvelope: BackupEnvelope = {
      app: "CURIO",
      version: "1.0.0",
      appVersion: "0.5.0",
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      data: {
        mediaItems: [
          {
            id: restoredMediaId,
            type: "movie",
            title: "Solaris",
            creator: "Andrei Tarkovsky",
            releaseYear: 1972,
            genres: ["Sci-Fi", "Drama"],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        ],
        libraryEntries: [
          {
            id: restoredEntryId,
            mediaId: restoredMediaId,
            status: "completed",
            progress: 167,
            totalUnits: 167,
            rating: 5,
            addedAt: new Date().toISOString(),
            completedAt: new Date().toISOString(),
          },
        ],
        reflections: [
          {
            id: "r-restored-1",
            libraryEntryId: restoredEntryId,
            content: "We don't want other worlds, we want a mirror.",
            quote: "Man needs man.",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        ],
        progressEvents: [
          {
            id: "pe-restored-1",
            libraryEntryId: restoredEntryId,
            progress: 167,
            recordedAt: new Date().toISOString(),
          },
        ],
        collections: [
          {
            id: restoredColId,
            name: "Poetic Cinema",
            description: "Transcendent visual experiences.",
            createdAt: new Date().toISOString(),
          },
        ],
        collectionItems: [
          {
            id: restoredCiId,
            collectionId: restoredColId,
            libraryEntryId: restoredEntryId,
          },
        ],
      },
    };

    // 3. Restore
    await backupService.restoreBackup(targetEnvelope);

    // 4. Verify initial book is gone and restored records are active
    currentMedia = await db.mediaItems.toArray();
    expect(currentMedia).toHaveLength(1);
    expect(currentMedia[0].title).toBe("Solaris");

    const currentEntries = await db.libraryEntries.toArray();
    expect(currentEntries).toHaveLength(1);
    expect(currentEntries[0].id).toBe(restoredEntryId);
    expect(currentEntries[0].rating).toBe(5);

    const currentReflections = await db.reflections.toArray();
    expect(currentReflections).toHaveLength(1);
    expect(currentReflections[0].quote).toBe("Man needs man.");

    const currentCollections = await db.collections.toArray();
    expect(currentCollections).toHaveLength(1);
    expect(currentCollections[0].name).toBe("Poetic Cinema");

    const enrichedCols = await collectionRepository.getAllEnriched();
    expect(enrichedCols[0].items).toHaveLength(1);
    expect(enrichedCols[0].items[0].media.title).toBe("Solaris");
  });

  it("rolls back transaction on failure without leaving partially restored or lost data", async () => {
    // 1. Create baseline data
    const initialBook = await mediaRepository.createMediaWithEntry({
      type: "book",
      title: "Preserved Original Work",
      creator: "Original Author",
      status: "completed",
    });

    // 2. Prepare payload that throws inside transaction (e.g. invalid type causing schema / DB error)
    const malformedEnvelope: BackupEnvelope = {
      app: "CURIO",
      version: "1.0.0",
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      data: {
        mediaItems: [
          {
            id: "valid-1",
            type: "book",
            title: "First Added",
            creator: "Author",
            genres: [],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
          // Object with missing required primary key to trigger Dexie abort
          {
            id: null as unknown as string,
            type: "book",
            title: "Invalid PK Item",
            creator: "Author",
            genres: [],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        ],
        libraryEntries: [],
        reflections: [],
        progressEvents: [],
        collections: [],
        collectionItems: [],
      },
    };

    // 3. Attempt restore which will throw
    await expect(backupService.restoreBackup(malformedEnvelope)).rejects.toThrow();

    // 4. Confirm rollback: the original book was preserved and not deleted!
    const mediaAfterRollback = await db.mediaItems.toArray();
    expect(mediaAfterRollback.some((m) => m.title === "Preserved Original Work")).toBe(true);
  });

  it("handles standalone journal reflections with empty libraryEntryId without foreign key errors", async () => {
    const standaloneRef = await reflectionRepository.create({
      content: "Midnight contemplation on mortality and art.",
      quote: "Vita brevis, ars longa.",
    });

    expect(standaloneRef.libraryEntryId).toBe("");

    // Export envelope
    const envelope = await backupService.createExportEnvelope();
    expect(envelope.data.reflections).toHaveLength(1);
    expect(envelope.data.reflections[0].libraryEntryId).toBe("");

    // Validate
    const validation = validateBackupEnvelope(envelope);
    expect(validation.valid).toBe(true);
    expect(validation.errors).toBeUndefined();

    // Restore into empty database
    await db.reflections.clear();
    await backupService.restoreBackup(envelope);

    const restoredRefs = await db.reflections.toArray();
    expect(restoredRefs).toHaveLength(1);
    expect(restoredRefs[0].content).toBe("Midnight contemplation on mortality and art.");
    expect(restoredRefs[0].libraryEntryId).toBe("");
  });

  it("rejects backup when schemaVersion is missing or unsupported", async () => {
    const envelope = await backupService.createExportEnvelope();

    // 1. Missing schemaVersion
    const noVersion = { ...envelope };
    delete (noVersion as Record<string, unknown>).schemaVersion;
    let res = validateBackupEnvelope(noVersion);
    expect(res.valid).toBe(false);
    expect(res.errors?.some((e) => e.includes("schemaVersion") || e.includes("schema version"))).toBe(true);

    // 2. Future schemaVersion (e.g. 99 when current supported are 1, 2)
    const futureVersion = { ...envelope, schemaVersion: 99 };
    res = validateBackupEnvelope(futureVersion);
    expect(res.valid).toBe(false);
    expect(res.errors?.some((e) => e.includes("Unsupported database schema version"))).toBe(true);

    // 3. Schema versions 1, 2, and 3 are supported
    const v1Envelope = { ...envelope, schemaVersion: 1 };
    expect(validateBackupEnvelope(v1Envelope).valid).toBe(true);
    const v2Envelope = { ...envelope, schemaVersion: 2 };
    expect(validateBackupEnvelope(v2Envelope).valid).toBe(true);
    const v3Envelope = { ...envelope, schemaVersion: 3 };
    expect(validateBackupEnvelope(v3Envelope).valid).toBe(true);
  });

  it("rejects backup payload that exceeds maximum permitted file size", () => {
    const chunk = "a".repeat(1024 * 1024); // 1 MB
    const oversizedString = `{"data":"${chunk.repeat(16)}"}`; // > 16 MB

    const result = backupService.parseAndValidateBackupFile(oversizedString, "huge-backup.json");
    expect(result.valid).toBe(false);
    expect(result.errors?.[0]).toMatch(/File size exceeds maximum permitted limit/i);
  });

  it("rejects backup when table records exceed maximum array length limit", async () => {
    const envelope = await backupService.createExportEnvelope();
    const sampleItem = {
      id: "m-1",
      type: "book" as const,
      title: "Title",
      creator: "Creator",
      genres: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    envelope.data.mediaItems = new Array(10001).fill(sampleItem).map((item, idx) => ({
      ...item,
      id: `m-${idx}`,
    }));

    const result = validateBackupEnvelope(envelope);
    expect(result.valid).toBe(false);
    expect(result.errors?.some((e) => e.includes("mediaItems cannot exceed 10000 records"))).toBe(true);
  });
});
