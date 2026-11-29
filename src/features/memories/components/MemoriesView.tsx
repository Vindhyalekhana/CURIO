"use client";

import { useEffect, useState, useMemo } from "react";
import {
  Camera,
  Search,
  LayoutGrid,
  List,
  Sparkles,
  BookOpen,
  Film,
  Quote,
  Feather,
  Filter,
} from "lucide-react";
import type { EnrichedMemoryItem, MemoryType, MediaType } from "@/types/media";
import { memoryRepository } from "@/db/repositories/memoryRepository";
import { MemoryCard } from "./MemoryCard";
import { MemoryLightbox } from "./MemoryLightbox";
import { AddMemoryModal } from "./AddMemoryModal";
import Link from "next/link";

export function MemoriesView() {
  const [memories, setMemories] = useState<EnrichedMemoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMediaType, setSelectedMediaType] = useState<"all" | MediaType>("all");
  const [selectedMemoryType, setSelectedMemoryType] = useState<"all" | MemoryType>("all");
  const [viewMode, setViewMode] = useState<"scrapbook" | "journal">("scrapbook");

  // Lightbox & Edit state
  const [lightboxMemory, setLightboxMemory] = useState<EnrichedMemoryItem | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [editingMemory, setEditingMemory] = useState<EnrichedMemoryItem | null>(null);

  const loadMemories = async () => {
    try {
      setIsLoading(true);
      const data = await memoryRepository.getAllEnriched();
      setMemories(data);
    } catch {
      // Non-critical fallback
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadMemories();
  }, []);

  const handleDelete = async (memoryId: string) => {
    try {
      await memoryRepository.deleteMemory(memoryId);
      await loadMemories();
    } catch {
      // Error handling
    }
  };

  const handleOpenLightbox = (item: EnrichedMemoryItem, index: number = 0) => {
    setLightboxMemory(item);
    setLightboxIndex(index);
  };

  // Filtered & Searched memories
  const filteredMemories = useMemo(() => {
    return memories.filter((item) => {
      // 1. Media Type Filter
      if (selectedMediaType !== "all" && item.media?.type !== selectedMediaType) {
        return false;
      }

      // 2. Memory Type Filter
      if (selectedMemoryType !== "all" && item.memory.memoryType !== selectedMemoryType) {
        return false;
      }

      // 3. Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesTitle = item.memory.title.toLowerCase().includes(q);
        const matchesDesc = item.memory.description?.toLowerCase().includes(q);
        const matchesQuote = item.memory.quoteText?.toLowerCase().includes(q);
        const matchesMedia = item.media?.title.toLowerCase().includes(q);
        const matchesCreator = item.media?.creator.toLowerCase().includes(q);
        const matchesLocation = item.memory.location?.toLowerCase().includes(q);

        return (
          matchesTitle ||
          matchesDesc ||
          matchesQuote ||
          matchesMedia ||
          matchesCreator ||
          matchesLocation
        );
      }

      return true;
    });
  }, [memories, selectedMediaType, selectedMemoryType, searchQuery]);

  const totalPhotos = memories.reduce((acc, m) => acc + m.attachments.length, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fadeIn">
      {/* Hero Header */}
      <div className="border-b border-[#E3D9C6] pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-[10px] uppercase font-sans font-bold tracking-[0.25em] text-brass">
              Curio Cabinet Memoir
            </span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-walnut">
            Memories & Keepsakes
          </h1>
          <p className="text-sm font-sans text-mahogany tracking-wider mt-1 max-w-2xl">
            A visual scrapbook and personal chronicle of scenes, photographs, book passages, tickets, and impressions gathered across your collection.
          </p>
        </div>

        {/* Stats Pill */}
        <div className="flex items-center gap-3">
          <div className="px-4 py-2 bg-white border border-[#D7C5A6] rounded-xs shadow-2xs flex items-center gap-4 text-xs font-sans">
            <div>
              <span className="text-[10px] uppercase font-bold text-mahogany/70 tracking-wider block">
                Moments
              </span>
              <span className="font-serif font-bold text-base text-walnut">
                {memories.length}
              </span>
            </div>
            <div className="w-[1px] h-6 bg-[#D7C5A6]" />
            <div>
              <span className="text-[10px] uppercase font-bold text-mahogany/70 tracking-wider block">
                Photographs
              </span>
              <span className="font-serif font-bold text-base text-walnut">
                {totalPhotos}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Control Bar: Search, Filters & View Toggle */}
      <div className="bg-[#FFFFFF] border border-[#D7C5A6] rounded-xs p-4 shadow-2xs flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-brass absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search moments, quotes, notes, or media..."
            className="w-full pl-9 pr-4 py-2 bg-[#FDFBF7] border border-[#E3D9C6] rounded-xs text-xs font-sans text-walnut placeholder:text-walnut/40 focus:outline-hidden focus:border-brass"
          />
        </div>

        {/* Filter Badges & Toggle */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs font-sans">
          {/* Media Type Filter */}
          <div className="flex items-center border border-[#D7C5A6] rounded-xs bg-[#FDFBF7] p-0.5">
            <button
              onClick={() => setSelectedMediaType("all")}
              className={`px-2.5 py-1 rounded-2xs transition-colors ${
                selectedMediaType === "all"
                  ? "bg-walnut text-[#F1E7D3] font-medium"
                  : "text-mahogany hover:text-walnut"
              }`}
            >
              All
            </button>
            <button
              onClick={() => setSelectedMediaType("book")}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-2xs transition-colors ${
                selectedMediaType === "book"
                  ? "bg-walnut text-[#F1E7D3] font-medium"
                  : "text-mahogany hover:text-walnut"
              }`}
            >
              <BookOpen className="w-3 h-3 text-brass" /> Books
            </button>
            <button
              onClick={() => setSelectedMediaType("movie")}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-2xs transition-colors ${
                selectedMediaType === "movie"
                  ? "bg-walnut text-[#F1E7D3] font-medium"
                  : "text-mahogany hover:text-walnut"
              }`}
            >
              <Film className="w-3 h-3 text-burgundy" /> Cinema
            </button>
          </div>

          {/* Memory Type Filter */}
          <div className="relative">
            <select
              value={selectedMemoryType}
              onChange={(e) => setSelectedMemoryType(e.target.value as any)}
              className="px-2.5 py-1.5 bg-[#FDFBF7] border border-[#D7C5A6] rounded-xs text-xs text-walnut focus:outline-hidden focus:border-brass cursor-pointer"
            >
              <option value="all">All Moment Types</option>
              <option value="photograph">📷 Photographs</option>
              <option value="screenshot">🎬 Screenshots</option>
              <option value="favorite_scene">🎥 Favourite Scenes</option>
              <option value="favorite_passage">📖 Favourite Passages</option>
              <option value="quote">💬 Quotes</option>
              <option value="personal_reflection">💭 Notes & Reflections</option>
              <option value="reading_moment">☕ Reading Moments</option>
              <option value="viewing_moment">🍿 Viewing Moments</option>
            </select>
          </div>

          {/* View Mode Toggle (Scrapbook vs Journal) */}
          <div className="flex items-center border border-[#D7C5A6] rounded-xs bg-[#FDFBF7] p-0.5 ml-auto">
            <button
              onClick={() => setViewMode("scrapbook")}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-2xs transition-colors ${
                viewMode === "scrapbook"
                  ? "bg-walnut text-[#F1E7D3] font-medium shadow-2xs"
                  : "text-mahogany hover:text-walnut"
              }`}
              title="Scrapbook Gallery Grid"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Scrapbook</span>
            </button>
            <button
              onClick={() => setViewMode("journal")}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-2xs transition-colors ${
                viewMode === "journal"
                  ? "bg-walnut text-[#F1E7D3] font-medium shadow-2xs"
                  : "text-mahogany hover:text-walnut"
              }`}
              title="Chronological Journal Timeline"
            >
              <List className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Timeline</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      {isLoading ? (
        <div className="py-20 text-center text-xs font-sans text-mahogany/70">
          Gathering your memoirs and photo archives...
        </div>
      ) : filteredMemories.length === 0 ? (
        <div className="p-12 text-center bg-white border border-[#D7C5A6] rounded-xs shadow-xs space-y-4 max-w-lg mx-auto">
          <div className="w-12 h-12 mx-auto rounded-full bg-parchment border border-brass/40 flex items-center justify-center text-walnut shadow-2xs">
            <Camera className="w-6 h-6 text-brass" />
          </div>
          <div>
            <h3 className="font-serif text-xl font-bold text-walnut">
              {searchQuery || selectedMediaType !== "all" || selectedMemoryType !== "all"
                ? "No Matching Memories Found"
                : "Your Memoir Cabinet is Awaiting Stories"}
            </h3>
            <p className="text-xs font-sans text-mahogany tracking-wide mt-1 leading-relaxed">
              {searchQuery || selectedMediaType !== "all" || selectedMemoryType !== "all"
                ? "Try adjusting your search query or filter tags to reveal more entries."
                : "Open any book in your Library or film in your Cinema, click 'Add Memory', and attach photos, scenes, quotes, or tickets to preserve the experience."}
            </p>
          </div>

          <div className="pt-2 flex items-center justify-center gap-3">
            <Link
              href="/library"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-walnut text-[#F1E7D3] rounded-xs text-xs font-sans font-medium hover:bg-[#3D2F22] transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5 text-brass" /> Explore Library
            </Link>
            <Link
              href="/cinema"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-[#D7C5A6] text-walnut rounded-xs text-xs font-sans font-medium hover:bg-parchment/60 transition-colors"
            >
              <Film className="w-3.5 h-3.5 text-burgundy" /> Explore Cinema
            </Link>
          </div>
        </div>
      ) : viewMode === "scrapbook" ? (
        /* Scrapbook Polaroid Grid */
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {filteredMemories.map((m) => (
            <MemoryCard
              key={m.memory.id}
              memoryItem={m}
              mode="scrapbook"
              showMediaBadge
              onOpenLightbox={handleOpenLightbox}
              onEdit={(item) => setEditingMemory(item)}
              onDelete={handleDelete}
            />
          ))}
        </div>
      ) : (
        /* Chronological Journal Timeline */
        <div className="max-w-3xl mx-auto pt-4 space-y-4">
          {filteredMemories.map((m) => (
            <MemoryCard
              key={m.memory.id}
              memoryItem={m}
              mode="journal"
              showMediaBadge
              onOpenLightbox={handleOpenLightbox}
              onEdit={(item) => setEditingMemory(item)}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {/* Edit Memory Modal */}
      {editingMemory && (
        <AddMemoryModal
          isOpen={!!editingMemory}
          onClose={() => setEditingMemory(null)}
          mediaItemId={editingMemory.memory.mediaItemId}
          mediaTitle={editingMemory.media?.title || "Curiosity"}
          mediaType={editingMemory.media?.type || "book"}
          existingMemory={editingMemory}
          onMemorySaved={loadMemories}
        />
      )}

      {/* Full-Screen Lightbox */}
      {lightboxMemory && (
        <MemoryLightbox
          isOpen={!!lightboxMemory}
          onClose={() => setLightboxMemory(null)}
          memoryItem={lightboxMemory}
          initialAttachmentIndex={lightboxIndex}
        />
      )}
    </div>
  );
}
