"use client";

import { FolderOpen, BookOpen, Film, Edit3, Trash2 } from "lucide-react";
import type { EnrichedCollection } from "@/types/media";

interface CollectionCardProps {
  enriched: EnrichedCollection;
  onSelect: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function CollectionCard({
  enriched,
  onSelect,
  onEdit,
  onDelete,
}: CollectionCardProps) {
  const { collection, items } = enriched;
  const bookCount = items.filter((i) => i.media.type === "book").length;
  const movieCount = items.filter((i) => i.media.type === "movie").length;

  return (
    <div
      onClick={onSelect}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect();
        }
      }}
      aria-label={`Collection: ${collection.name}. ${items.length} works. Click to open.`}
      className="group relative rounded-sm border border-[#E3D9C6] hover:border-brass/70 bg-white hover:bg-[#FDFBF7] p-5 shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer flex flex-col justify-between"
    >
      {/* Card Header */}
      <div>
        <div className="flex items-start justify-between gap-3 mb-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded bg-[#F1E7D3] border border-[#D7C5A6] flex items-center justify-center text-brass shrink-0 group-hover:scale-105 transition-transform">
              <FolderOpen className="w-4 h-4" />
            </div>
            <h3 className="font-serif font-bold text-lg sm:text-xl text-walnut leading-snug group-hover:text-brass transition-colors line-clamp-1">
              {collection.name}
            </h3>
          </div>

          <div
            className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={onEdit}
              aria-label={`Edit collection ${collection.name}`}
              className="p-1 text-mahogany hover:text-walnut hover:bg-[#F1E7D3] rounded transition-colors"
              title="Edit Collection"
            >
              <Edit3 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={onDelete}
              aria-label={`Delete collection ${collection.name}`}
              className="p-1 text-mahogany hover:text-red-700 hover:bg-red-50 rounded transition-colors"
              title="Delete Collection"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {collection.description && (
          <p className="text-xs font-serif italic text-mahogany/80 line-clamp-2 mb-3">
            &ldquo;{collection.description}&rdquo;
          </p>
        )}
      </div>

      {/* Mini Media Preview Row */}
      <div className="mt-4 pt-3 border-t border-[#F1E7D3]">
        {items.length === 0 ? (
          <div className="text-[11px] font-sans text-mahogany/50 italic py-1">
            Empty collection &middot; Click to add works
          </div>
        ) : (
          <div className="flex items-center gap-1.5 overflow-hidden py-1">
            {items.slice(0, 4).map((item) => {
              const isBook = item.media.type === "book";
              return (
                <div
                  key={item.entry.id}
                  className={`h-7 px-2 rounded-sm border flex items-center gap-1 text-[10px] font-serif truncate max-w-[120px] ${
                    isBook
                      ? "bg-[#F1E7D3] border-brass/40 text-walnut"
                      : "bg-[#783D3D]/10 border-burgundy/30 text-burgundy"
                  }`}
                  title={`${item.media.title} by ${item.media.creator}`}
                >
                  {isBook ? (
                    <BookOpen className="w-2.5 h-2.5 shrink-0 text-brass" />
                  ) : (
                    <Film className="w-2.5 h-2.5 shrink-0 text-burgundy" />
                  )}
                  <span className="truncate">{item.media.title}</span>
                </div>
              );
            })}
            {items.length > 4 && (
              <span className="text-[10px] font-sans font-bold text-brass pl-1">
                +{items.length - 4}
              </span>
            )}
          </div>
        )}

        {/* Counter Footer */}
        <div className="flex items-center justify-between text-[11px] font-sans text-mahogany/70 mt-2">
          <span>
            {items.length} {items.length === 1 ? "work" : "works"}
          </span>
          <div className="flex items-center gap-2">
            {bookCount > 0 && <span>{bookCount} books</span>}
            {movieCount > 0 && <span>{movieCount} films</span>}
          </div>
        </div>
      </div>
    </div>
  );
}
