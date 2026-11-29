import { db } from "../database";
import type {
  MemoryItem,
  MemoryAttachment,
  EnrichedMemoryItem,
  MemoryType,
} from "@/types/media";
import type { ProcessedImageResult } from "@/features/memories/services/imageProcessor";

export interface CreateMemoryParams {
  mediaItemId: string;
  memoryType: MemoryType;
  title: string;
  description?: string;
  eventDate?: string;
  quoteText?: string;
  timestamp?: string;
  pageNumber?: number;
  chapter?: string;
  location?: string;
  sortOrder?: number;
}

export const memoryRepository = {
  /**
   * Create a new memory item with optional binary attachments in an atomic Dexie transaction
   */
  async createMemory(
    params: CreateMemoryParams,
    attachments: ProcessedImageResult[] = []
  ): Promise<EnrichedMemoryItem> {
    const memoryId = crypto.randomUUID();
    const now = new Date().toISOString();

    return await db.transaction(
      "rw",
      [db.memories, db.memoryAttachments, db.mediaItems, db.libraryEntries],
      async () => {
        const createdAttachments: MemoryAttachment[] = [];
        const attachmentIds: string[] = [];

        for (const att of attachments) {
          const attachmentId = crypto.randomUUID();
          const record: MemoryAttachment = {
            id: attachmentId,
            memoryId,
            mediaItemId: params.mediaItemId,
            blob: att.blob,
            thumbnailBlob: att.thumbnailBlob,
            fileName: att.fileName,
            fileType: att.fileType,
            fileSize: att.fileSize,
            width: att.width,
            height: att.height,
            createdAt: now,
          };

          await db.memoryAttachments.add(record);
          createdAttachments.push(record);
          attachmentIds.push(attachmentId);
        }

        const memoryItem: MemoryItem = {
          id: memoryId,
          mediaItemId: params.mediaItemId,
          memoryType: params.memoryType,
          title: params.title.trim(),
          description: params.description?.trim(),
          eventDate: params.eventDate?.trim() || now.split("T")[0],
          quoteText: params.quoteText?.trim(),
          timestamp: params.timestamp?.trim(),
          pageNumber: params.pageNumber,
          chapter: params.chapter?.trim(),
          location: params.location?.trim(),
          attachmentIds,
          primaryAttachmentId: attachmentIds.length > 0 ? attachmentIds[0] : undefined,
          sortOrder: params.sortOrder ?? 0,
          createdAt: now,
          updatedAt: now,
        };

        await db.memories.add(memoryItem);

        const media = await db.mediaItems.get(params.mediaItemId);
        const entry = media
          ? await db.libraryEntries.where("mediaId").equals(media.id).first()
          : undefined;

        return {
          memory: memoryItem,
          attachments: createdAttachments,
          media,
          entry,
        };
      }
    );
  },

  /**
   * Get all memories associated with a specific media item
   */
  async getMemoriesByMediaId(mediaItemId: string): Promise<EnrichedMemoryItem[]> {
    const memories = await db.memories
      .where("mediaItemId")
      .equals(mediaItemId)
      .sortBy("sortOrder");

    if (memories.length === 0) return [];

    const media = await db.mediaItems.get(mediaItemId);
    const entry = media
      ? await db.libraryEntries.where("mediaId").equals(mediaItemId).first()
      : undefined;

    const enriched: EnrichedMemoryItem[] = [];
    for (const mem of memories) {
      const attachments = await db.memoryAttachments
        .where("memoryId")
        .equals(mem.id)
        .toArray();

      enriched.push({
        memory: mem,
        attachments,
        media,
        entry,
      });
    }

    return enriched;
  },

  /**
   * Get all memories across the entire cabinet, enriched with parent media details
   */
  async getAllEnriched(): Promise<EnrichedMemoryItem[]> {
    const memories = await db.memories.toArray();
    // Sort chronological: newest eventDate/createdAt first
    memories.sort((a, b) => {
      const dateA = a.eventDate || a.createdAt;
      const dateB = b.eventDate || b.createdAt;
      return dateB.localeCompare(dateA);
    });

    const mediaMap = new Map<string, { media: any; entry?: any }>();
    const allMedia = await db.mediaItems.toArray();
    const allEntries = await db.libraryEntries.toArray();

    for (const m of allMedia) {
      const entry = allEntries.find((e) => e.mediaId === m.id);
      mediaMap.set(m.id, { media: m, entry });
    }

    const enriched: EnrichedMemoryItem[] = [];
    for (const mem of memories) {
      const attachments = await db.memoryAttachments
        .where("memoryId")
        .equals(mem.id)
        .toArray();

      const mediaContext = mediaMap.get(mem.mediaItemId);

      enriched.push({
        memory: mem,
        attachments,
        media: mediaContext?.media,
        entry: mediaContext?.entry,
      });
    }

    return enriched;
  },

  /**
   * Update a memory with optional added/removed attachments
   */
  async updateMemory(
    memoryId: string,
    updates: Partial<Omit<MemoryItem, "id" | "mediaItemId" | "createdAt">>,
    newAttachments: ProcessedImageResult[] = [],
    removedAttachmentIds: string[] = []
  ): Promise<void> {
    const now = new Date().toISOString();

    await db.transaction("rw", [db.memories, db.memoryAttachments], async () => {
      const existing = await db.memories.get(memoryId);
      if (!existing) return;

      // 1. Delete removed attachments
      for (const id of removedAttachmentIds) {
        await db.memoryAttachments.delete(id);
      }

      // 2. Add newly uploaded attachments
      const newlyAddedIds: string[] = [];
      for (const att of newAttachments) {
        const attachmentId = crypto.randomUUID();
        await db.memoryAttachments.add({
          id: attachmentId,
          memoryId,
          mediaItemId: existing.mediaItemId,
          blob: att.blob,
          thumbnailBlob: att.thumbnailBlob,
          fileName: att.fileName,
          fileType: att.fileType,
          fileSize: att.fileSize,
          width: att.width,
          height: att.height,
          createdAt: now,
        });
        newlyAddedIds.push(attachmentId);
      }

      // 3. Compute surviving attachmentIds
      const updatedAttachmentIds = [
        ...existing.attachmentIds.filter((id) => !removedAttachmentIds.includes(id)),
        ...newlyAddedIds,
      ];

      await db.memories.update(memoryId, {
        ...updates,
        attachmentIds: updatedAttachmentIds,
        primaryAttachmentId:
          updatedAttachmentIds.length > 0 ? updatedAttachmentIds[0] : undefined,
        updatedAt: now,
      });
    });
  },

  /**
   * Delete a memory and all its binary attachments in an atomic Dexie transaction
   */
  async deleteMemory(memoryId: string): Promise<void> {
    await db.transaction("rw", [db.memories, db.memoryAttachments], async () => {
      await db.memoryAttachments.where("memoryId").equals(memoryId).delete();
      await db.memories.delete(memoryId);
    });
  },

  /**
   * Retrieve a single attachment by ID (including Blob)
   */
  async getAttachment(attachmentId: string): Promise<MemoryAttachment | undefined> {
    return await db.memoryAttachments.get(attachmentId);
  },
};
