import { db } from "../database";
import type {
  Collection,
  CollectionItem,
  EnrichedCollection,
  EnrichedMediaItem,
  MediaItem,
  LibraryEntry,
} from "@/types/media";

export interface CreateCollectionInput {
  name: string;
  description?: string;
}

export const collectionRepository = {
  /**
   * Create a new named collection
   */
  async createCollection(input: CreateCollectionInput): Promise<Collection> {
    const trimmedName = input.name.trim();
    if (!trimmedName) {
      throw new Error("Collection name is required.");
    }

    const collection: Collection = {
      id: crypto.randomUUID(),
      name: trimmedName,
      description: input.description?.trim() || undefined,
      createdAt: new Date().toISOString(),
    };

    await db.collections.add(collection);
    return collection;
  },

  /**
   * Retrieve all collections, sorted newest-first
   */
  async getAll(): Promise<Collection[]> {
    const list = await db.collections.toArray();
    return list.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },

  /**
   * Retrieve a single collection by ID
   */
  async getById(id: string): Promise<Collection | undefined> {
    return db.collections.get(id);
  },

  /**
   * Update name or description of an existing collection
   */
  async updateCollection(
    id: string,
    updates: { name?: string; description?: string }
  ): Promise<void> {
    const patch: Partial<Collection> = {};
    if (updates.name !== undefined) {
      const trimmed = updates.name.trim();
      if (!trimmed) throw new Error("Collection name cannot be empty.");
      patch.name = trimmed;
    }
    if (updates.description !== undefined) {
      patch.description = updates.description.trim() || undefined;
    }

    await db.collections.update(id, patch);
  },

  /**
   * Delete a collection and all of its associated membership records
   */
  async deleteCollection(id: string): Promise<void> {
    await db.transaction("rw", [db.collections, db.collectionItems], async () => {
      await db.collectionItems.where("collectionId").equals(id).delete();
      await db.collections.delete(id);
    });
  },

  /**
   * Add a media item (by libraryEntryId) to a collection, preventing duplicates
   */
  async addMediaToCollection(
    collectionId: string,
    libraryEntryId: string
  ): Promise<CollectionItem> {
    // Check if membership already exists to prevent duplicates
    const existing = await db.collectionItems
      .where("collectionId")
      .equals(collectionId)
      .and((item) => item.libraryEntryId === libraryEntryId)
      .first();

    if (existing) {
      return existing;
    }

    const item: CollectionItem = {
      id: crypto.randomUUID(),
      collectionId,
      libraryEntryId,
    };

    await db.collectionItems.add(item);
    return item;
  },

  /**
   * Remove a media item from a collection
   */
  async removeMediaFromCollection(
    collectionId: string,
    libraryEntryId: string
  ): Promise<void> {
    await db.collectionItems
      .where("collectionId")
      .equals(collectionId)
      .and((item) => item.libraryEntryId === libraryEntryId)
      .delete();
  },

  /**
   * Get all enriched media items belonging to a collection
   */
  async getItemsInCollection(collectionId: string): Promise<EnrichedMediaItem[]> {
    const memberships = await db.collectionItems
      .where("collectionId")
      .equals(collectionId)
      .toArray();

    if (memberships.length === 0) return [];

    const entryIds = memberships.map((m) => m.libraryEntryId);
    const [entries, mediaItems] = await Promise.all([
      db.libraryEntries.where("id").anyOf(entryIds).toArray(),
      db.mediaItems.toArray(),
    ]);

    const mediaMap = new Map<string, MediaItem>();
    for (const m of mediaItems) {
      mediaMap.set(m.id, m);
    }

    const enriched: EnrichedMediaItem[] = [];
    for (const entry of entries) {
      const media = mediaMap.get(entry.mediaId);
      if (media) {
        enriched.push({ media, entry });
      }
    }

    return enriched;
  },

  /**
   * Get all collections that contain a specific media item (by libraryEntryId)
   */
  async getCollectionsForMedia(libraryEntryId: string): Promise<Collection[]> {
    const memberships = await db.collectionItems
      .where("libraryEntryId")
      .equals(libraryEntryId)
      .toArray();

    if (memberships.length === 0) return [];

    const collectionIds = memberships.map((m) => m.collectionId);
    return db.collections.where("id").anyOf(collectionIds).toArray();
  },

  /**
   * Retrieve all collections enriched with their constituent media items
   */
  async getAllEnriched(): Promise<EnrichedCollection[]> {
    const collections = await this.getAll();
    const result: EnrichedCollection[] = [];

    for (const col of collections) {
      const items = await this.getItemsInCollection(col.id);
      result.push({ collection: col, items });
    }

    return result;
  },
};
