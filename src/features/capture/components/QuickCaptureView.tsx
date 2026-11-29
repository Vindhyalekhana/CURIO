"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Link as LinkIcon,
  Sparkles,
  Clipboard,
  AlertTriangle,
  Check,
  BookOpen,
  Film,
  Star,
  ExternalLink,
  FolderOpen,
  ArrowLeft,
} from "lucide-react";
import { mediaRepository } from "@/db/repositories/mediaRepository";
import { collectionRepository } from "@/db/repositories/collectionRepository";
import type {
  MediaType,
  MediaStatus,
  EnrichedMediaItem,
  Collection,
} from "@/types/media";
import type { ResolveMetadataResponse, ResolvedMetadata } from "../types";
import { BookCoverFallback } from "@/features/media/components/BookCoverFallback";
import { MoviePosterFallback } from "@/features/media/components/MoviePosterFallback";

export function QuickCaptureView() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [urlInput, setUrlInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [warningMessage, setWarningMessage] = useState<string | null>(null);

  // Resolved metadata state
  const [resolved, setResolved] = useState<ResolvedMetadata | null>(null);
  const [duplicateItem, setDuplicateItem] = useState<EnrichedMediaItem | null>(null);

  // Form fields
  const [mediaType, setMediaType] = useState<MediaType>("book");
  const [title, setTitle] = useState("");
  const [creator, setCreator] = useState("");
  const [releaseYear, setReleaseYear] = useState<string>("");
  const [genres, setGenres] = useState("");
  const [description, setDescription] = useState("");
  const [coverUrl, setCoverUrl] = useState("");
  const [status, setStatus] = useState<MediaStatus>("want_to_read");
  const [rating, setRating] = useState<number>(0);
  const [progress, setProgress] = useState<string>("0");
  const [totalUnits, setTotalUnits] = useState<string>("");

  // Collections
  const [availableCollections, setAvailableCollections] = useState<Collection[]>([]);
  const [selectedCollectionId, setSelectedCollectionId] = useState<string>("");

  // Saving state
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Handle Web Share Target search parameters (?url=...&title=...&text=...)
  useEffect(() => {
    collectionRepository.getAll().then((cols) => setAvailableCollections(cols));

    const paramUrl = searchParams.get("url");
    const paramText = searchParams.get("text");
    const paramTitle = searchParams.get("title");

    // Look for URL in url param first, then in text param
    let incomingUrl = paramUrl || "";
    if (!incomingUrl && paramText) {
      const match = paramText.match(/https?:\/\/[^\s]+/i);
      if (match) {
        incomingUrl = match[0];
      }
    }

    if (incomingUrl && incomingUrl.trim()) {
      setUrlInput(incomingUrl.trim());
      handleResolve(incomingUrl.trim(), paramTitle || undefined);
    }
  }, [searchParams]);

  const handlePasteClipboard = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.readText) {
        const text = await navigator.clipboard.readText();
        if (text && text.trim()) {
          setUrlInput(text.trim());
          setErrorMessage(null);
        }
      }
    } catch {
      setErrorMessage("Clipboard access was denied. Please paste manually into the input box.");
    }
  };

  const handleResolve = async (urlToFetch?: string, fallbackTitle?: string) => {
    const targetUrl = (urlToFetch || urlInput).trim();
    if (!targetUrl) {
      setErrorMessage("Please enter or paste a valid URL.");
      return;
    }

    try {
      setIsLoading(true);
      setErrorMessage(null);
      setWarningMessage(null);
      setDuplicateItem(null);

      // Check duplicates
      const existing = await mediaRepository.findBySourceUrl(targetUrl);
      if (existing) {
        setDuplicateItem(existing);
      }

      const res = await fetch("/api/metadata/resolve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: targetUrl }),
      });

      const data: ResolveMetadataResponse = await res.json();

      if (!res.ok || !data.success) {
        setErrorMessage(data.error || "Failed to resolve metadata from the link.");
        setIsLoading(false);
        return;
      }

      setResolved(data.metadata);
      setMediaType(data.detectedType);
      setTitle(data.metadata.title || fallbackTitle || "");
      setCreator(data.metadata.creator || "");
      setReleaseYear(data.metadata.releaseYear ? String(data.metadata.releaseYear) : "");
      setGenres(data.metadata.genres ? data.metadata.genres.join(", ") : "");
      setDescription(data.metadata.description || "");
      setCoverUrl(data.metadata.coverUrl || "");
      setStatus(data.detectedType === "book" ? "want_to_read" : "want_to_watch");

      if (data.warning) {
        setWarningMessage(data.warning);
      }
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : "A network error occurred while connecting to the metadata service.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setErrorMessage("Please provide a title.");
      return;
    }
    if (!creator.trim()) {
      setErrorMessage(mediaType === "book" ? "Please provide an author." : "Please provide a creator or director.");
      return;
    }

    try {
      setIsSaving(true);
      setErrorMessage(null);

      const parsedGenres = genres
        .split(",")
        .map((g) => g.trim())
        .filter(Boolean);

      const newMedia = await mediaRepository.createMediaWithEntry({
        type: mediaType,
        title: title.trim(),
        creator: creator.trim(),
        description: description.trim() || undefined,
        coverUrl: coverUrl.trim() || undefined,
        releaseYear: releaseYear ? parseInt(releaseYear, 10) : undefined,
        genres: parsedGenres,
        status,
        progress: parseFloat(progress) || 0,
        totalUnits: totalUnits ? parseFloat(totalUnits) : undefined,
        rating: rating > 0 ? rating : undefined,
        sourceUrl: resolved?.sourceUrl || urlInput.trim(),
        sourceProvider: resolved?.sourceProvider || "generic",
        externalId: resolved?.externalId || undefined,
        metadataSource: resolved?.sourceProvider,
        metadataRetrievedAt: new Date().toISOString(),
      });

      if (selectedCollectionId && newMedia.entry.id) {
        await collectionRepository.addMediaToCollection(selectedCollectionId, newMedia.entry.id);
      }

      setSaveSuccess(true);
      setTimeout(() => {
        router.push(mediaType === "book" ? "/library" : "/cinema");
      }, 700);
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : "Failed to record curiosity into local database.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-12">
      {/* Top Breadcrumb & Header */}
      <div className="flex items-center justify-between border-b border-[#E3D9C6] pb-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-sans font-medium text-mahogany hover:text-walnut transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Cabinet</span>
        </Link>
        <span className="text-[10px] uppercase font-sans font-bold tracking-[0.2em] text-brass">
          Universal Link Capture (M7)
        </span>
      </div>

      <div className="bg-[#FFFFFF] border-2 border-[#D7C5A6] rounded-xs shadow-md p-6 sm:p-8 space-y-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-sm bg-parchment border border-brass/40 flex items-center justify-center text-walnut shadow-xs">
              <LinkIcon className="w-5 h-5 text-brass" />
            </div>
            <div>
              <h1 className="font-serif text-3xl font-bold tracking-wide text-walnut">
                Capture a Link
              </h1>
              <p className="text-xs font-sans text-mahogany tracking-wider">
                Paste any web link or share from an external app to catalog into your archive.
              </p>
            </div>
          </div>
        </div>

        {/* Step 1: Ingestion Input */}
        {!resolved ? (
          <div className="space-y-6 pt-2">
            <div>
              <label
                htmlFor="capture-url-input"
                className="block text-xs uppercase font-sans font-semibold tracking-wider text-walnut mb-2"
              >
                Website Address (URL)
              </label>
              <div className="relative flex items-center">
                <input
                  id="capture-url-input"
                  type="url"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=... or books.google.com..."
                  className="w-full bg-[#FFFFFF] border border-[#D7C5A6] rounded-xs px-4 py-3 text-sm font-mono text-walnut placeholder:text-walnut/40 focus:outline-hidden focus:border-brass pr-24"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleResolve();
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={handlePasteClipboard}
                  className="absolute right-2 px-2.5 py-1.5 text-xs font-sans font-medium bg-[#F1E7D3] hover:bg-[#E7DABF] text-walnut rounded-xs border border-brass/30 flex items-center gap-1 transition-colors"
                >
                  <Clipboard className="w-3.5 h-3.5 text-brass" />
                  <span>Paste</span>
                </button>
              </div>
            </div>

            {errorMessage && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-800 text-xs rounded-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <div className="p-4 bg-[#F8F5EF] rounded-xs border border-[#E8DFCF] space-y-2">
              <span className="text-[11px] font-sans uppercase font-bold text-mahogany tracking-wider block">
                Intelligent Recognition Adapters:
              </span>
              <div className="flex flex-wrap gap-2 pt-1 text-xs font-sans">
                <span className="px-2.5 py-1 bg-white border border-[#D7C5A6] text-walnut rounded-xs flex items-center gap-1.5 shadow-2xs">
                  <Film className="w-3.5 h-3.5 text-burgundy" /> YouTube Video & Shorts
                </span>
                <span className="px-2.5 py-1 bg-white border border-[#D7C5A6] text-walnut rounded-xs flex items-center gap-1.5 shadow-2xs">
                  <BookOpen className="w-3.5 h-3.5 text-brass" /> Google Books Volumes
                </span>
                <span className="px-2.5 py-1 bg-white border border-[#D7C5A6] text-walnut rounded-xs flex items-center gap-1.5 shadow-2xs">
                  <ExternalLink className="w-3.5 h-3.5 text-mahogany" /> Any General URL (IMDb, Goodreads, Articles)
                </span>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => handleResolve()}
                disabled={isLoading || !urlInput.trim()}
                className="w-full sm:w-auto px-7 py-3 bg-walnut hover:bg-[#3E3023] text-[#F1E7D3] font-sans text-sm font-medium tracking-wide rounded-xs flex items-center justify-center gap-2 shadow-xs transition-colors disabled:opacity-50"
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-[#F1E7D3] border-t-transparent rounded-full animate-spin" />
                    <span>Querying Archives...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-brass" />
                    <span>Retrieve & Review Metadata</span>
                  </>
                )}
              </button>
            </div>
          </div>
        ) : (
          /* Step 2: Metadata Review Form */
          <form onSubmit={handleSave} className="space-y-6 pt-2">
            {duplicateItem && (
              <div className="p-3.5 bg-amber-50 border border-amber-200 text-amber-900 rounded-xs text-xs space-y-1.5">
                <div className="flex items-center gap-1.5 font-bold">
                  <AlertTriangle className="w-4 h-4 text-amber-700" />
                  <span>Existing Curiosity Detected</span>
                </div>
                <p>
                  This work is already in your cabinet as &ldquo;{duplicateItem.media.title}&rdquo; by {duplicateItem.media.creator}. You can proceed to save another copy or update your details.
                </p>
              </div>
            )}

            {warningMessage && (
              <div className="p-3 bg-amber-50/70 border border-amber-200/80 text-amber-900 text-xs rounded-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>{warningMessage}</span>
              </div>
            )}

            {errorMessage && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-800 text-xs rounded-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <div>
              <label className="block text-xs uppercase font-sans font-semibold tracking-wider text-walnut mb-2">
                Target Environment
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setMediaType("book")}
                  className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xs border text-sm font-sans font-medium transition-all ${
                    mediaType === "book"
                      ? "bg-walnut text-[#F1E7D3] border-walnut shadow-xs"
                      : "bg-[#FFFFFF] text-walnut border-[#D7C5A6] hover:bg-parchment/40"
                  }`}
                >
                  <BookOpen className="w-4 h-4 text-brass" />
                  <span>The Library (Book)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMediaType("movie")}
                  className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xs border text-sm font-sans font-medium transition-all ${
                    mediaType === "movie"
                      ? "bg-burgundy text-[#F1E7D3] border-burgundy shadow-xs"
                      : "bg-[#FFFFFF] text-walnut border-[#D7C5A6] hover:bg-parchment/40"
                  }`}
                >
                  <Film className="w-4 h-4 text-brass" />
                  <span>The Cinema (Film/Video)</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="flex flex-col items-center">
                <div className="w-36 h-52 relative border border-[#D7C5A6] rounded-xs shadow-md overflow-hidden bg-[#F1E7D3] flex items-center justify-center">
                  {coverUrl ? (
                    <img
                      src={coverUrl}
                      alt={title || "Cover Preview"}
                      className="w-full h-full object-cover"
                      onError={() => setCoverUrl("")}
                    />
                  ) : mediaType === "book" ? (
                    <BookCoverFallback title={title || "Untitled"} creator={creator || "Author Unknown"} releaseYear={releaseYear ? parseInt(releaseYear, 10) : undefined} />
                  ) : (
                    <MoviePosterFallback title={title || "Untitled"} creator={creator || "Director"} releaseYear={releaseYear ? parseInt(releaseYear, 10) : undefined} />
                  )}
                </div>
                <div className="w-full mt-3">
                  <label className="block text-[10px] uppercase font-sans font-semibold text-mahogany tracking-wider mb-1">
                    Cover Image URL
                  </label>
                  <input
                    type="url"
                    value={coverUrl}
                    onChange={(e) => setCoverUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full bg-[#FFFFFF] border border-[#D7C5A6] rounded-xs px-2.5 py-1.5 text-xs font-mono text-walnut"
                  />
                </div>
              </div>

              <div className="md:col-span-2 space-y-4">
                <div>
                  <label className="block text-xs uppercase font-sans font-semibold tracking-wider text-walnut mb-1">
                    Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full bg-[#FFFFFF] border border-[#D7C5A6] rounded-xs px-3 py-2 text-base font-serif font-bold text-walnut focus:outline-hidden focus:border-brass"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs uppercase font-sans font-semibold tracking-wider text-walnut mb-1">
                      {mediaType === "book" ? "Author *" : "Director / Creator *"}
                    </label>
                    <input
                      type="text"
                      required
                      value={creator}
                      onChange={(e) => setCreator(e.target.value)}
                      className="w-full bg-[#FFFFFF] border border-[#D7C5A6] rounded-xs px-3 py-2 text-sm font-sans text-walnut focus:outline-hidden focus:border-brass"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase font-sans font-semibold tracking-wider text-walnut mb-1">
                      Release Year
                    </label>
                    <input
                      type="number"
                      min={1000}
                      max={2100}
                      value={releaseYear}
                      onChange={(e) => setReleaseYear(e.target.value)}
                      placeholder="e.g. 1977"
                      className="w-full bg-[#FFFFFF] border border-[#D7C5A6] rounded-xs px-3 py-2 text-sm font-sans text-walnut focus:outline-hidden focus:border-brass"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs uppercase font-sans font-semibold tracking-wider text-walnut mb-1">
                    Genres / Categories
                  </label>
                  <input
                    type="text"
                    value={genres}
                    onChange={(e) => setGenres(e.target.value)}
                    placeholder="Classic, Gothic, Fiction (comma separated)"
                    className="w-full bg-[#FFFFFF] border border-[#D7C5A6] rounded-xs px-3 py-2 text-xs font-sans text-walnut focus:outline-hidden focus:border-brass"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs uppercase font-sans font-semibold tracking-wider text-walnut mb-1">
                      Initial Status
                    </label>
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value as MediaStatus)}
                      className="w-full bg-[#FFFFFF] border border-[#D7C5A6] rounded-xs px-3 py-2 text-xs font-sans text-walnut focus:outline-hidden focus:border-brass"
                    >
                      {mediaType === "book" ? (
                        <>
                          <option value="want_to_read">Want to Read</option>
                          <option value="in_progress">Currently Reading</option>
                          <option value="completed">Completed</option>
                          <option value="on_hold">On Hold</option>
                          <option value="abandoned">Abandoned</option>
                        </>
                      ) : (
                        <>
                          <option value="want_to_watch">Want to Watch</option>
                          <option value="in_progress">Watching</option>
                          <option value="completed">Watched / Completed</option>
                          <option value="on_hold">On Hold</option>
                          <option value="abandoned">Abandoned</option>
                        </>
                      )}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs uppercase font-sans font-semibold tracking-wider text-walnut mb-1">
                      Personal Rating
                    </label>
                    <div className="flex items-center gap-1 h-9">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRating(rating === star ? 0 : star)}
                          className="p-1 hover:scale-110 transition-transform"
                        >
                          <Star
                            className={`w-5 h-5 ${
                              star <= rating
                                ? "fill-brass text-brass"
                                : "text-walnut/20 hover:text-brass/60"
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {availableCollections.length > 0 && (
                  <div>
                    <label className="block text-xs uppercase font-sans font-semibold tracking-wider text-walnut mb-1 flex items-center gap-1.5">
                      <FolderOpen className="w-3.5 h-3.5 text-brass" />
                      <span>Assign to Collection (Optional)</span>
                    </label>
                    <select
                      value={selectedCollectionId}
                      onChange={(e) => setSelectedCollectionId(e.target.value)}
                      className="w-full bg-[#FFFFFF] border border-[#D7C5A6] rounded-xs px-3 py-2 text-xs font-sans text-walnut focus:outline-hidden focus:border-brass"
                    >
                      <option value="">None (Uncollected)</option>
                      {availableCollections.map((col) => (
                        <option key={col.id} value={col.id}>
                          {col.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            </div>

            <div className="p-3.5 bg-[#F8F5EF] border border-[#E8DFCF] rounded-xs flex items-center justify-between text-xs text-mahogany font-mono">
              <span className="truncate max-w-[80%]">
                Source: {resolved.sourceUrl}
              </span>
              <span className="px-2 py-0.5 bg-white border border-[#D7C5A6] rounded-xs uppercase tracking-wider text-[10px] font-sans font-bold text-walnut">
                {resolved.sourceProvider}
              </span>
            </div>

            <div className="flex items-center justify-between border-t border-[#E3D9C6] pt-5">
              <button
                type="button"
                onClick={() => setResolved(null)}
                className="px-4 py-2 border border-[#D7C5A6] bg-white text-walnut hover:bg-parchment/60 font-sans text-xs font-medium rounded-xs transition-colors"
              >
                Change Link
              </button>

              <div className="flex items-center gap-3">
                <Link
                  href="/"
                  className="px-4 py-2 text-walnut/70 hover:text-walnut font-sans text-xs font-medium transition-colors"
                >
                  Discard
                </Link>
                <button
                  type="submit"
                  disabled={isSaving || saveSuccess}
                  className="px-6 py-2.5 bg-walnut hover:bg-[#3E3023] text-[#F1E7D3] font-sans text-sm font-medium tracking-wide rounded-xs shadow-xs flex items-center gap-2 transition-colors disabled:opacity-50"
                >
                  {saveSuccess ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400" />
                      <span>Saved to Cabinet!</span>
                    </>
                  ) : isSaving ? (
                    <span>Cataloging...</span>
                  ) : (
                    <span>Confirm & Catalog Entry</span>
                  )}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
