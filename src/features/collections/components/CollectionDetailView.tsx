"use client";

import { useState, useMemo } from "react";
import {
  ArrowLeft,
  FolderOpen,
  Plus,
  Edit3,
  Trash2,
  BookOpen,
  Film,
  Search,
  X,
  Star,
} from "lucide-react";
import type { Collection, EnrichedMediaItem } from "@/types/media";
import { collectionRepository } from "@/db/repositories/collectionRepository";
import { AddMediaToCollectionModal } from "./AddMediaToCollectionModal";
import { CreateCollectionModal } from "./CreateCollectionModal";
import { MediaDetailModal } from "@/features/media/components/MediaDetailModal";
import { BookCoverFallback } from "@/features/media/components/BookCoverFallback";
import { MoviePosterFallback } from "@/features/media/components/MoviePosterFallback";

interface CollectionDetailViewProps {
  collection: Collection;
  items: EnrichedMediaItem[];
  onBack: () => void;
  onRefresh: () => void;
}

export function CollectionDetailView({
  collection,
  items,
  onBack,
  onRefresh,
}: CollectionDetailViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "book" | "movie">("all");

  // Modals
  const [isAddMediaOpen, setIsAddMediaOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState<EnrichedMediaItem | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  const currentEntryIds = useMemo(() => {
    return new Set(items.map((i) => i.entry.id));
  }, [items]);

  const filteredItems = useMemo(() => {
    return items.filter(({ media }) => {
      if (typeFilter !== "all" && media.type !== typeFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const inTitle = media.title.toLowerCase().includes(q);
        const inCreator = media.creator.toLowerCase().includes(q);
        if (!inTitle && !inCreator) return false;
      }
      return true;
    });
  }, [items, searchQuery, typeFilter]);

  const bookCount = items.filter((i) => i.media.type === "book").length;
  const movieCount = items.filter((i) => i.media.type === "movie").length;

  const handleRemoveMedia = async (entryId: string, title: string) => {
    if (confirm(`Remove "${title}" from this collection? (It will remain in your library)`)) {
      await collectionRepository.removeMediaFromCollection(collection.id, entryId);
      onRefresh();
    }
  };

  const handleDeleteCollection = async () => {
    if (
      confirm(
        `Delete collection "${collection.name}"? (No books or films will be deleted from your archive)`
      )
    ) {
      await collectionRepository.deleteCollection(collection.id);
      onBack();
    }
  };

  const handleSelectMedia = (item: EnrichedMediaItem) => {
    setSelectedMedia(item);
    setIsDetailOpen(true);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Navigation & Header */}
      <div>
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-sans text-mahogany hover:text-walnut mb-4 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Collections</span>
        </button>

        <section className="relative overflow-hidden rounded-sm border border-[#E3D9C6] bg-gradient-to-b from-[#FFFFFF] to-[#F8F5EF] p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3 max-w-xl">
              <div className="w-12 h-12 rounded bg-[#F1E7D3] border border-[#D7C5A6] flex items-center justify-center text-brass shrink-0 shadow-sm">
                <FolderOpen className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] uppercase font-sans tracking-[0.25em] text-brass font-bold">
                  Curated Collection
                </span>
                <h1 className="text-2xl sm:text-4xl font-serif font-bold text-walnut mt-0.5">
                  {collection.name}
                </h1>
                {collection.description && (
                  <p className="mt-2 text-sm font-serif italic text-mahogany/90 leading-relaxed">
                    &ldquo;{collection.description}&rdquo;
                  </p>
                )}
                <div className="flex items-center gap-3 text-xs font-sans text-mahogany/70 mt-3">
                  <span>{items.length} works</span>
                  <span>&middot;</span>
                  <span>{bookCount} books</span>
                  <span>&middot;</span>
                  <span>{movieCount} films</span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 self-start sm:self-center">
              <button
                onClick={() => setIsAddMediaOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-walnut text-[#F1E7D3] hover:bg-[#3D2F22] rounded text-xs font-sans font-medium transition-colors shadow-sm"
              >
                <Plus className="w-3.5 h-3.5 text-brass" />
                <span>Add Works</span>
              </button>
              <button
                onClick={() => setIsEditModalOpen(true)}
                aria-label="Edit collection details"
                className="p-2 border border-[#D7C5A6] hover:bg-[#F8F5EF] text-mahogany rounded transition-colors"
                title="Edit Collection Details"
              >
                <Edit3 className="w-4 h-4" />
              </button>
              <button
                onClick={handleDeleteCollection}
                aria-label="Delete collection"
                className="p-2 border border-[#D7C5A6] hover:bg-red-50 text-mahogany hover:text-red-700 rounded transition-colors"
                title="Delete Collection"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Toolbar */}
      {items.length > 0 && (
        <section className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-3.5 rounded-sm border border-[#E3D9C6] bg-white shadow-sm">
          <div className="flex items-center gap-1.5 text-xs font-sans">
            {[
              { key: "all", label: `All (${items.length})` },
              { key: "book", label: `Books (${bookCount})` },
              { key: "movie", label: `Films (${movieCount})` },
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

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-mahogany/60 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter collection..."
              className="w-full pl-9 pr-3 py-1.5 bg-[#FDFBF7] border border-[#D7C5A6] rounded text-sm text-walnut placeholder:text-mahogany/50 focus:outline-none focus:border-brass"
            />
          </div>
        </section>
      )}

      {/* Items Grid or Empty State */}
      <section>
        {items.length === 0 ? (
          <div className="text-center py-16 px-4 border-2 border-dashed border-[#D7C5A6] rounded-sm bg-[#FDFBF7] max-w-lg mx-auto">
            <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-[#F1E7D3] flex items-center justify-center text-brass">
              <Plus className="w-6 h-6" />
            </div>
            <h3 className="font-serif text-xl font-bold text-walnut">
              This Collection is Empty
            </h3>
            <p className="mt-1 text-xs font-sans text-mahogany leading-relaxed">
              Assemble books and films from your library to populate this curated anthology.
            </p>
            <button
              onClick={() => setIsAddMediaOpen(true)}
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 bg-walnut text-[#F1E7D3] hover:bg-[#3D2F22] rounded text-xs font-sans font-medium"
            >
              <Plus className="w-3.5 h-3.5 text-brass" />
              <span>Add First Work</span>
            </button>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="text-center py-12 text-sm font-sans text-mahogany">
            No works match your search.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {filteredItems.map((item) => {
              const isBook = item.media.type === "book";

              return (
                <div
                  key={item.entry.id}
                  onClick={() => handleSelectMedia(item)}
                  className="group relative rounded-sm border border-[#E3D9C6] hover:border-brass/70 bg-white p-2.5 shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
                >
                  {/* Remove Button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveMedia(item.entry.id, item.media.title);
                    }}
                    aria-label={`Remove ${item.media.title} from collection`}
                    className="absolute top-3.5 right-3.5 z-20 w-6 h-6 rounded-full bg-walnut/70 text-white hover:bg-red-700 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow"
                    title="Remove from collection"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>

                  {/* Artwork Preview */}
                  <div className="w-full aspect-[2/3] rounded overflow-hidden bg-[#F8F5EF] border border-[#E3D9C6] mb-2 relative">
                    {item.media.coverUrl ? (
                      <img
                        src={item.media.coverUrl}
                        alt={item.media.title}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLElement).style.display = "none";
                        }}
                      />
                    ) : isBook ? (
                      <BookCoverFallback
                        title={item.media.title}
                        creator={item.media.creator}
                        releaseYear={item.media.releaseYear}
                      />
                    ) : (
                      <MoviePosterFallback
                        title={item.media.title}
                        creator={item.media.creator}
                        releaseYear={item.media.releaseYear}
                      />
                    )}
                  </div>

                  {/* Metadata */}
                  <div>
                    <div className="flex items-center gap-1 mb-0.5">
                      {isBook ? (
                        <BookOpen className="w-3 h-3 text-brass shrink-0" />
                      ) : (
                        <Film className="w-3 h-3 text-burgundy shrink-0" />
                      )}
                      <span className="text-[10px] uppercase font-sans tracking-wider text-mahogany/70">
                        {isBook ? "Book" : "Film"}
                      </span>
                    </div>
                    <h4 className="font-serif font-bold text-sm text-walnut leading-tight line-clamp-1 group-hover:text-brass transition-colors">
                      {item.media.title}
                    </h4>
                    <p className="font-serif italic text-xs text-mahogany/80 truncate">
                      {item.media.creator}
                    </p>
                    {item.entry.rating && (
                      <div className="flex items-center gap-0.5 text-brass mt-1">
                        <Star className="w-3 h-3 fill-brass" />
                        <span className="text-[11px] font-serif font-bold">
                          {item.entry.rating}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Add Media Modal */}
      <AddMediaToCollectionModal
        isOpen={isAddMediaOpen}
        onClose={() => setIsAddMediaOpen(false)}
        collection={collection}
        currentEntryIds={currentEntryIds}
        onItemAdded={onRefresh}
      />

      {/* Edit Collection Modal */}
      <CreateCollectionModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onSuccess={() => onRefresh()}
        editingCollection={collection}
      />

      {/* Media Detail Modal */}
      {selectedMedia && (
        <MediaDetailModal
          item={selectedMedia}
          isOpen={isDetailOpen}
          onClose={() => setIsDetailOpen(false)}
          onItemUpdated={onRefresh}
        />
      )}
    </div>
  );
}
