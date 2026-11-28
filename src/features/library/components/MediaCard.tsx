"use client";

import { useState } from "react";
import { BookOpen, Film, Star, Trash2, Calendar, Tag } from "lucide-react";
import type { EnrichedMediaItem } from "@/types/media";
import { formatStatusLabel } from "@/lib/utils";
import { BookCoverFallback } from "@/features/media/components/BookCoverFallback";
import { MoviePosterFallback } from "@/features/media/components/MoviePosterFallback";

interface MediaCardProps {
  item: EnrichedMediaItem;
  onDelete: (id: string) => void;
  onClick?: () => void;
}

export function MediaCard({ item, onDelete, onClick }: MediaCardProps) {
  const { media, entry } = item;
  const isBook = media.type === "book";
  const [isDeleting, setIsDeleting] = useState(false);
  const [imgError, setImgError] = useState(false);

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm(`Remove "${media.title}" from your personal cabinet?`)) {
      setIsDeleting(true);
      onDelete(media.id);
    }
  };

  const getStatusBadgeStyle = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-[#EAE4D5] text-[#5A452D] border-[#CFC3AE]";
      case "in_progress":
        return isBook
          ? "bg-[#F1E7D3] text-brass border-brass/40"
          : "bg-[#783D3D]/10 text-burgundy border-burgundy/30";
      case "want_to_read":
      case "want_to_watch":
        return "bg-[#F8F5EF] text-mahogany border-[#E3D9C6]";
      default:
        return "bg-gray-100 text-gray-700 border-gray-300";
    }
  };

  return (
    <article
      onClick={onClick}
      className="group relative bg-[#FFFFFF] border border-[#E3D9C6] hover:border-brass/70 transition-all duration-300 rounded-sm shadow-sm hover:shadow-md flex flex-col justify-between overflow-hidden cursor-pointer select-none"
    >
      {/* Top Accent Strip */}
      <div
        className={`h-1.5 w-full ${
          isBook ? "bg-brass" : "bg-burgundy"
        }`}
      />

      <div className="p-5 flex-1 flex flex-col">
        {/* Type & Status Header */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-sans font-medium uppercase tracking-wider border ${
              isBook
                ? "bg-[#FDFBF7] text-brass border-brass/30"
                : "bg-[#FDFBF7] text-burgundy border-burgundy/30"
            }`}
          >
            {isBook ? <BookOpen className="w-3 h-3" /> : <Film className="w-3 h-3" />}
            {isBook ? "Book" : "Film"}
          </span>

          <span
            className={`text-[10px] uppercase font-sans font-medium px-2 py-0.5 rounded border ${getStatusBadgeStyle(
              entry.status
            )}`}
          >
            {formatStatusLabel(entry.status)}
          </span>
        </div>

        {/* Media Thumbnail / Fallback Graphic */}
        <div className="relative w-full h-48 mb-4 rounded overflow-hidden bg-[#F8F5EF] border border-[#E8DFCF]">
          {media.coverUrl && !imgError ? (
            <img
              src={media.coverUrl}
              alt={media.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              onError={() => setImgError(true)}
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

        {/* Title and Creator */}
        <div className="mb-3">
          <h3 className="font-serif text-xl font-bold text-walnut leading-snug group-hover:text-brass transition-colors line-clamp-2">
            {media.title}
          </h3>
          <p className="font-serif italic text-sm text-mahogany mt-0.5">
            by {media.creator}
          </p>
        </div>

        {/* Release Year and Genres */}
        <div className="flex flex-wrap items-center gap-2 text-xs font-sans text-mahogany/80 mb-3">
          {media.releaseYear && (
            <span className="flex items-center gap-1">
              <Calendar className="w-3 h-3 text-brass" />
              {media.releaseYear}
            </span>
          )}

          {media.genres && media.genres.length > 0 && (
            <span className="flex items-center gap-1">
              <Tag className="w-3 h-3 text-brass" />
              {media.genres.slice(0, 2).join(", ")}
            </span>
          )}
        </div>

        {/* Personal Rating Stars */}
        {entry.rating ? (
          <div className="flex items-center gap-1 mt-auto pt-2 border-t border-[#F1E7D3]">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={`w-3.5 h-3.5 ${
                  (entry.rating || 0) >= star
                    ? "fill-brass text-brass"
                    : "text-[#E3D9C6]"
                }`}
              />
            ))}
          </div>
        ) : null}
      </div>

      {/* Card Footer with Delete Action */}
      <div className="px-5 py-2.5 bg-[#FDFBF7] border-t border-[#E8DFCF] flex items-center justify-between text-[11px] text-mahogany font-sans">
        <span>Recorded {new Date(entry.addedAt).toLocaleDateString()}</span>
        <button
          onClick={handleDelete}
          disabled={isDeleting}
          title="Remove from archive"
          className="p-1 text-mahogany/60 hover:text-red-700 transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </article>
  );
}
