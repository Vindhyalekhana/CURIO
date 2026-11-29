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
      externalProvider: input.externalProvider || (input.sourceProvider as any) || "manual",
      externalId: input.externalId?.trim() || undefined,
      sourceUrl: input.sourceUrl?.trim() || undefined,
      sourceProvider: input.sourceProvider || input.externalProvider || undefined,
      metadataSource: input.metadataSource || undefined,
      metadataRetrievedAt: input.metadataRetrievedAt || undefined,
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
   * Find media by source URL for duplicate detection
   */
  async findBySourceUrl(rawUrl: string): Promise<EnrichedMediaItem | undefined> {
    if (!rawUrl) return undefined;
    const trimmed = rawUrl.trim();
    const directMatch = await db.mediaItems.where("sourceUrl").equals(trimmed).first();
    if (directMatch) {
      return this.getEnrichedById(directMatch.id);
    }

    const cleanUrl = (raw: string) => {
      try {
        const u = new URL(raw.trim());
        const tracking = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "ref", "feature", "fbclid"];
        for (const t of tracking) {
          u.searchParams.delete(t);
        }
        for (const [k, v] of Array.from(u.searchParams.entries())) {
          if (v.endsWith("/")) {
            u.searchParams.set(k, v.replace(/\/+$/, ""));
          }
        }
        u.searchParams.sort();
        const search = u.searchParams.toString() ? `?${u.searchParams.toString()}` : "";
        return (u.origin + u.pathname.replace(/\/+$/, "") + search).toLowerCase();
      } catch {
        return raw.trim().toLowerCase().replace(/\/+$/, "");
      }
    };

    const targetNormalized = cleanUrl(trimmed);

    try {
      const allMedia = await db.mediaItems.toArray();
      const match = allMedia.find((m) => {
        if (!m.sourceUrl) return false;
        if (cleanUrl(m.sourceUrl) === targetNormalized) return true;

        // Special YouTube video ID comparison (e.g. youtu.be/xxx vs youtube.com/watch?v=xxx)
        try {
          const u1 = new URL(trimmed);
          const u2 = new URL(m.sourceUrl);
          const isYt1 = u1.hostname.includes("youtube.com") || u1.hostname.includes("youtu.be");
          const isYt2 = u2.hostname.includes("youtube.com") || u2.hostname.includes("youtu.be");
          if (isYt1 && isYt2) {
            const id1 = u1.searchParams.get("v") || u1.pathname.slice(1).split("/")[0];
            const id2 = u2.searchParams.get("v") || u2.pathname.slice(1).split("/")[0];
            if (id1 && id2 && id1 === id2) return true;
          }
        } catch {
          // ignore
        }
        return false;
      });

      if (match) {
        return this.getEnrichedById(match.id);
      }
    } catch {
      // ignore
    }
    return undefined;
  },

  /**
   * Find media by external provider ID
   */
  async findByExternalId(externalId: string): Promise<EnrichedMediaItem | undefined> {
    if (!externalId) return undefined;
    const media = await db.mediaItems.where("externalId").equals(externalId.trim()).first();
    if (!media) return undefined;
    return this.getEnrichedById(media.id);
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
      [
        db.mediaItems,
        db.libraryEntries,
        db.reflections,
        db.progressEvents,
        db.collectionItems,
        db.memories,
        db.memoryAttachments,
      ],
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

        // Clean up memories and binary attachments associated with this media item
        await db.memories.where("mediaItemId").equals(mediaId).delete();
        await db.memoryAttachments.where("mediaItemId").equals(mediaId).delete();

        await db.libraryEntries.where("mediaId").equals(mediaId).delete();
        await db.mediaItems.delete(mediaId);
      }
    );
  },
};
