import { describe, it, expect, beforeEach } from "vitest";
import { db } from "@/db/database";
import { memoryRepository } from "@/db/repositories/memoryRepository";
import { mediaRepository } from "@/db/repositories/mediaRepository";
import {
  validateImageFile,
  blobToBase64,
  base64ToBlob,
} from "@/features/memories/services/imageProcessor";
import { backupService } from "@/features/backup/backupService";

describe("M8 Memories & Moments - Repository & Attachment Tests", () => {
  beforeEach(async () => {
    await Promise.all([
      db.mediaItems.clear(),
      db.libraryEntries.clear(),
      db.reflections.clear(),
      db.progressEvents.clear(),
      db.collections.clear(),
      db.collectionItems.clear(),
      db.memories.clear(),
      db.memoryAttachments.clear(),
    ]);
  });

  it("creates a memory with binary attachments in an atomic Dexie transaction", async () => {
    // 1. Create a media item
    const { media } = await mediaRepository.createMediaWithEntry({
      type: "movie",
      title: "Interstellar",
      creator: "Christopher Nolan",
      status: "completed",
      genres: ["Sci-Fi", "Drama"],
      releaseYear: 2014,
    });

    // 2. Prepare mock image attachments
    const mockBlob1 = new Blob(["fake-image-bytes-docking-scene"], { type: "image/jpeg" });
    const mockThumb1 = new Blob(["fake-thumb-bytes"], { type: "image/jpeg" });

    // 3. Create memory
    const enriched = await memoryRepository.createMemory(
      {
        mediaItemId: media.id,
        memoryType: "favorite_scene",
        title: "The Docking Scene",
        description: "It's not possible. No, it's necessary. Tense and breathtaking score by Zimmer.",
        timestamp: "02:08:45",
        location: "IMAX Mumbai",
        eventDate: "2014-11-07",
      },
      [
        {
          blob: mockBlob1,
          thumbnailBlob: mockThumb1,
          fileName: "docking.jpg",
          fileType: "image/jpeg",
          fileSize: mockBlob1.size,
          width: 1920,
          height: 1080,
        },
      ]
    );

    expect(enriched.memory.id).toBeTruthy();
    expect(enriched.memory.title).toBe("The Docking Scene");
    expect(enriched.memory.timestamp).toBe("02:08:45");
    expect(enriched.memory.location).toBe("IMAX Mumbai");
    expect(enriched.memory.attachmentIds).toHaveLength(1);
    expect(enriched.attachments).toHaveLength(1);
    expect(enriched.attachments[0].fileName).toBe("docking.jpg");
    expect(enriched.attachments[0].fileSize).toBe(mockBlob1.size);
    expect(enriched.media?.title).toBe("Interstellar");
  });

  it("creates memory without attachments (e.g. quote, passage, personal note)", async () => {
    const { media } = await mediaRepository.createMediaWithEntry({
      type: "book",
      title: "The Picture of Dorian Gray",
      creator: "Oscar Wilde",
      status: "completed",
      genres: ["Classics", "Gothic"],
      releaseYear: 1890,
    });

    const enriched = await memoryRepository.createMemory({
      mediaItemId: media.id,
      memoryType: "quote",
      title: "The Youth of the Soul",
      quoteText: "There is only one thing in the world worse than being talked about, and that is not being talked about.",
      pageNumber: 12,
      chapter: "Chapter I",
      eventDate: "2024-05-10",
    });

    expect(enriched.memory.memoryType).toBe("quote");
    expect(enriched.memory.pageNumber).toBe(12);
    expect(enriched.memory.chapter).toBe("Chapter I");
    expect(enriched.attachments).toHaveLength(0);
    expect(enriched.memory.attachmentIds).toHaveLength(0);
  });

  it("retrieves memories by mediaItemId and lists them chronologically in getAllEnriched", async () => {
    const { media: m1 } = await mediaRepository.createMediaWithEntry({
      type: "book",
      title: "Frankenstein",
      creator: "Mary Shelley",
      status: "in_progress",
      genres: ["Gothic"],
    });

    const { media: m2 } = await mediaRepository.createMediaWithEntry({
      type: "movie",
      title: "Nosferatu",
      creator: "F.W. Murnau",
      status: "completed",
      genres: ["Horror"],
    });

    await memoryRepository.createMemory({
      mediaItemId: m1.id,
      memoryType: "favorite_passage",
      title: "Birth of the Creature",
      eventDate: "2023-01-15",
    });

    await memoryRepository.createMemory({
      mediaItemId: m2.id,
      memoryType: "viewing_moment",
      title: "Midnight Screening with Friends",
      eventDate: "2024-10-31",
    });

    // Per-media query
    const m1Memories = await memoryRepository.getMemoriesByMediaId(m1.id);
    expect(m1Memories).toHaveLength(1);
    expect(m1Memories[0].memory.title).toBe("Birth of the Creature");

    // Global enriched memories query (sorted newest eventDate first)
    const all = await memoryRepository.getAllEnriched();
    expect(all).toHaveLength(2);
    expect(all[0].memory.title).toBe("Midnight Screening with Friends");
    expect(all[0].media?.title).toBe("Nosferatu");
    expect(all[1].memory.title).toBe("Birth of the Creature");
    expect(all[1].media?.title).toBe("Frankenstein");
  });

  it("updates memory fields, removes old attachments, and adds new attachments", async () => {
    const { media } = await mediaRepository.createMediaWithEntry({
      type: "movie",
      title: "Blade Runner 2049",
      creator: "Denis Villeneuve",
      status: "completed",
      genres: ["Sci-Fi"],
    });

    const initial = await memoryRepository.createMemory(
      {
        mediaItemId: media.id,
        memoryType: "photograph",
        title: "Cinema Ticket",
        eventDate: "2017-10-06",
      },
      [
        {
          blob: new Blob(["ticket-1"]),
          thumbnailBlob: new Blob(["ticket-1"]),
          fileName: "ticket1.jpg",
          fileType: "image/jpeg",
          fileSize: 8,
          width: 800,
          height: 600,
        },
      ]
    );

    const oldAttachmentId = initial.memory.attachmentIds[0];

    // Update with new attachment and remove old
    const newBlob = new Blob(["ticket-2-new"]);
    await memoryRepository.updateMemory(
      initial.memory.id,
      { title: "Preserved IMAX Ticket" },
      [
        {
          blob: newBlob,
          thumbnailBlob: newBlob,
          fileName: "ticket-new.jpg",
          fileType: "image/jpeg",
          fileSize: newBlob.size,
          width: 800,
          height: 600,
        },
      ],
      [oldAttachmentId]
    );

    const updated = await memoryRepository.getMemoriesByMediaId(media.id);
    expect(updated[0].memory.title).toBe("Preserved IMAX Ticket");
    expect(updated[0].attachments).toHaveLength(1);
    expect(updated[0].attachments[0].fileName).toBe("ticket-new.jpg");

    // Old attachment should be deleted from DB
    const oldRecord = await memoryRepository.getAttachment(oldAttachmentId);
    expect(oldRecord).toBeUndefined();
  });

  it("deleting a memory cleans up all binary attachments", async () => {
    const { media } = await mediaRepository.createMediaWithEntry({
      type: "book",
      title: "1984",
      creator: "George Orwell",
      status: "completed",
      genres: ["Dystopian"],
    });

    const mem = await memoryRepository.createMemory(
      {
        mediaItemId: media.id,
        memoryType: "photograph",
        title: "Annotated Page",
      },
      [
        {
          blob: new Blob(["page-photo"]),
          thumbnailBlob: new Blob(["page-photo"]),
          fileName: "page.jpg",
          fileType: "image/jpeg",
          fileSize: 10,
          width: 800,
          height: 600,
        },
      ]
    );

    const attachmentId = mem.attachments[0].id;

    await memoryRepository.deleteMemory(mem.memory.id);

    const memories = await memoryRepository.getMemoriesByMediaId(media.id);
    expect(memories).toHaveLength(0);

    const attachment = await memoryRepository.getAttachment(attachmentId);
    expect(attachment).toBeUndefined();
  });

  it("cascades deletion: deleting media deletes all associated memories and attachments", async () => {
    const { media } = await mediaRepository.createMediaWithEntry({
      type: "movie",
      title: "Stalker",
      creator: "Andrei Tarkovsky",
      status: "completed",
      genres: ["Art-House"],
    });

    const mem = await memoryRepository.createMemory(
      {
        mediaItemId: media.id,
        memoryType: "screenshot",
        title: "The Room of Wishes",
      },
      [
        {
          blob: new Blob(["stalker-frame"]),
          thumbnailBlob: new Blob(["stalker-frame"]),
          fileName: "room.jpg",
          fileType: "image/jpeg",
          fileSize: 13,
          width: 1920,
          height: 1080,
        },
      ]
    );

    const attId = mem.attachments[0].id;

    // Delete media item
    await mediaRepository.deleteMedia(media.id);

    // Verify media, libraryEntry, memory, and attachment are all cleaned up
    expect(await db.mediaItems.get(media.id)).toBeUndefined();
    expect(await db.memories.get(mem.memory.id)).toBeUndefined();
    expect(await db.memoryAttachments.get(attId)).toBeUndefined();
  });

  it("validates image files: accepts valid formats and rejects oversized or invalid MIME types", () => {
    const validJpg = new Blob(["ok"], { type: "image/jpeg" });
    expect(validateImageFile(validJpg).valid).toBe(true);

    const validPng = new Blob(["ok"], { type: "image/png" });
    expect(validateImageFile(validPng).valid).toBe(true);

    const validWebp = new Blob(["ok"], { type: "image/webp" });
    expect(validateImageFile(validWebp).valid).toBe(true);

    // Reject non-image
    const invalidPdf = new Blob(["pdf content"], { type: "application/pdf" });
    const pdfRes = validateImageFile(invalidPdf);
    expect(pdfRes.valid).toBe(false);
    expect(pdfRes.error).toContain("Unsupported image format");

    // Reject oversized > 10MB
    const bigBlob = {
      size: 11 * 1024 * 1024,
      type: "image/jpeg",
    } as Blob;
    const bigRes = validateImageFile(bigBlob);
    expect(bigRes.valid).toBe(false);
    expect(bigRes.error).toContain("exceeds the 10MB size limit");
  });

  it("converts Blob to Base64 and restores Base64 to Blob without corruption", async () => {
    const originalText = "CURIO vintage photo binary payload 123456789";
    const originalBlob = new Blob([originalText], { type: "image/png" });

    const base64 = await blobToBase64(originalBlob);
    expect(base64).toBeTruthy();

    const restoredBlob = base64ToBlob(base64, "image/png");
    expect(restoredBlob.type).toBe("image/png");
    expect(restoredBlob.size).toBe(originalBlob.size);
  });

  it("exports memories and binary attachments in backup and restores them atomically", async () => {
    const { media } = await mediaRepository.createMediaWithEntry({
      type: "book",
      title: "Walden",
      creator: "Henry David Thoreau",
      status: "completed",
      genres: ["Philosophy"],
    });

    const photoBlob = new Blob(["pond-sunrise-photograph"], { type: "image/jpeg" });
    await memoryRepository.createMemory(
      {
        mediaItemId: media.id,
        memoryType: "photograph",
        title: "Morning by Walden Pond",
        eventDate: "2022-07-04",
      },
      [
        {
          blob: photoBlob,
          thumbnailBlob: photoBlob,
          fileName: "walden.jpg",
          fileType: "image/jpeg",
          fileSize: photoBlob.size,
          width: 1200,
          height: 800,
        },
      ]
    );

    // Export envelope
    const envelope = await backupService.createExportEnvelope();
    expect(envelope.schemaVersion).toBe(3);
    expect(envelope.data.memories).toHaveLength(1);
    expect(envelope.data.attachments).toHaveLength(1);
    expect(envelope.data.attachments![0].dataBase64).toBeTruthy();

    // Clear live DB
    await db.mediaItems.clear();
    await db.libraryEntries.clear();
    await db.memories.clear();
    await db.memoryAttachments.clear();

    // Restore from envelope
    await backupService.restoreBackup(envelope);

    // Verify restored records
    const restoredMemories = await memoryRepository.getAllEnriched();
    expect(restoredMemories).toHaveLength(1);
    expect(restoredMemories[0].memory.title).toBe("Morning by Walden Pond");
    expect(restoredMemories[0].media?.title).toBe("Walden");
    expect(restoredMemories[0].attachments).toHaveLength(1);
    expect(restoredMemories[0].attachments[0].fileName).toBe("walden.jpg");
    expect(restoredMemories[0].attachments[0].blob.size).toBe(photoBlob.size);
  });
});
