import { db } from "../database";
import type {
  MediaItem,
  LibraryEntry,
  EnrichedMediaItem,
  CreateMediaInput,
  MediaStatus,
  MediaType,
} from "@/types/media";

export const mediaRepository = {
  /**
   * Create a new media item along with its initial library entry
   */
  async createMediaWithEntry(input: CreateMediaInput): Promise<EnrichedMediaItem> {
    const now = new Date().toISOString();
    const mediaId = crypto.randomUUID();
    const entryId = crypto.randomUUID();

    const media: MediaItem = {
      id: mediaId,
      type: input.type,
      title: input.title.trim(),
      creator: input.creator.trim(),
      description: input.description?.trim() || undefined,
      coverUrl: input.coverUrl?.trim() || undefined,
      releaseYear: input.releaseYear,
      genres: input.genres ? [...input.genres] : [],
      externalProvider: "manual",
      createdAt: now,
      updatedAt: now,
    };

    const entry: LibraryEntry = {
      id: entryId,
      mediaId: mediaId,
      status: input.status,
      progress: input.progress ?? 0,
      totalUnits: input.totalUnits,
      rating: input.rating,
      addedAt: now,
      completedAt: input.status === "completed" ? now : undefined,
    };

    await db.transaction("rw", [db.mediaItems, db.libraryEntries], async () => {
      await db.mediaItems.add(media);
      await db.libraryEntries.add(entry);
    });

    return { media, entry };
  },

  /**
   * Retrieve all media items paired with their corresponding library entry
   */
  async getAllEnriched(): Promise<EnrichedMediaItem[]> {
    const [mediaItems, libraryEntries] = await Promise.all([
      db.mediaItems.toArray(),
      db.libraryEntries.toArray(),
    ]);

    const entryMap = new Map<string, LibraryEntry>();
    for (const entry of libraryEntries) {
      entryMap.set(entry.mediaId, entry);
    }

    const enriched: EnrichedMediaItem[] = [];
    for (const media of mediaItems) {
      const entry = entryMap.get(media.id);
      if (entry) {
        enriched.push({ media, entry });
      }
    }

    return enriched.sort(
      (a, b) =>
        new Date(b.entry.addedAt).getTime() - new Date(a.entry.addedAt).getTime()
    );
  },

  /**
   * Retrieve single item by media ID
   */
  async getEnrichedById(mediaId: string): Promise<EnrichedMediaItem | undefined> {
    const media = await db.mediaItems.get(mediaId);
    if (!media) return undefined;

    const entry = await db.libraryEntries.where("mediaId").equals(mediaId).first();
    if (!entry) return undefined;

    return { media, entry };
  },

  /**
   * Retrieve media filtered by media type ('book' or 'movie')
   */
  async getByType(type: MediaType): Promise<EnrichedMediaItem[]> {
    const all = await this.getAllEnriched();
    return all.filter((item) => item.media.type === type);
  },

  /**
   * Update descriptive attributes of a MediaItem
   */
  async updateMedia(
    mediaId: string,
    updates: Partial<Omit<MediaItem, "id" | "createdAt">>
  ): Promise<void> {
    const now = new Date().toISOString();
    await db.mediaItems.update(mediaId, {
      ...updates,
      updatedAt: now,
    });
  },

  /**
   * Update tracking attributes of a LibraryEntry
   */
  async updateEntry(
    entryId: string,
    updates: Partial<Omit<LibraryEntry, "id" | "mediaId">>
  ): Promise<void> {
    await db.libraryEntries.update(entryId, updates);
  },

  /**
   * Update status with automatic completion timestamp logic
   */
  async updateStatus(entryId: string, status: MediaStatus): Promise<void> {
    const updates: Partial<LibraryEntry> = { status };
    if (status === "completed") {
      updates.completedAt = new Date().toISOString();
    } else {
      updates.completedAt = undefined;
    }
    await db.libraryEntries.update(entryId, updates);
  },

  /**
   * Update progress units and auto-complete if target reached
   */
  async updateProgress(
    entryId: string,
    progress: number,
    totalUnits?: number
  ): Promise<void> {
    const updates: Partial<LibraryEntry> = { progress };
    if (totalUnits !== undefined) {
      updates.totalUnits = totalUnits;
    }

    if (totalUnits && progress >= totalUnits && progress > 0) {
      updates.status = "completed";
      updates.completedAt = new Date().toISOString();
    }

    await db.libraryEntries.update(entryId, updates);
  },

  /**
   * Update 1-5 star personal rating
   */
  async updateRating(entryId: string, rating: number): Promise<void> {
    await db.libraryEntries.update(entryId, { rating });
  },

  /**
   * Delete media item and its corresponding library entries, reflections, progress events & collection associations
   */
  async deleteMedia(mediaId: string): Promise<void> {
    await db.transaction(
      "rw",
      [db.mediaItems, db.libraryEntries, db.reflections, db.progressEvents, db.collectionItems],
      async () => {
        const entries = await db.libraryEntries
          .where("mediaId")
          .equals(mediaId)
          .toArray();

        for (const entry of entries) {
          await db.reflections.where("libraryEntryId").equals(entry.id).delete();
          await db.progressEvents.where("libraryEntryId").equals(entry.id).delete();
          await db.collectionItems.where("libraryEntryId").equals(entry.id).delete();
        }

        await db.libraryEntries.where("mediaId").equals(mediaId).delete();
        await db.mediaItems.delete(mediaId);
      }
    );
  },
};
