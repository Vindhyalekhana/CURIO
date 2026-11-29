import Dexie, { type Table } from "dexie";
import type {
  MediaItem,
  LibraryEntry,
  Reflection,
  ProgressEvent,
  Collection,
  CollectionItem,
  MemoryItem,
  MemoryAttachment,
} from "@/types/media";

export class CurioDatabase extends Dexie {
  mediaItems!: Table<MediaItem, string>;
  libraryEntries!: Table<LibraryEntry, string>;
  reflections!: Table<Reflection, string>;
  progressEvents!: Table<ProgressEvent, string>;
  collections!: Table<Collection, string>;
  collectionItems!: Table<CollectionItem, string>;
  memories!: Table<MemoryItem, string>;
  memoryAttachments!: Table<MemoryAttachment, string>;

  constructor() {
    super("CurioLocalDatabase");

    this.version(1).stores({
      mediaItems: "id, type, title, creator, releaseYear, *genres, createdAt",
      libraryEntries: "id, mediaId, status, rating, addedAt, completedAt",
      reflections: "id, libraryEntryId, createdAt",
      progressEvents: "id, libraryEntryId, recordedAt",
      collections: "id, name, createdAt",
      collectionItems: "id, collectionId, libraryEntryId",
    });

    // Version 2: Index sourceUrl and externalId on mediaItems for M7 Quick Capture & duplicate detection
    this.version(2).stores({
      mediaItems: "id, type, title, creator, releaseYear, *genres, sourceUrl, externalId, createdAt",
      libraryEntries: "id, mediaId, status, rating, addedAt, completedAt",
      reflections: "id, libraryEntryId, createdAt",
      progressEvents: "id, libraryEntryId, recordedAt",
      collections: "id, name, createdAt",
      collectionItems: "id, collectionId, libraryEntryId",
    });

    // Version 3: Memories & Moments (M8) with dedicated binary attachments
    this.version(3).stores({
      mediaItems: "id, type, title, creator, releaseYear, *genres, sourceUrl, externalId, createdAt",
      libraryEntries: "id, mediaId, status, rating, addedAt, completedAt",
      reflections: "id, libraryEntryId, createdAt",
      progressEvents: "id, libraryEntryId, recordedAt",
      collections: "id, name, createdAt",
      collectionItems: "id, collectionId, libraryEntryId",
      memories: "id, mediaItemId, memoryType, eventDate, sortOrder, createdAt",
      memoryAttachments: "id, memoryId, mediaItemId, fileType, createdAt",
    });
  }
}

let dbInstance: CurioDatabase | null = null;

export function getDatabase(): CurioDatabase {
  if (typeof window === "undefined") {
    // Return instance for test/SSR runner when window is not defined
    if (!dbInstance) {
      dbInstance = new CurioDatabase();
    }
    return dbInstance;
  }

  if (!dbInstance) {
    dbInstance = new CurioDatabase();
  }
  return dbInstance;
}

export const db = getDatabase();
