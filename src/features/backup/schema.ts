import { z } from "zod";
import {
  BACKUP_APP_IDENTIFIER,
  BACKUP_FORMAT_VERSION,
  SUPPORTED_SCHEMA_VERSIONS,
  type BackupEnvelope,
  type BackupPreview,
  type BackupValidationResult,
} from "@/types/backup";

export const mediaItemBackupSchema = z.object({
  id: z.string().min(1, "MediaItem id is required"),
  type: z.enum(["book", "movie"]),
  title: z.string().min(1, "Media title is required"),
  creator: z.string().min(1, "Media creator is required"),
  description: z.string().optional(),
  coverUrl: z.string().optional(),
  releaseYear: z.number().int().optional(),
  genres: z.array(z.string()).default([]),
  externalProvider: z.string().optional(),
  externalId: z.string().optional(),
  sourceUrl: z.string().optional(),
  sourceProvider: z.string().optional(),
  metadataSource: z.string().optional(),
  metadataRetrievedAt: z.string().optional(),
  createdAt: z.string().min(1, "createdAt timestamp is required"),
  updatedAt: z.string().min(1, "updatedAt timestamp is required"),
});

export const libraryEntryBackupSchema = z.object({
  id: z.string().min(1, "LibraryEntry id is required"),
  mediaId: z.string().min(1, "mediaId reference is required"),
  status: z.enum([
    "want_to_read",
    "want_to_watch",
    "in_progress",
    "completed",
    "on_hold",
    "abandoned",
  ]),
  progress: z.number().min(0),
  totalUnits: z.number().min(0).optional(),
  rating: z.number().min(1).max(5).optional(),
  addedAt: z.string().min(1, "addedAt timestamp is required"),
  startedAt: z.string().optional(),
  completedAt: z.string().optional(),
});

export const reflectionBackupSchema = z.object({
  id: z.string().min(1, "Reflection id is required"),
  libraryEntryId: z.string(), // can be empty string for standalone reflection
  content: z.string().min(1, "Reflection content is required"),
  quote: z.string().optional(),
  createdAt: z.string().min(1, "createdAt timestamp is required"),
  updatedAt: z.string().min(1, "updatedAt timestamp is required"),
});

export const progressEventBackupSchema = z.object({
  id: z.string().min(1, "ProgressEvent id is required"),
  libraryEntryId: z.string().min(1, "libraryEntryId is required"),
  progress: z.number().min(0),
  recordedAt: z.string().min(1, "recordedAt timestamp is required"),
});

export const collectionBackupSchema = z.object({
  id: z.string().min(1, "Collection id is required"),
  name: z.string().min(1, "Collection name is required"),
  description: z.string().optional(),
  createdAt: z.string().min(1, "createdAt timestamp is required"),
});

export const collectionItemBackupSchema = z.object({
  id: z.string().min(1, "CollectionItem id is required"),
  collectionId: z.string().min(1, "collectionId is required"),
  libraryEntryId: z.string().min(1, "libraryEntryId is required"),
});

export const memoryBackupSchema = z.object({
  id: z.string().min(1, "Memory id is required"),
  mediaItemId: z.string().min(1, "mediaItemId is required"),
  memoryType: z.enum([
    "photograph",
    "screenshot",
    "favorite_scene",
    "favorite_passage",
    "quote",
    "personal_reflection",
    "reading_moment",
    "viewing_moment",
    "custom",
  ]),
  title: z.string().min(1, "Memory title is required"),
  description: z.string().optional(),
  eventDate: z.string().optional(),
  quoteText: z.string().optional(),
  timestamp: z.string().optional(),
  pageNumber: z.number().int().optional(),
  chapter: z.string().optional(),
  location: z.string().optional(),
  attachmentIds: z.array(z.string()).default([]),
  primaryAttachmentId: z.string().optional(),
  sortOrder: z.number().default(0),
  createdAt: z.string().min(1, "createdAt timestamp is required"),
  updatedAt: z.string().min(1, "updatedAt timestamp is required"),
});

export const attachmentBackupSchema = z.object({
  id: z.string().min(1, "Attachment id is required"),
  memoryId: z.string().min(1, "memoryId is required"),
  mediaItemId: z.string().min(1, "mediaItemId is required"),
  fileName: z.string().min(1, "fileName is required"),
  fileType: z.string().min(1, "fileType is required"),
  fileSize: z.number().min(0),
  width: z.number().optional(),
  height: z.number().optional(),
  caption: z.string().optional(),
  createdAt: z.string().min(1, "createdAt is required"),
  dataBase64: z.string().min(1, "dataBase64 payload is required"),
});

export const MAX_RECORDS_PER_TABLE = 10_000;

export const backupEnvelopeSchema = z.object({
  app: z.literal(BACKUP_APP_IDENTIFIER, {
    message: `Invalid application identifier. Expected '${BACKUP_APP_IDENTIFIER}'.`,
  }),
  version: z.literal(BACKUP_FORMAT_VERSION, {
    message: `Unsupported backup format version. Supported version is '${BACKUP_FORMAT_VERSION}'.`,
  }),
  appVersion: z.string().optional(),
  schemaVersion: z
    .number({
      message: "Database schema version must be a number.",
    })
    .int()
    .refine((v) => (SUPPORTED_SCHEMA_VERSIONS as readonly number[]).includes(v), {
      message: `Unsupported database schema version. This CURIO release only supports schema version(s): ${SUPPORTED_SCHEMA_VERSIONS.join(", ")}.`,
    }),
  exportedAt: z.string().min(1, "Export timestamp is required"),
  data: z.object({
    mediaItems: z.array(mediaItemBackupSchema).max(MAX_RECORDS_PER_TABLE, `mediaItems cannot exceed ${MAX_RECORDS_PER_TABLE} records`),
    libraryEntries: z.array(libraryEntryBackupSchema).max(MAX_RECORDS_PER_TABLE, `libraryEntries cannot exceed ${MAX_RECORDS_PER_TABLE} records`),
    reflections: z.array(reflectionBackupSchema).max(MAX_RECORDS_PER_TABLE, `reflections cannot exceed ${MAX_RECORDS_PER_TABLE} records`),
    progressEvents: z.array(progressEventBackupSchema).max(MAX_RECORDS_PER_TABLE, `progressEvents cannot exceed ${MAX_RECORDS_PER_TABLE} records`),
    collections: z.array(collectionBackupSchema).max(MAX_RECORDS_PER_TABLE, `collections cannot exceed ${MAX_RECORDS_PER_TABLE} records`),
    collectionItems: z.array(collectionItemBackupSchema).max(MAX_RECORDS_PER_TABLE, `collectionItems cannot exceed ${MAX_RECORDS_PER_TABLE} records`),
    memories: z.array(memoryBackupSchema).max(MAX_RECORDS_PER_TABLE, `memories cannot exceed ${MAX_RECORDS_PER_TABLE} records`).optional().default([]),
    attachments: z.array(attachmentBackupSchema).max(MAX_RECORDS_PER_TABLE, `attachments cannot exceed ${MAX_RECORDS_PER_TABLE} records`).optional().default([]),
  }),
});

/**
 * Validates a parsed backup envelope for Zod structure, duplicate IDs, and referential integrity
 */
export function validateBackupEnvelope(raw: unknown, filename?: string): BackupValidationResult {
  const parseResult = backupEnvelopeSchema.safeParse(raw);

  if (!parseResult.success) {
    const errorMessages = parseResult.error.issues.map(
      (issue) => `${issue.path.map(String).join(".") || "root"}: ${issue.message}`
    );
    return {
      valid: false,
      errors: errorMessages,
    };
  }

  const envelope = parseResult.data as BackupEnvelope;
  const errors: string[] = [];

  // 1. Check for Duplicate IDs within each table
  const checkDuplicateIds = (table: { id: string }[], tableName: string) => {
    const seen = new Set<string>();
    for (const item of table) {
      if (seen.has(item.id)) {
        errors.push(`Duplicate ID detected in ${tableName}: '${item.id}'.`);
      }
      seen.add(item.id);
    }
  };

  checkDuplicateIds(envelope.data.mediaItems, "mediaItems");
  checkDuplicateIds(envelope.data.libraryEntries, "libraryEntries");
  checkDuplicateIds(envelope.data.reflections, "reflections");
  checkDuplicateIds(envelope.data.progressEvents, "progressEvents");
  checkDuplicateIds(envelope.data.collections, "collections");
  checkDuplicateIds(envelope.data.collectionItems, "collectionItems");
  if (envelope.data.memories) {
    checkDuplicateIds(envelope.data.memories, "memories");
  }
  if (envelope.data.attachments) {
    checkDuplicateIds(envelope.data.attachments, "attachments");
  }

  // 2. Referential Integrity Validation
  const mediaIds = new Set(envelope.data.mediaItems.map((m) => m.id));
  const entryIds = new Set(envelope.data.libraryEntries.map((e) => e.id));
  const collectionIds = new Set(envelope.data.collections.map((c) => c.id));
  const memoryIds = new Set((envelope.data.memories || []).map((m) => m.id));

  // Check memories -> mediaItem
  for (const mem of envelope.data.memories || []) {
    if (!mediaIds.has(mem.mediaItemId)) {
      errors.push(
        `Broken reference: Memory '${mem.id}' references non-existent mediaItemId '${mem.mediaItemId}'.`
      );
    }
  }

  // Check attachments -> mediaItem and memory
  for (const att of envelope.data.attachments || []) {
    if (!mediaIds.has(att.mediaItemId)) {
      errors.push(
        `Broken reference: Attachment '${att.id}' references non-existent mediaItemId '${att.mediaItemId}'.`
      );
    }
    if (!memoryIds.has(att.memoryId)) {
      errors.push(
        `Broken reference: Attachment '${att.id}' references non-existent memoryId '${att.memoryId}'.`
      );
    }
  }

  // Check libraryEntry -> mediaItem
  for (const entry of envelope.data.libraryEntries) {
    if (!mediaIds.has(entry.mediaId)) {
      errors.push(
        `Broken reference: LibraryEntry '${entry.id}' references non-existent mediaId '${entry.mediaId}'.`
      );
    }
  }

  // Check reflection -> libraryEntry (only if libraryEntryId is not empty string or whitespace)
  for (const ref of envelope.data.reflections) {
    const trimmedEntryId = ref.libraryEntryId?.trim();
    if (trimmedEntryId && !entryIds.has(trimmedEntryId)) {
      errors.push(
        `Broken reference: Reflection '${ref.id}' references non-existent libraryEntryId '${ref.libraryEntryId}'.`
      );
    }
  }

  // Check progressEvent -> libraryEntry
  for (const pe of envelope.data.progressEvents) {
    if (!entryIds.has(pe.libraryEntryId)) {
      errors.push(
        `Broken reference: ProgressEvent '${pe.id}' references non-existent libraryEntryId '${pe.libraryEntryId}'.`
      );
    }
  }

  // Check collectionItem -> collection and libraryEntry
  for (const ci of envelope.data.collectionItems) {
    if (!collectionIds.has(ci.collectionId)) {
      errors.push(
        `Broken reference: CollectionItem '${ci.id}' references non-existent collectionId '${ci.collectionId}'.`
      );
    }
    if (!entryIds.has(ci.libraryEntryId)) {
      errors.push(
        `Broken reference: CollectionItem '${ci.id}' references non-existent libraryEntryId '${ci.libraryEntryId}'.`
      );
    }
  }

  if (errors.length > 0) {
    return {
      valid: false,
      errors,
    };
  }

  // Build Preview
  const booksCount = envelope.data.mediaItems.filter((m) => m.type === "book").length;
  const moviesCount = envelope.data.mediaItems.filter((m) => m.type === "movie").length;

  const preview: BackupPreview = {
    filename,
    app: envelope.app,
    version: envelope.version,
    appVersion: envelope.appVersion,
    schemaVersion: envelope.schemaVersion,
    exportedAt: envelope.exportedAt,
    counts: {
      mediaItemsCount: envelope.data.mediaItems.length,
      booksCount,
      moviesCount,
      libraryEntriesCount: envelope.data.libraryEntries.length,
      reflectionsCount: envelope.data.reflections.length,
      progressEventsCount: envelope.data.progressEvents.length,
      collectionsCount: envelope.data.collections.length,
      collectionItemsCount: envelope.data.collectionItems.length,
      memoriesCount: (envelope.data.memories || []).length,
      attachmentsCount: (envelope.data.attachments || []).length,
    },
  };

  return {
    valid: true,
    envelope,
    preview,
  };
}
