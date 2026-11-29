"use client";

import { useState } from "react";
import Link from "next/link";
import { X, BookOpen, Film, Star, Link as LinkIcon } from "lucide-react";
import { mediaRepository } from "@/db/repositories/mediaRepository";
import type { MediaType, MediaStatus } from "@/types/media";

interface AddMediaModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function AddMediaModal({ isOpen, onClose, onSuccess }: AddMediaModalProps) {
  const [type, setType] = useState<MediaType>("book");
  const [title, setTitle] = useState("");
  const [creator, setCreator] = useState("");
  const [releaseYear, setReleaseYear] = useState<string>("");
  const [genres, setGenres] = useState("");
  const [status, setStatus] = useState<MediaStatus>("want_to_read");
  const [totalUnits, setTotalUnits] = useState<string>("");
  const [progress, setProgress] = useState<string>("0");
  const [rating, setRating] = useState<number>(0);
  const [description, setDescription] = useState("");
  const [coverUrl, setCoverUrl] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleTypeChange = (newType: MediaType) => {
    setType(newType);
    if (newType === "book" && status === "want_to_watch") {
      setStatus("want_to_read");
    } else if (newType === "movie" && status === "want_to_read") {
      setStatus("want_to_watch");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setErrorMessage("Please enter a title.");
      return;
    }
    if (!creator.trim()) {
      setErrorMessage(type === "book" ? "Please enter an author." : "Please enter a director.");
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMessage(null);

      const parsedGenres = genres
        .split(",")
        .map((g) => g.trim())
        .filter(Boolean);

      await mediaRepository.createMediaWithEntry({
        type,
        title: title.trim(),
        creator: creator.trim(),
        description: description.trim() || undefined,
        coverUrl: coverUrl.trim() || undefined,
        releaseYear: releaseYear ? parseInt(releaseYear, 10) : undefined,
        genres: parsedGenres,
        status,
        progress: progress ? parseInt(progress, 10) : 0,
        totalUnits: totalUnits ? parseInt(totalUnits, 10) : undefined,
        rating: rating > 0 ? rating : undefined,
      });

      // Reset form
      setTitle("");
      setCreator("");
      setReleaseYear("");
      setGenres("");
      setDescription("");
      setCoverUrl("");
      setProgress("0");
      setTotalUnits("");
      setRating(0);

      onSuccess();
      onClose();
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : "Failed to save to local archive.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-walnut/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#FFFFFF] border-2 border-[#E3D9C6] shadow-2xl rounded-sm w-full max-w-xl max-h-[90vh] overflow-y-auto">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E8DFCF] bg-[#FDFBF7]">
          <div>
            <span className="text-[10px] tracking-[0.2em] uppercase font-sans text-brass font-bold">
              Personal Archive Registry
            </span>
            <h2 className="text-2xl font-serif font-bold text-walnut mt-0.5">
              Add New Curiosity
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-mahogany hover:text-walnut hover:bg-[#F1E7D3] rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="p-3 bg-[#F8F5EF] border border-[#E8DFCF] rounded-sm flex items-center justify-between text-xs text-mahogany">
            <span className="flex items-center gap-1.5 font-sans">
              <LinkIcon className="w-3.5 h-3.5 text-brass" />
              <span>Have a link from YouTube, Google Books, or the web?</span>
            </span>
            <Link
              href="/capture"
              onClick={onClose}
              className="font-sans font-bold text-walnut hover:text-brass underline decoration-brass/50 transition-colors"
            >
              Use Quick Capture &rarr;
            </Link>
          </div>

          {errorMessage && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-800 text-sm rounded">
              {errorMessage}
            </div>
          )}

          {/* Media Type Selector */}
          <div>
            <label className="block text-xs uppercase tracking-wider font-sans text-mahogany mb-2">
              Curiosity Category
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleTypeChange("book")}
                className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded border text-sm font-sans transition-all ${
                  type === "book"
                    ? "bg-[#F1E7D3] border-brass text-walnut font-bold shadow-sm"
                    : "bg-[#FDFBF7] border-[#E3D9C6] text-mahogany hover:bg-[#F8F5EF]"
                }`}
              >
                <BookOpen className="w-4 h-4 text-brass" />
                <span>Book (Private Library)</span>
              </button>
              <button
                type="button"
                onClick={() => handleTypeChange("movie")}
                className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded border text-sm font-sans transition-all ${
                  type === "movie"
                    ? "bg-[#783D3D] border-[#572525] text-white font-bold shadow-sm"
                    : "bg-[#FDFBF7] border-[#E3D9C6] text-mahogany hover:bg-[#F8F5EF]"
                }`}
              >
                <Film className={`w-4 h-4 ${type === "movie" ? "text-white" : "text-burgundy"}`} />
                <span>Film (Vintage Cinema)</span>
              </button>
            </div>
          </div>

          {/* Title & Creator */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs uppercase tracking-wider font-sans text-mahogany mb-1.5">
                Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={type === "book" ? "e.g. The Picture of Dorian Gray" : "e.g. Grand Budapest Hotel"}
                className="w-full px-3 py-2 bg-[#FDFBF7] border border-[#D7C5A6] rounded text-walnut text-sm focus:outline-none focus:border-brass focus:ring-1 focus:ring-brass"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider font-sans text-mahogany mb-1.5">
                {type === "book" ? "Author *" : "Director *"}
              </label>
              <input
                type="text"
                required
                value={creator}
                onChange={(e) => setCreator(e.target.value)}
                placeholder={type === "book" ? "Oscar Wilde" : "Wes Anderson"}
                className="w-full px-3 py-2 bg-[#FDFBF7] border border-[#D7C5A6] rounded text-walnut text-sm focus:outline-none focus:border-brass focus:ring-1 focus:ring-brass"
              />
            </div>
          </div>

          {/* Release Year & Genres */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs uppercase tracking-wider font-sans text-mahogany mb-1.5">
                Year of Release
              </label>
              <input
                type="number"
                value={releaseYear}
                onChange={(e) => setReleaseYear(e.target.value)}
                placeholder="e.g. 1890"
                className="w-full px-3 py-2 bg-[#FDFBF7] border border-[#D7C5A6] rounded text-walnut text-sm focus:outline-none focus:border-brass focus:ring-1 focus:ring-brass"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider font-sans text-mahogany mb-1.5">
                Genres / Shelves (comma-separated)
              </label>
              <input
                type="text"
                value={genres}
                onChange={(e) => setGenres(e.target.value)}
                placeholder="Classic, Gothic, Philosophical"
                className="w-full px-3 py-2 bg-[#FDFBF7] border border-[#D7C5A6] rounded text-walnut text-sm focus:outline-none focus:border-brass focus:ring-1 focus:ring-brass"
              />
            </div>
          </div>

          {/* Status & Rating */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs uppercase tracking-wider font-sans text-mahogany mb-1.5">
                Collection Status
              </label>
              <select
                aria-label="Collection Status"
                value={status}
                onChange={(e) => setStatus(e.target.value as MediaStatus)}
                className="w-full px-3 py-2 bg-[#FDFBF7] border border-[#D7C5A6] rounded text-walnut text-sm focus:outline-none focus:border-brass focus:ring-1 focus:ring-brass"
              >
                <option value={type === "book" ? "want_to_read" : "want_to_watch"}>
                  {type === "book" ? "Want to Read" : "Want to Watch"}
                </option>
                <option value="in_progress">Currently In-Progress</option>
                <option value="completed">Completed</option>
                <option value="on_hold">On Hold</option>
                <option value="abandoned">Shelved / Abandoned</option>
              </select>
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider font-sans text-mahogany mb-1.5">
                Personal Rating
              </label>
              <div className="flex items-center gap-1.5 py-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(rating === star ? 0 : star)}
                    className="p-1 focus:outline-none"
                  >
                    <Star
                      className={`w-5 h-5 ${
                        rating >= star
                          ? "fill-brass text-brass"
                          : "text-[#D7C5A6] hover:text-brass"
                      } transition-colors`}
                    />
                  </button>
                ))}
                {rating > 0 && (
                  <span className="text-xs font-serif text-mahogany ml-2">
                    {rating} of 5 stars
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Cover Image URL */}
          <div>
            <label className="block text-xs uppercase tracking-wider font-sans text-mahogany mb-1.5">
              Cover / Poster Image URL (Optional)
            </label>
            <input
              type="url"
              value={coverUrl}
              onChange={(e) => setCoverUrl(e.target.value)}
              placeholder="https://..."
              className="w-full px-3 py-2 bg-[#FDFBF7] border border-[#D7C5A6] rounded text-walnut text-sm focus:outline-none focus:border-brass focus:ring-1 focus:ring-brass"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs uppercase tracking-wider font-sans text-mahogany mb-1.5">
              Personal Notes or Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Initial impressions, where you discovered it, or key themes..."
              className="w-full px-3 py-2 bg-[#FDFBF7] border border-[#D7C5A6] rounded text-walnut text-sm focus:outline-none focus:border-brass focus:ring-1 focus:ring-brass"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#E8DFCF]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-[#D7C5A6] text-mahogany hover:bg-[#F8F5EF] rounded text-sm font-sans"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2 bg-walnut text-[#F1E7D3] hover:bg-[#3D2F22] rounded text-sm font-sans font-medium transition-colors shadow-sm disabled:opacity-50"
            >
              {isSubmitting ? "Preserving..." : "Add to Collection"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
