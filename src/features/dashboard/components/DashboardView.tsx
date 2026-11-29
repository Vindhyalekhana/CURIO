"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Plus, BookOpen, Film, CheckCircle2, Clock, Search, ArrowRight, Link as LinkIcon } from "lucide-react";
import { mediaRepository } from "@/db/repositories/mediaRepository";
import type { EnrichedMediaItem } from "@/types/media";
import { MediaCard } from "@/features/library/components/MediaCard";
import { AddMediaModal } from "@/features/library/components/AddMediaModal";
import { MediaDetailModal } from "@/features/media/components/MediaDetailModal";
import { QuickCaptureModal } from "@/features/capture/components/QuickCaptureModal";

export function DashboardView() {
  const [items, setItems] = useState<EnrichedMediaItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCaptureModalOpen, setIsCaptureModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<EnrichedMediaItem | null>(null);
  const [filterType, setFilterType] = useState<"all" | "book" | "movie">("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const refreshLibrary = async () => {
    try {
      setIsLoading(true);
      const data = await mediaRepository.getAllEnriched();
      setItems(data);
    } catch (err) {
      console.error("Failed to load media collection", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshLibrary();

    const handleExternalAdd = () => refreshLibrary();
    window.addEventListener("curio:media-added", handleExternalAdd);
    return () => window.removeEventListener("curio:media-added", handleExternalAdd);
  }, []);

  const handleDeleteItem = async (mediaId: string) => {
    await mediaRepository.deleteMedia(mediaId);
    await refreshLibrary();
  };

  const handleItemUpdated = async () => {
    await refreshLibrary();
    if (selectedItem) {
      const refreshed = await mediaRepository.getEnrichedById(selectedItem.media.id);
      setSelectedItem(refreshed || null);
    }
  };

  // Metrics calculation
  const totalBooks = items.filter((i) => i.media.type === "book").length;
  const totalMovies = items.filter((i) => i.media.type === "movie").length;
  const totalCompleted = items.filter((i) => i.entry.status === "completed").length;
  const totalInProgress = items.filter((i) => i.entry.status === "in_progress").length;

  // Filter & Search logic
  const filteredItems = items.filter(({ media, entry }) => {
    if (filterType !== "all" && media.type !== filterType) return false;
    if (filterStatus !== "all" && entry.status !== filterStatus) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = media.title.toLowerCase().includes(q);
      const matchCreator = media.creator.toLowerCase().includes(q);
      const matchGenre = media.genres.some((g) => g.toLowerCase().includes(q));
      if (!matchTitle && !matchCreator && !matchGenre) return false;
    }
    return true;
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Vintage Hero / Cabinet Welcome Banner */}
      <section className="relative overflow-hidden rounded-sm border border-[#E3D9C6] bg-gradient-to-b from-[#FFFFFF] to-[#F8F5EF] p-8 md:p-10 shadow-sm">
        <div className="max-w-2xl">
          <div className="flex items-center gap-2 mb-3">
            <span className="h-px w-8 bg-brass" />
            <span className="text-xs uppercase tracking-[0.25em] font-sans font-semibold text-brass">
              Cabinet of Curiosities
            </span>
          </div>

          <h1 className="text-3xl md:text-5xl font-serif font-bold text-walnut leading-tight">
            Every story has a place.
          </h1>

          <p className="mt-3 text-sm md:text-base font-sans text-mahogany/90 leading-relaxed">
            Welcome to your personal sanctuary for literature, cinema, and reflections.
            All records are preserved locally on this device.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              onClick={() => setIsCaptureModalOpen(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-walnut text-[#F1E7D3] hover:bg-[#3E3023] font-sans text-sm font-medium tracking-wide shadow transition-colors"
            >
              <LinkIcon className="w-4 h-4 text-brass" />
              <span>Quick Capture Link</span>
            </button>

            <button
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm bg-white border border-[#D7C5A6] text-walnut hover:bg-[#F8F5EF] font-sans text-sm font-medium tracking-wide transition-colors"
            >
              <Plus className="w-4 h-4 text-brass" />
              <span>Record Manually</span>
            </button>

            <Link
              href="/library"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-sm bg-white border border-[#D7C5A6] text-walnut hover:bg-[#F8F5EF] font-sans text-sm font-medium tracking-wide transition-colors"
            >
              <BookOpen className="w-4 h-4 text-brass" />
              <span>The Library</span>
            </Link>

            <Link
              href="/cinema"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-sm bg-white border border-[#D7C5A6] text-walnut hover:bg-[#F8F5EF] font-sans text-sm font-medium tracking-wide transition-colors"
            >
              <Film className="w-4 h-4 text-burgundy" />
              <span>The Cinema</span>
            </Link>
          </div>
        </div>

        {/* Vintage Monogram Watermark */}
        <div className="hidden lg:block absolute right-8 top-1/2 -translate-y-1/2 opacity-15 pointer-events-none">
          <div className="w-48 h-48 relative">
            <Image
              src="/brand/curio-emblem.svg"
              alt="Decorative Emblem"
              fill
              className="object-contain"
            />
          </div>
        </div>
      </section>

      {/* Metrics Row */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Link
          href="/library"
          className="p-4 rounded-sm border border-[#E3D9C6] bg-white shadow-sm flex items-center justify-between group hover:border-brass/70 transition-colors"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded bg-[#F1E7D3] flex items-center justify-center text-brass">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <div className="text-2xl font-serif font-bold text-walnut leading-none">
                {totalBooks}
              </div>
              <div className="text-[11px] font-sans uppercase tracking-wider text-mahogany mt-1">
                Books Shelved
              </div>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-mahogany/40 group-hover:text-brass transition-colors" />
        </Link>

        <Link
          href="/cinema"
          className="p-4 rounded-sm border border-[#E3D9C6] bg-white shadow-sm flex items-center justify-between group hover:border-burgundy/70 transition-colors"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded bg-[#783D3D]/10 flex items-center justify-center text-burgundy">
              <Film className="w-5 h-5" />
            </div>
            <div>
              <div className="text-2xl font-serif font-bold text-walnut leading-none">
                {totalMovies}
              </div>
              <div className="text-[11px] font-sans uppercase tracking-wider text-mahogany mt-1">
                Cinema Reels
              </div>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-mahogany/40 group-hover:text-burgundy transition-colors" />
        </Link>

        <div className="p-4 rounded-sm border border-[#E3D9C6] bg-white shadow-sm flex items-center gap-3.5">
          <div className="w-10 h-10 rounded bg-[#F1E7D3] flex items-center justify-center text-brass">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-serif font-bold text-walnut leading-none">
              {totalInProgress}
            </div>
            <div className="text-[11px] font-sans uppercase tracking-wider text-mahogany mt-1">
              In Progress
            </div>
          </div>
        </div>

        <div className="p-4 rounded-sm border border-[#E3D9C6] bg-white shadow-sm flex items-center gap-3.5">
          <div className="w-10 h-10 rounded bg-[#EAE4D5] flex items-center justify-center text-[#5A452D]">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-serif font-bold text-walnut leading-none">
              {totalCompleted}
            </div>
            <div className="text-[11px] font-sans uppercase tracking-wider text-mahogany mt-1">
              Completed
            </div>
          </div>
        </div>
      </section>

      {/* Filter & Search Bar */}
      <section className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 p-4 rounded-sm border border-[#E3D9C6] bg-white shadow-sm">
        {/* Category Tabs */}
        <div className="flex items-center gap-1 text-sm font-sans">
          <button
            onClick={() => setFilterType("all")}
            className={`px-3 py-1.5 rounded-sm transition-colors ${
              filterType === "all"
                ? "bg-[#F1E7D3] text-walnut font-bold"
                : "text-mahogany hover:bg-[#F8F5EF]"
            }`}
          >
            All Items
          </button>
          <button
            onClick={() => setFilterType("book")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-sm transition-colors ${
              filterType === "book"
                ? "bg-[#F1E7D3] text-walnut font-bold"
                : "text-mahogany hover:bg-[#F8F5EF]"
            }`}
          >
            <BookOpen className="w-3.5 h-3.5 text-brass" />
            <span>Books ({totalBooks})</span>
          </button>
          <button
            onClick={() => setFilterType("movie")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-sm transition-colors ${
              filterType === "movie"
                ? "bg-[#783D3D]/10 text-burgundy font-bold"
                : "text-mahogany hover:bg-[#F8F5EF]"
            }`}
          >
            <Film className="w-3.5 h-3.5 text-burgundy" />
            <span>Films ({totalMovies})</span>
          </button>
        </div>

        {/* Search Input */}
        <div className="relative flex-1 max-w-xs">
          <Search className="w-4 h-4 text-mahogany/60 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search titles, authors, directors..."
            className="w-full pl-9 pr-3 py-1.5 bg-[#FDFBF7] border border-[#D7C5A6] rounded text-sm text-walnut placeholder:text-mahogany/50 focus:outline-none focus:border-brass"
          />
        </div>
      </section>

      {/* Main Collection Grid / Empty State */}
      <section>
        {isLoading ? (
          <div className="text-center py-20 font-serif text-lg text-mahogany italic">
            Opening your personal cabinet...
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="text-center py-16 px-4 border-2 border-dashed border-[#D7C5A6] rounded-sm bg-[#FDFBF7]">
            <div className="w-16 h-16 mx-auto mb-4 relative opacity-60">
              <Image
                src="/brand/curio-icon.svg"
                alt="Empty Cabinet"
                fill
                className="object-contain"
              />
            </div>
            <h3 className="font-serif text-2xl font-bold text-walnut">
              {items.length === 0 ? "Your Cabinet is Empty" : "No Matching Curiosities Found"}
            </h3>
            <p className="mt-2 text-sm font-sans text-mahogany max-w-md mx-auto">
              {items.length === 0
                ? "Every profound journey starts with a single volume or film reel. Record your first story to begin your collection."
                : "Try adjusting your filter or search terms."}
            </p>
            {items.length === 0 && (
              <button
                onClick={() => setIsModalOpen(true)}
                className="mt-5 inline-flex items-center gap-2 px-4 py-2 bg-walnut text-[#F1E7D3] rounded text-sm font-sans hover:bg-[#3E3023] transition-colors"
              >
                <Plus className="w-4 h-4 text-brass" />
                <span>Add Your First Story</span>
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredItems.map((item) => (
              <MediaCard
                key={item.media.id}
                item={item}
                onDelete={handleDeleteItem}
                onClick={() => setSelectedItem(item)}
              />
            ))}
          </div>
        )}
      </section>

      {/* Add Media Modal */}
      <AddMediaModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={refreshLibrary}
      />

      {/* Quick Capture Modal */}
      <QuickCaptureModal
        isOpen={isCaptureModalOpen}
        onClose={() => setIsCaptureModalOpen(false)}
        onSuccess={refreshLibrary}
      />

      {/* Media Detail Modal */}
      <MediaDetailModal
        item={selectedItem}
        isOpen={!!selectedItem}
        onClose={() => setSelectedItem(null)}
        onItemUpdated={handleItemUpdated}
      />
    </div>
  );
}
