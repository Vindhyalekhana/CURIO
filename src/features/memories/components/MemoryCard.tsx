"use client";

import { useEffect, useState } from "react";
import {
  Calendar,
  MapPin,
  Clock,
  Bookmark,
  Quote,
  Maximize2,
  Edit2,
  Trash2,
  Image as ImageIcon,
} from "lucide-react";
import type { EnrichedMemoryItem } from "@/types/media";

interface MemoryCardProps {
  memoryItem: EnrichedMemoryItem;
  mode?: "scrapbook" | "journal";
  onOpenLightbox: (memoryItem: EnrichedMemoryItem, attachmentIndex?: number) => void;
  onEdit?: (memoryItem: EnrichedMemoryItem) => void;
  onDelete?: (memoryId: string) => void;
  showMediaBadge?: boolean;
}

export function MemoryCard({
  memoryItem,
  mode = "scrapbook",
  onOpenLightbox,
  onEdit,
  onDelete,
  showMediaBadge = false,
}: MemoryCardProps) {
  const { memory, attachments, media } = memoryItem;
  const [thumbUrl, setThumbUrl] = useState<string | null>(null);

  // Generate object URL for thumbnail blob
  useEffect(() => {
    if (attachments.length === 0) {
      setThumbUrl(null);
      return;
    }

    const firstAtt = attachments[0];
    const blobToUse = firstAtt.thumbnailBlob || firstAtt.blob;
    if (blobToUse) {
      const url = URL.createObjectURL(blobToUse);
      setThumbUrl(url);
      return () => URL.revokeObjectURL(url);
    }
  }, [attachments]);

  const formattedDate = memory.eventDate
    ? new Date(memory.eventDate).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : new Date(memory.createdAt).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });

  // 1. Scrapbook Polaroid / Keepsake Mode
  if (mode === "scrapbook") {
    return (
      <div className="group relative bg-[#FFFFFF] border border-[#D7C5A6] rounded-xs shadow-sm hover:shadow-md transition-all duration-300 p-3 sm:p-3.5 flex flex-col justify-between">
        {/* Top Header & Actions */}
        <div className="flex items-start justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[9px] uppercase font-sans font-bold tracking-wider px-1.5 py-0.5 rounded-xs bg-[#F1E7D3] text-brass border border-[#D7C5A6]">
              {memory.memoryType.replace("_", " ")}
            </span>
            {showMediaBadge && media && (
              <span className="text-[9px] font-serif font-bold text-walnut/80 truncate max-w-[140px]">
                {media.title}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            {onEdit && (
              <button
                onClick={() => onEdit(memoryItem)}
                className="p-1 text-walnut/60 hover:text-walnut hover:bg-parchment/60 rounded-xs transition-colors"
                title="Edit Memory"
              >
                <Edit2 className="w-3.5 h-3.5" />
              </button>
            )}
            {onDelete && (
              <button
                onClick={() => {
                  if (confirm(`Remove this memory "${memory.title}"?`)) {
                    onDelete(memory.id);
                  }
                }}
                className="p-1 text-red-600/60 hover:text-red-700 hover:bg-red-50 rounded-xs transition-colors"
                title="Delete Memory"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Polaroid Picture Canvas */}
        {thumbUrl ? (
          <div
            onClick={() => onOpenLightbox(memoryItem, 0)}
            className="relative w-full aspect-4/3 bg-[#1A1412] rounded-xs overflow-hidden cursor-pointer shadow-inner mb-3 group/img"
          >
            <img
              src={thumbUrl}
              alt={memory.title}
              className="w-full h-full object-cover transition-transform duration-500 group-hover/img:scale-105"
            />
            <div className="absolute inset-0 bg-black/30 opacity-0 group-hover/img:opacity-100 flex items-center justify-center transition-opacity text-white">
              <Maximize2 className="w-5 h-5 drop-shadow-md" />
            </div>
            {attachments.length > 1 && (
              <div className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded-xs bg-black/70 text-white text-[9px] font-sans flex items-center gap-1 border border-white/20">
                <ImageIcon className="w-2.5 h-2.5" />
                <span>+{attachments.length - 1}</span>
              </div>
            )}
          </div>
        ) : null}

        {/* Memory Content */}
        <div className="space-y-1.5 flex-1">
          <h4 className="font-serif font-bold text-base text-walnut leading-snug line-clamp-2">
            {memory.title}
          </h4>

          {/* Quote if present */}
          {memory.quoteText && (
            <p className="font-serif italic text-xs text-walnut/80 border-l-2 border-brass pl-2 py-0.5 my-1 line-clamp-3">
              &ldquo;{memory.quoteText}&rdquo;
            </p>
          )}

          {/* Description */}
          {memory.description && (
            <p className="text-xs font-sans text-walnut/70 line-clamp-3 leading-relaxed">
              {memory.description}
            </p>
          )}
        </div>

        {/* Footer Meta Stamps */}
        <div className="pt-2.5 mt-2 border-t border-[#E8DFCF] flex items-center justify-between text-[10px] font-sans text-mahogany/80">
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1">
              <Calendar className="w-3 h-3 text-brass" />
              {formattedDate}
            </span>
            {memory.location && (
              <span className="flex items-center gap-1 truncate max-w-[100px]">
                <MapPin className="w-3 h-3 text-brass shrink-0" />
                <span className="truncate">{memory.location}</span>
              </span>
            )}
          </div>

          <div>
            {memory.timestamp ? (
              <span className="font-mono text-brass font-semibold">
                {memory.timestamp}
              </span>
            ) : memory.pageNumber ? (
              <span className="text-brass font-semibold">
                p. {memory.pageNumber}
              </span>
            ) : null}
          </div>
        </div>
      </div>
    );
  }

  // 2. Chronological Journal Mode
  return (
    <div className="relative pl-6 sm:pl-8 pb-6 border-l-2 border-[#D7C5A6] last:border-l-transparent group">
      {/* Timeline Node Icon */}
      <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-parchment border-2 border-brass flex items-center justify-center" />

      <div className="bg-[#FFFFFF] border border-[#D7C5A6] rounded-xs p-4 sm:p-5 shadow-xs hover:shadow-sm transition-all">
        {/* Meta Bar */}
        <div className="flex items-center justify-between text-xs font-sans text-mahogany mb-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-bold text-walnut flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-brass" />
              {formattedDate}
            </span>
            {memory.location && (
              <span className="flex items-center gap-1 text-mahogany/80">
                <MapPin className="w-3 h-3 text-brass" />
                {memory.location}
              </span>
            )}
            {memory.timestamp && (
              <span className="flex items-center gap-1 font-mono text-brass font-semibold">
                <Clock className="w-3 h-3" />
                {memory.timestamp}
              </span>
            )}
            {memory.pageNumber && (
              <span className="flex items-center gap-1 text-brass font-semibold">
                <Bookmark className="w-3 h-3" />
                Page {memory.pageNumber} {memory.chapter ? `(${memory.chapter})` : ""}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            {onEdit && (
              <button
                onClick={() => onEdit(memoryItem)}
                className="p-1 text-walnut/60 hover:text-walnut hover:bg-parchment/60 rounded-xs transition-colors"
                title="Edit Memory"
              >
                <Edit2 className="w-3.5 h-3.5" />
              </button>
            )}
            {onDelete && (
              <button
                onClick={() => {
                  if (confirm(`Remove this memory "${memory.title}"?`)) {
                    onDelete(memory.id);
                  }
                }}
                className="p-1 text-red-600/60 hover:text-red-700 hover:bg-red-50 rounded-xs transition-colors"
                title="Delete Memory"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Title & Associated Media */}
        <div className="mb-2">
          <h3 className="font-serif font-bold text-lg text-walnut leading-snug">
            {memory.title}
          </h3>
          {showMediaBadge && media && (
            <p className="text-xs font-serif italic text-mahogany mt-0.5">
              from {media.title} by {media.creator}
            </p>
          )}
        </div>

        {/* Quote Block */}
        {memory.quoteText && (
          <div className="my-3 p-3 bg-[#FDFBF7] border-l-2 border-brass rounded-r-xs relative">
            <Quote className="w-4 h-4 text-brass/40 absolute top-2 right-2" />
            <p className="font-serif italic text-sm text-walnut leading-relaxed">
              &ldquo;{memory.quoteText}&rdquo;
            </p>
          </div>
        )}

        {/* Description / Story */}
        {memory.description && (
          <p className="text-xs sm:text-sm font-sans text-walnut/80 leading-relaxed whitespace-pre-line mb-3">
            {memory.description}
          </p>
        )}

        {/* Attached Photos Strip */}
        {attachments.length > 0 && (
          <div className="pt-2 flex flex-wrap gap-2">
            {attachments.map((att, idx) => (
              <div
                key={att.id}
                onClick={() => onOpenLightbox(memoryItem, idx)}
                className="relative w-20 h-20 rounded-xs overflow-hidden border border-[#D7C5A6] cursor-pointer hover:border-brass transition-all group/thumb shadow-2xs"
              >
                <img
                  src={thumbUrl && idx === 0 ? thumbUrl : URL.createObjectURL(att.thumbnailBlob || att.blob)}
                  alt={att.caption || memory.title}
                  className="w-full h-full object-cover group-hover/thumb:scale-105 transition-transform"
                />
                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover/thumb:opacity-100 flex items-center justify-center transition-opacity text-white">
                  <Maximize2 className="w-4 h-4" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
