"use client";

import { useState, useEffect, useMemo } from "react";
import { X, Search, BookOpen, Film, Plus, Check } from "lucide-react";
import { mediaRepository } from "@/db/repositories/mediaRepository";
import { collectionRepository } from "@/db/repositories/collectionRepository";
import type { EnrichedMediaItem, Collection } from "@/types/media";

interface AddMediaToCollectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  collection: Collection;
  currentEntryIds: Set<string>;
  onItemAdded: () => void;
}

export function AddMediaToCollectionModal({
  isOpen,
  onClose,
  collection,
  currentEntryIds,
  onItemAdded,
}: AddMediaToCollectionModalProps) {
  const [allMedia, setAllMedia] = useState<EnrichedMediaItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "book" | "movie">("all");
  const [isLoading, setIsLoading] = useState(true);
  const [addingId, setAddingId] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setIsLoading(true);
      mediaRepository
        .getAllEnriched()
        .then((items) => setAllMedia(items))
        .catch((err) => console.error("Failed to load media for collection selector", err))
        .finally(() => setIsLoading(false));
    }
  }, [isOpen]);

  const filteredItems = useMemo(() => {
    return allMedia.filter(({ media }) => {
      if (typeFilter !== "all" && media.type !== typeFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const inTitle = media.title.toLowerCase().includes(q);
        const inCreator = media.creator.toLowerCase().includes(q);
        if (!inTitle && !inCreator) return false;
      }
      return true;
    });
  }, [allMedia, searchQuery, typeFilter]);

  if (!isOpen) return null;

  const handleAdd = async (entryId: string) => {
    try {
      setAddingId(entryId);
      await collectionRepository.addMediaToCollection(collection.id, entryId);
      onItemAdded();
    } catch (err) {
      console.error("Failed to add item to collection", err);
    } finally {
      setAddingId(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-walnut/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#FFFFFF] border-2 border-[#E3D9C6] shadow-2xl rounded-sm w-full max-w-xl max-h-[85vh] flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E8DFCF] bg-[#FDFBF7]">
          <div>
            <span className="text-[10px] tracking-[0.2em] uppercase font-sans text-brass font-bold">
              Curate Collection
            </span>
            <h2 className="text-xl font-serif font-bold text-walnut mt-0.5">
              Add Works to &ldquo;{collection.name}&rdquo;
            </h2>
          </div>
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 text-mahogany hover:text-walnut hover:bg-[#F1E7D3] rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="p-4 border-b border-[#E8DFCF] bg-white flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-mahogany/60 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title, author, director..."
              className="w-full pl-9 pr-3 py-1.5 bg-[#FDFBF7] border border-[#D7C5A6] rounded text-sm text-walnut placeholder:text-mahogany/50 focus:outline-none focus:border-brass"
            />
          </div>
          <div className="flex items-center gap-1 text-xs font-sans">
            {[
              { key: "all", label: "All" },
              { key: "book", label: "Books" },
              { key: "movie", label: "Films" },
            ].map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setTypeFilter(key as typeof typeFilter)}
                className={`px-3 py-1.5 rounded transition-colors ${
                  typeFilter === key
                    ? "bg-[#F1E7D3] text-walnut font-bold border border-[#D7C5A6]"
                    : "text-mahogany hover:bg-[#F8F5EF]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Media Item List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {isLoading ? (
            <div className="text-center py-12 font-serif italic text-mahogany">
              Reviewing archive registry...
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="text-center py-12 text-sm font-sans text-mahogany/70">
              No matching works found.
            </div>
          ) : (
            filteredItems.map(({ media, entry }) => {
              const isAlreadyIn = currentEntryIds.has(entry.id);
              const isBook = media.type === "book";

              return (
                <div
                  key={entry.id}
                  className="flex items-center justify-between p-3 rounded border border-[#E8DFCF] hover:border-brass/50 bg-[#FDFBF7] transition-all"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded bg-[#F1E7D3] flex items-center justify-center shrink-0">
                      {isBook ? (
                        <BookOpen className="w-3.5 h-3.5 text-brass" />
                      ) : (
                        <Film className="w-3.5 h-3.5 text-burgundy" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="font-serif font-bold text-sm text-walnut truncate">
                        {media.title}
                      </div>
                      <div className="text-xs font-serif italic text-mahogany truncate">
                        {media.creator} {media.releaseYear ? `(${media.releaseYear})` : ""}
                      </div>
                    </div>
                  </div>

                  <div>
                    {isAlreadyIn ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-sans text-brass font-bold px-2.5 py-1 rounded bg-[#F1E7D3] border border-[#D7C5A6]">
                        <Check className="w-3 h-3" />
                        In Collection
                      </span>
                    ) : (
                      <button
                        onClick={() => handleAdd(entry.id)}
                        disabled={addingId === entry.id}
                        className="inline-flex items-center gap-1 text-xs font-sans px-3 py-1 bg-walnut text-[#F1E7D3] hover:bg-[#3E3023] rounded transition-colors disabled:opacity-50"
                      >
                        <Plus className="w-3 h-3 text-brass" />
                        Add
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-[#E8DFCF] bg-[#FDFBF7] flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-walnut text-[#F1E7D3] rounded text-xs font-sans hover:bg-[#3E3023] transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
