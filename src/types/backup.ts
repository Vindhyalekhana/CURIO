import type {
  MediaItem,
  LibraryEntry,
  Reflection,
  ProgressEvent,
  Collection,
  CollectionItem,
  MemoryItem,
} from "./media";

export const BACKUP_APP_IDENTIFIER = "CURIO" as const;
export const BACKUP_FORMAT_VERSION = "1.0.0" as const;
export const SUPPORTED_SCHEMA_VERSIONS = [1, 2, 3] as const;
export const MAX_BACKUP_FILE_SIZE_BYTES = 15 * 1024 * 1024; // 15 Megabytes

export interface BackupAttachmentItem {
  id: string;
  memoryId: string;
  mediaItemId: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  width?: number;
  height?: number;
  caption?: string;
  createdAt: string;
  dataBase64: string;
}

export interface BackupData {
  mediaItems: MediaItem[];
  libraryEntries: LibraryEntry[];
  reflections: Reflection[];
  progressEvents: ProgressEvent[];
  collections: Collection[];
  collectionItems: CollectionItem[];
  memories?: MemoryItem[];
  attachments?: BackupAttachmentItem[];
}

export interface BackupEnvelope {
  app: typeof BACKUP_APP_IDENTIFIER;
  version: typeof BACKUP_FORMAT_VERSION;
  appVersion?: string;
  schemaVersion: number;
  exportedAt: string;
  data: BackupData;
}

export interface BackupPreviewCounts {
  mediaItemsCount: number;
  booksCount: number;
  moviesCount: number;
  libraryEntriesCount: number;
  reflectionsCount: number;
  progressEventsCount: number;
  collectionsCount: number;
  collectionItemsCount: number;
  memoriesCount?: number;
  attachmentsCount?: number;
}

export interface BackupPreview {
  filename?: string;
  app: string;
  version: string;
  appVersion?: string;
  schemaVersion: number;
  exportedAt: string;
  counts: BackupPreviewCounts;
}

export interface BackupValidationResult {
  valid: boolean;
  errors?: string[];
  envelope?: BackupEnvelope;
  preview?: BackupPreview;
}
