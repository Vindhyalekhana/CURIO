"use client";

import { useState, useEffect } from "react";
import {
  X,
  BookOpen,
  Film,
  Star,
  Trash2,
  Calendar,
  Tag,
  Clock,
  CheckCircle2,
  Edit3,
  Bookmark,
  Feather,
  Quote,
  Plus,
  ExternalLink,
  FolderOpen,
} from "lucide-react";
import Link from "next/link";
import type { EnrichedMediaItem, MediaStatus, Reflection, Collection } from "@/types/media";
import { mediaRepository } from "@/db/repositories/mediaRepository";
import { reflectionRepository } from "@/db/repositories/reflectionRepository";
import { collectionRepository } from "@/db/repositories/collectionRepository";
import { BookCoverFallback } from "./BookCoverFallback";
import { MoviePosterFallback } from "./MoviePosterFallback";
import { formatStatusLabel } from "@/lib/utils";
import { MediaMemoriesSection } from "@/features/memories/components/MediaMemoriesSection";

interface MediaDetailModalProps {
  item: EnrichedMediaItem | null;
  isOpen: boolean;
  onClose: () => void;
  onItemUpdated: () => void;
}

export function MediaDetailModal({
  item,
  isOpen,
  onClose,
  onItemUpdated,
}: MediaDetailModalProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  // Edit fields state
  const [title, setTitle] = useState("");
  const [creator, setCreator] = useState("");
  const [releaseYear, setReleaseYear] = useState<string>("");
  const [description, setDescription] = useState("");
  const [coverUrl, setCoverUrl] = useState("");
  const [genres, setGenres] = useState("");

  // Quick progress update
  const [currentProgress, setCurrentProgress] = useState<number>(0);
  const [totalUnits, setTotalUnits] = useState<number | undefined>(undefined);

  // Reflections mini-panel
  const [reflections, setReflections] = useState<Reflection[]>([]);
  const [newReflectionContent, setNewReflectionContent] = useState("");
  const [newReflectionQuote, setNewReflectionQuote] = useState("");
  const [isSavingReflection, setIsSavingReflection] = useState(false);
  const [showReflectionForm, setShowReflectionForm] = useState(false);

  const fetchReflections = async (entryId: string) => {
    try {
      const data = await reflectionRepository.getByEntryId(entryId);
      setReflections(data);
    } catch {
      // non-critical — journal panel fails gracefully
    }
  };

  // Collections state
  const [mediaCollections, setMediaCollections] = useState<Collection[]>([]);
  const [allAvailableCollections, setAllAvailableCollections] = useState<Collection[]>([]);
  const [selectedColToAdd, setSelectedColToAdd] = useState("");

  const fetchMediaCollections = async (entryId: string) => {
    try {
      const [inCols, allCols] = await Promise.all([
        collectionRepository.getCollectionsForMedia(entryId),
        collectionRepository.getAll(),
      ]);
      setMediaCollections(inCols);
      setAllAvailableCollections(allCols);
    } catch {
      // non-critical
    }
  };

  const handleAddMediaToCollection = async (colId: string) => {
    if (!item || !colId) return;
    try {
      await collectionRepository.addMediaToCollection(colId, item.entry.id);
      setSelectedColToAdd("");
      await fetchMediaCollections(item.entry.id);
      onItemUpdated();
    } catch (err) {
      console.error("Failed to add to collection", err);
    }
  };

  const handleRemoveMediaFromCollection = async (colId: string) => {
    if (!item) return;
    try {
      await collectionRepository.removeMediaFromCollection(colId, item.entry.id);
      await fetchMediaCollections(item.entry.id);
      onItemUpdated();
    } catch (err) {
      console.error("Failed to remove from collection", err);
    }
  };

  useEffect(() => {
    if (isOpen && item) {
      fetchReflections(item.entry.id);
      fetchMediaCollections(item.entry.id);
    }
  }, [isOpen, item]);

  const handleAddReflection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReflectionContent.trim() || !item) return;
    try {
      setIsSavingReflection(true);
      await reflectionRepository.create({
        libraryEntryId: item.entry.id,
        content: newReflectionContent.trim(),
        quote: newReflectionQuote.trim() || undefined,
      });
      setNewReflectionContent("");
      setNewReflectionQuote("");
      setShowReflectionForm(false);
      await fetchReflections(item.entry.id);
    } catch (err) {
      console.error("Failed to save reflection", err);
    } finally {
      setIsSavingReflection(false);
    }
  };

  if (!isOpen || !item) return null;

  const { media, entry } = item;
  const isBook = media.type === "book";

  const handleStartEdit = () => {
    setTitle(media.title);
    setCreator(media.creator);
    setReleaseYear(media.releaseYear ? String(media.releaseYear) : "");
    setDescription(media.description || "");
    setCoverUrl(media.coverUrl || "");
    setGenres(media.genres.join(", "));
    setIsEditing(true);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsUpdating(true);
      await mediaRepository.updateMedia(media.id, {
        title: title.trim(),
        creator: creator.trim(),
        releaseYear: releaseYear ? parseInt(releaseYear, 10) : undefined,
        description: description.trim() || undefined,
        coverUrl: coverUrl.trim() || undefined,
        genres: genres
          .split(",")
          .map((g) => g.trim())
          .filter(Boolean),
      });
      setIsEditing(false);
      onItemUpdated();
    } catch (err) {
      console.error("Failed to update media details", err);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleStatusChange = async (newStatus: MediaStatus) => {
    try {
      await mediaRepository.updateStatus(entry.id, newStatus);
      onItemUpdated();
    } catch (err) {
      console.error("Failed to update status", err);
    }
  };

  const handleRatingChange = async (newRating: number) => {
    try {
      await mediaRepository.updateRating(entry.id, newRating);
      onItemUpdated();
    } catch (err) {
      console.error("Failed to update rating", err);
    }
  };

  const handleProgressChange = async (val: number) => {
    try {
      await mediaRepository.updateProgress(entry.id, val, entry.totalUnits);
      onItemUpdated();
    } catch (err) {
      console.error("Failed to update progress", err);
    }
  };

  const handleDelete = async () => {
    if (confirm(`Remove "${media.title}" permanently from your personal archive?`)) {
      await mediaRepository.deleteMedia(media.id);
      onItemUpdated();
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-walnut/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#FFFFFF] border-2 border-[#E3D9C6] shadow-2xl rounded-sm w-full max-w-2xl max-h-[92vh] overflow-y-auto">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E8DFCF] bg-[#FDFBF7]">
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-[11px] font-sans font-semibold uppercase tracking-wider border ${
                isBook
                  ? "bg-[#F1E7D3] text-brass border-brass/40"
                  : "bg-[#783D3D]/10 text-burgundy border-burgundy/30"
              }`}
            >
              {isBook ? <BookOpen className="w-3.5 h-3.5" /> : <Film className="w-3.5 h-3.5" />}
              {isBook ? "Library Volume" : "Cinema Feature"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {!isEditing && (
              <button
                onClick={handleStartEdit}
                className="p-1.5 text-mahogany hover:text-walnut hover:bg-[#F1E7D3] rounded transition-colors"
                title="Edit Details"
              >
                <Edit3 className="w-4 h-4" />
              </button>
            )}
            <button
              onClick={handleDelete}
              className="p-1.5 text-mahogany hover:text-red-700 hover:bg-red-50 rounded transition-colors"
              title="Delete from archive"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              aria-label="Close modal"
              className="p-1.5 text-mahogany hover:text-walnut hover:bg-[#F1E7D3] rounded-full transition-colors ml-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Content */}
        <div className="p-6">
          {isEditing ? (
            <form onSubmit={handleSaveEdit} className="space-y-4">
              <h3 className="font-serif text-xl font-bold text-walnut">Edit Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider font-sans text-mahogany mb-1">
                    Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-3 py-2 bg-[#FDFBF7] border border-[#D7C5A6] rounded text-walnut text-sm focus:outline-none focus:border-brass"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider font-sans text-mahogany mb-1">
                    {isBook ? "Author *" : "Director *"}
                  </label>
                  <input
                    type="text"
                    required
                    value={creator}
                    onChange={(e) => setCreator(e.target.value)}
                    className="w-full px-3 py-2 bg-[#FDFBF7] border border-[#D7C5A6] rounded text-walnut text-sm focus:outline-none focus:border-brass"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider font-sans text-mahogany mb-1">
                    Release Year
                  </label>
                  <input
                    type="number"
                    value={releaseYear}
                    onChange={(e) => setReleaseYear(e.target.value)}
                    className="w-full px-3 py-2 bg-[#FDFBF7] border border-[#D7C5A6] rounded text-walnut text-sm focus:outline-none focus:border-brass"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider font-sans text-mahogany mb-1">
                    Genres (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={genres}
                    onChange={(e) => setGenres(e.target.value)}
                    className="w-full px-3 py-2 bg-[#FDFBF7] border border-[#D7C5A6] rounded text-walnut text-sm focus:outline-none focus:border-brass"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider font-sans text-mahogany mb-1">
                  Cover / Poster URL
                </label>
                <input
                  type="url"
                  value={coverUrl}
                  onChange={(e) => setCoverUrl(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FDFBF7] border border-[#D7C5A6] rounded text-walnut text-sm focus:outline-none focus:border-brass"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider font-sans text-mahogany mb-1">
                  Description / Personal Notes
                </label>
                <textarea
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FDFBF7] border border-[#D7C5A6] rounded text-walnut text-sm focus:outline-none focus:border-brass"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#E8DFCF]">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 border border-[#D7C5A6] text-mahogany rounded text-sm font-sans hover:bg-[#F8F5EF]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUpdating}
                  className="px-5 py-2 bg-walnut text-[#F1E7D3] rounded text-sm font-sans font-medium hover:bg-[#3D2F22]"
                >
                  {isUpdating ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              {/* Left Column: Visual Artwork */}
              <div className="md:col-span-5 flex flex-col items-center">
                <div className="w-full aspect-[2/3] max-w-[220px] rounded shadow-md overflow-hidden bg-[#F8F5EF] border border-[#E3D9C6]">
                  {media.coverUrl ? (
                    <img
                      src={media.coverUrl}
                      alt={media.title}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = "none";
                      }}
                    />
                  ) : isBook ? (
                    <BookCoverFallback
                      title={media.title}
                      creator={media.creator}
                      releaseYear={media.releaseYear}
                    />
                  ) : (
                    <MoviePosterFallback
                      title={media.title}
                      creator={media.creator}
                      releaseYear={media.releaseYear}
                    />
                  )}
                </div>

                {/* Rating Stars */}
                <div className="mt-4 flex flex-col items-center">
                  <div className="text-[11px] uppercase tracking-wider font-sans text-mahogany mb-1">
                    Personal Rating
                  </div>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        onClick={() => handleRatingChange(entry.rating === star ? 0 : star)}
                        className="p-1 hover:scale-110 transition-transform"
                        title={`Rate ${star} star${star > 1 ? "s" : ""}`}
                      >
                        <Star
                          className={`w-5 h-5 ${
                            (entry.rating || 0) >= star
                              ? "fill-brass text-brass"
                              : "text-[#D7C5A6] hover:text-brass"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Column: Information & Interactive Controls */}
              <div className="md:col-span-7 flex flex-col space-y-4">
                <div>
                  <h2 className="font-serif text-2xl sm:text-3xl font-bold text-walnut leading-snug">
                    {media.title}
                  </h2>
                  <p className="font-serif italic text-base text-mahogany mt-1">
                    by {media.creator}
                  </p>
                </div>

                {/* Metadata Badges */}
                <div className="flex flex-wrap items-center gap-2 text-xs font-sans text-mahogany/80">
                  {media.releaseYear && (
                    <span className="flex items-center gap-1 bg-[#FDFBF7] px-2 py-0.5 rounded border border-[#E8DFCF]">
                      <Calendar className="w-3 h-3 text-brass" />
                      {media.releaseYear}
                    </span>
                  )}
                  {media.genres.map((g) => (
                    <span
                      key={g}
                      className="flex items-center gap-1 bg-[#FDFBF7] px-2 py-0.5 rounded border border-[#E8DFCF]"
                    >
                      <Tag className="w-3 h-3 text-brass" />
                      {g}
                    </span>
                  ))}
                </div>

                {/* Source Link Badge if captured via URL */}
                {media.sourceUrl && (
                  <div className="flex items-center gap-2 text-xs font-mono text-mahogany/90 py-0.5">
                    <ExternalLink className="w-3.5 h-3.5 text-brass shrink-0" />
                    <span className="text-[10px] font-sans uppercase font-bold tracking-wider text-walnut">Origin:</span>
                    <a
                      href={media.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline decoration-brass/40 hover:text-walnut truncate max-w-[240px] text-xs font-mono"
                      title={media.sourceUrl}
                    >
                      {media.sourceUrl}
                    </a>
                    {media.sourceProvider && (
                      <span className="px-1.5 py-0.5 bg-[#F1E7D3] border border-[#D7C5A6] rounded text-[9px] font-sans font-bold uppercase text-walnut">
                        {media.sourceProvider}
                      </span>
                    )}
                  </div>
                )}

                {/* Status Switcher */}
                <div className="p-3 bg-[#FDFBF7] border border-[#E8DFCF] rounded">
                  <label className="block text-[11px] uppercase tracking-wider font-sans text-mahogany mb-2">
                    Current Archive Status
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-xs font-sans">
                    {[
                      { key: isBook ? "want_to_read" : "want_to_watch", label: isBook ? "Want to Read" : "Watchlist" },
                      { key: "in_progress", label: "In Progress" },
                      { key: "completed", label: "Completed" },
                      { key: "on_hold", label: "On Hold" },
                      { key: "abandoned", label: "Shelved" },
                    ].map((s) => (
                      <button
                        key={s.key}
                        onClick={() => handleStatusChange(s.key as MediaStatus)}
                        className={`py-1.5 px-2 rounded border text-center transition-colors ${
                          entry.status === s.key
                            ? "bg-walnut text-[#F1E7D3] font-medium border-walnut shadow-sm"
                            : "bg-white text-mahogany border-[#E3D9C6] hover:bg-[#F8F5EF]"
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Progress Control */}
                <div className="p-3 bg-[#FDFBF7] border border-[#E8DFCF] rounded space-y-2">
                  <div className="flex items-center justify-between text-xs font-sans">
                    <span className="uppercase tracking-wider text-mahogany">
                      {isBook ? "Reading Progress" : "Watching Progress"}
                    </span>
                    <span className="font-serif font-bold text-walnut">
                      {entry.progress}{" "}
                      {entry.totalUnits ? `/ ${entry.totalUnits} ${isBook ? "pages" : "min"}` : isBook ? "pages" : "%"}
                    </span>
                  </div>

                  {entry.totalUnits ? (
                    <input
                      type="range"
                      min={0}
                      max={entry.totalUnits}
                      value={entry.progress}
                      onChange={(e) => handleProgressChange(parseInt(e.target.value, 10))}
                      className="w-full accent-brass"
                    />
                  ) : (
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={0}
                        value={entry.progress}
                        onChange={(e) => handleProgressChange(parseInt(e.target.value, 10) || 0)}
                        className="w-24 px-2 py-1 bg-white border border-[#D7C5A6] rounded text-sm text-walnut focus:outline-none focus:border-brass"
                      />
                      <span className="text-xs text-mahogany/70">
                        {isBook ? "pages read" : "percent completed"}
                      </span>
                    </div>
                  )}
                </div>

                {/* Description / Personal Notes */}
                {media.description && (
                  <div className="pt-2">
                    <h4 className="text-xs uppercase tracking-wider font-sans text-mahogany mb-1">
                      Reflections & Notes
                    </h4>
                    <p className="text-sm font-serif italic text-walnut/90 leading-relaxed bg-[#FDFBF7] p-3 rounded border border-[#E8DFCF]">
                      &ldquo;{media.description}&rdquo;
                    </p>
                  </div>
                )}


                {/* ── Journal Reflections Mini-Panel ──────────────────── */}
                <div className="pt-3 border-t border-[#E8DFCF]">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-1.5">
                      <Feather className="w-3.5 h-3.5 text-brass" />
                      <span className="text-xs uppercase tracking-wider font-sans text-mahogany font-semibold">
                        Journal Reflections
                      </span>
                      {reflections.length > 0 && (
                        <span className="ml-1 px-1.5 py-0.5 rounded bg-[#F1E7D3] text-brass text-[10px] font-bold border border-[#D7C5A6]">
                          {reflections.length}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <Link
                        href="/journal"
                        onClick={onClose}
                        className="inline-flex items-center gap-1 text-[11px] text-brass hover:text-walnut font-sans transition-colors"
                      >
                        <ExternalLink className="w-3 h-3" />
                        Open Journal
                      </Link>
                      <button
                        type="button"
                        onClick={() => setShowReflectionForm((v) => !v)}
                        className="inline-flex items-center gap-1 text-[11px] px-2 py-1 rounded bg-walnut text-[#F1E7D3] hover:bg-[#3E3023] font-sans transition-colors"
                      >
                        <Plus className="w-3 h-3" />
                        Add
                      </button>
                    </div>
                  </div>

                  {showReflectionForm && (
                    <form onSubmit={handleAddReflection} className="mb-3 space-y-2 p-3 bg-[#FDFBF7] border border-[#E3D9C6] rounded">
                      <textarea
                        rows={2}
                        value={newReflectionQuote}
                        onChange={(e) => setNewReflectionQuote(e.target.value)}
                        placeholder="Memorable quotation (optional)..."
                        className="w-full px-2 py-1.5 bg-white border border-[#D7C5A6] rounded text-xs text-walnut font-serif italic focus:outline-none focus:border-brass"
                      />
                      <textarea
                        rows={3}
                        required
                        value={newReflectionContent}
                        onChange={(e) => setNewReflectionContent(e.target.value)}
                        placeholder="Your reflection on this work..."
                        className="w-full px-2 py-1.5 bg-white border border-[#D7C5A6] rounded text-xs text-walnut focus:outline-none focus:border-brass"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setShowReflectionForm(false)}
                          className="text-[11px] px-3 py-1 border border-[#D7C5A6] text-mahogany rounded hover:bg-[#F8F5EF] font-sans"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={isSavingReflection || !newReflectionContent.trim()}
                          className="text-[11px] px-3 py-1 bg-walnut text-[#F1E7D3] rounded hover:bg-[#3E3023] font-sans disabled:opacity-50"
                        >
                          {isSavingReflection ? "Saving..." : "Preserve"}
                        </button>
                      </div>
                    </form>
                  )}

                  {reflections.length === 0 && !showReflectionForm ? (
                    <p className="text-[11px] font-serif italic text-mahogany/60 py-1">
                      No reflections yet. Record your thoughts about this {isBook ? "book" : "film"}.
                    </p>
                  ) : (
                    <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                      {reflections.map((r) => (
                        <div
                          key={r.id}
                          className="p-2.5 bg-[#FDFBF7] border border-[#E8DFCF] rounded text-xs"
                        >
                          {r.quote && (
                            <p className="font-serif italic text-walnut border-l-2 border-brass pl-2 mb-1">
                              &ldquo;{r.quote}&rdquo;
                            </p>
                          )}
                          <p className="text-walnut/90 leading-relaxed">{r.content}</p>
                          <p className="text-mahogany/50 mt-1 font-sans">
                            {new Date(r.createdAt).toLocaleDateString("en-GB", {
                              day: "numeric", month: "short", year: "numeric",
                            })}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                {/* ── End Journal Reflections ─────────────────────────── */}

                {/* ── Curated Collections Mini-Panel ─────────────────── */}
                <div className="pt-3 border-t border-[#E8DFCF]">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-1.5">
                      <FolderOpen className="w-3.5 h-3.5 text-brass" />
                      <span className="text-xs uppercase tracking-wider font-sans text-mahogany font-semibold">
                        Curated Collections
                      </span>
                      {mediaCollections.length > 0 && (
                        <span className="ml-1 px-1.5 py-0.5 rounded bg-[#F1E7D3] text-brass text-[10px] font-bold border border-[#D7C5A6]">
                          {mediaCollections.length}
                        </span>
                      )}
                    </div>
                    <Link
                      href="/collections"
                      onClick={onClose}
                      className="inline-flex items-center gap-1 text-[11px] text-brass hover:text-walnut font-sans transition-colors"
                    >
                      <ExternalLink className="w-3 h-3" />
                      All Collections
                    </Link>
                  </div>

                  {/* Pills of collections containing this item */}
                  <div className="flex flex-wrap items-center gap-1.5 mb-2">
                    {mediaCollections.length === 0 ? (
                      <p className="text-[11px] font-serif italic text-mahogany/60 py-0.5">
                        Not placed in any curated collections yet.
                      </p>
                    ) : (
                      mediaCollections.map((c) => (
                        <span
                          key={c.id}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#F1E7D3] border border-brass/40 text-walnut text-xs font-serif"
                        >
                          <span>{c.name}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveMediaFromCollection(c.id)}
                            aria-label={`Remove from collection ${c.name}`}
                            className="p-0.5 text-mahogany hover:text-red-700 rounded-full transition-colors"
                            title={`Remove from ${c.name}`}
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))
                    )}
                  </div>

                  {/* Add to collection selector */}
                  {allAvailableCollections.filter((ac) => !mediaCollections.some((mc) => mc.id === ac.id)).length > 0 && (
                    <div className="mt-2">
                      <select
                        aria-label="Add to collection"
                        value={selectedColToAdd}
                        onChange={(e) => {
                          setSelectedColToAdd(e.target.value);
                          if (e.target.value) {
                            handleAddMediaToCollection(e.target.value);
                          }
                        }}
                        className="px-2 py-1 bg-[#FDFBF7] border border-[#D7C5A6] rounded text-xs text-walnut focus:outline-none focus:border-brass cursor-pointer"
                      >
                        <option value="">+ Add to collection...</option>
                        {allAvailableCollections
                          .filter((ac) => !mediaCollections.some((mc) => mc.id === ac.id))
                          .map((col) => (
                            <option key={col.id} value={col.id}>
                              {col.name}
                            </option>
                          ))}
                      </select>
                    </div>
                  )}
                </div>
                {/* ── End Curated Collections ─────────────────────────── */}

                {/* ── Memories & Moments (M8) ─────────────────────────── */}
                <MediaMemoriesSection
                  mediaItemId={media.id}
                  mediaTitle={media.title}
                  mediaType={media.type}
                />
                {/* ── End Memories & Moments ───────────────────────────── */}

                {/* Archive Timestamps */}
                <div className="pt-3 border-t border-[#E8DFCF] flex items-center justify-between text-[11px] font-sans text-mahogany/70">
                  <span>Preserved on {new Date(entry.addedAt).toLocaleDateString()}</span>
                  {entry.completedAt && (
                    <span className="text-brass font-medium">
                      Finished on {new Date(entry.completedAt).toLocaleDateString()}
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
