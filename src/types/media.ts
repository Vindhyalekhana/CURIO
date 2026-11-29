import { z } from "zod";

export type MediaType = "book" | "movie";

export type MediaStatus =
  | "want_to_read"
  | "want_to_watch"
  | "in_progress"
  | "completed"
  | "on_hold"
  | "abandoned";

export interface MediaItem {
  id: string;
  type: MediaType;
  title: string;
  creator: string;
  description?: string;
  coverUrl?: string;
  releaseYear?: number;
  genres: string[];
  externalProvider?: "google_books" | "tmdb" | "manual" | "youtube" | "generic" | string;
  externalId?: string;
  sourceUrl?: string;
  sourceProvider?: string;
  metadataSource?: string;
  metadataRetrievedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface LibraryEntry {
  id: string;
  mediaId: string;
  status: MediaStatus;
  progress: number;
  totalUnits?: number;
  rating?: number;
  addedAt: string;
  startedAt?: string;
  completedAt?: string;
}

export interface Reflection {
  id: string;
  libraryEntryId: string;    // empty string for standalone entries
  content: string;
  quote?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProgressEvent {
  id: string;
  libraryEntryId: string;
  progress: number;
  recordedAt: string;
}

export interface Collection {
  id: string;
  name: string;
  description?: string;
  createdAt: string;
}

export interface CollectionItem {
  id: string;
  collectionId: string;
  libraryEntryId: string;
}

export interface EnrichedMediaItem {
  media: MediaItem;
  entry: LibraryEntry;
}

export interface EnrichedCollection {
  collection: Collection;
  items: EnrichedMediaItem[];
}

export type MemoryType =
  | "photograph"
  | "screenshot"
  | "favorite_scene"
  | "favorite_passage"
  | "quote"
  | "personal_reflection"
  | "reading_moment"
  | "viewing_moment"
  | "custom";

export interface MemoryItem {
  id: string;
  mediaItemId: string;
  memoryType: MemoryType;
  title: string;
  description?: string;
  eventDate?: string;
  quoteText?: string;
  timestamp?: string; // For movie scenes, e.g. "01:24:35"
  pageNumber?: number; // For books, e.g. 248
  chapter?: string; // For books, e.g. "Chapter IV"
  location?: string; // Where it happened
  attachmentIds: string[];
  primaryAttachmentId?: string;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface MemoryAttachment {
  id: string;
  memoryId: string;
  mediaItemId: string;
  blob: Blob;
  thumbnailBlob?: Blob;
  fileName: string;
  fileType: string;
  fileSize: number;
  width?: number;
  height?: number;
  caption?: string;
  createdAt: string;
}

export interface EnrichedMemoryItem {
  memory: MemoryItem;
  attachments: MemoryAttachment[];
  media?: MediaItem;
  entry?: LibraryEntry;
}

// Enriched reflection carries denormalised media context (title, type, creator)
export interface EnrichedReflection {
  reflection: Reflection;
  media?: MediaItem;
  entry?: LibraryEntry;
}

// Validation schemas
export const createMediaSchema = z.object({
  type: z.enum(["book", "movie"]),
  title: z.string().min(1, "Title is required").max(300),
  creator: z.string().min(1, "Author or Director is required").max(200),
  description: z.string().max(2000).optional(),
  coverUrl: z.string().url("Must be a valid URL").or(z.literal("")).optional(),
  releaseYear: z.number().int().min(1000).max(2100).optional(),
  genres: z.array(z.string()).default([]),
  externalProvider: z.string().optional(),
  externalId: z.string().optional(),
  sourceUrl: z.string().url("Must be a valid URL").or(z.literal("")).optional(),
  sourceProvider: z.string().optional(),
  metadataSource: z.string().optional(),
  metadataRetrievedAt: z.string().optional(),
  status: z.enum([
    "want_to_read",
    "want_to_watch",
    "in_progress",
    "completed",
    "on_hold",
    "abandoned",
  ]),
  progress: z.number().min(0).default(0),
  totalUnits: z.number().min(0).optional(),
  rating: z.number().min(1).max(5).optional(),
});

export const createReflectionSchema = z.object({
  libraryEntryId: z.string().optional(),
  content: z.string().min(1, "Reflection content is required").max(10000),
  quote: z.string().max(1000).optional(),
});

export const createMemorySchema = z.object({
  mediaItemId: z.string().min(1, "Media item reference is required"),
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
  title: z.string().min(1, "Title is required").max(300),
  description: z.string().max(10000).optional(),
  eventDate: z.string().optional(),
  quoteText: z.string().max(3000).optional(),
  timestamp: z.string().max(50).optional(),
  pageNumber: z.number().int().min(1).optional(),
  chapter: z.string().max(200).optional(),
  location: z.string().max(200).optional(),
  sortOrder: z.number().default(0),
});

export type CreateMediaInput = z.input<typeof createMediaSchema>;
export type CreateMediaOutput = z.output<typeof createMediaSchema>;
export type CreateReflectionInput = z.infer<typeof createReflectionSchema>;
export type CreateMemoryInput = z.infer<typeof createMemorySchema>;
