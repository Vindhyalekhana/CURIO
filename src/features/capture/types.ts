export type CaptureProvider = "youtube" | "google_books" | "generic";

export interface ResolvedMetadata {
  title?: string;
  creator?: string;
  releaseYear?: number;
  description?: string;
  coverUrl?: string;
  genres: string[];
  sourceUrl: string;
  sourceProvider: CaptureProvider;
  externalId?: string;
  domain: string;
  detectedType: "book" | "movie";
}

export interface ResolveMetadataResponse {
  success: boolean;
  provider: CaptureProvider;
  detectedType: "book" | "movie";
  metadata: ResolvedMetadata;
  isGenericFallback: boolean;
  warning?: string;
  error?: string;
}
