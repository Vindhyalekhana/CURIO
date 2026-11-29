"use client";

import { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import {
  BookOpen,
  Plus,
  Search,
  Grid,
  Columns,
  CheckCircle2,
  Clock,
  Bookmark,
  ArrowUpDown,
  Link as LinkIcon,
} from "lucide-react";
import { mediaRepository } from "@/db/repositories/mediaRepository";
import type { EnrichedMediaItem, MediaStatus } from "@/types/media";
import { BookSpine } from "@/features/media/components/BookSpine";
import { MediaCard } from "@/features/library/components/MediaCard";
import { MediaDetailModal } from "@/features/media/components/MediaDetailModal";
import { AddMediaModal } from "@/features/library/components/AddMediaModal";
import { QuickCaptureModal } from "@/features/capture/components/QuickCaptureModal";

export function LibraryView() {
  const [books, setBooks] = useState<EnrichedMediaItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"spines" | "grid">("spines");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [genreFilter, setGenreFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"added" | "title" | "progress">("added");

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isCaptureModalOpen, setIsCaptureModalOpen] = useState(false);
  const [selectedBook, setSelectedBook] = useState<EnrichedMediaItem | null>(null);

  const fetchBooks = async () => {
    try {
      setIsLoading(true);
      const data = await mediaRepository.getByType("book");
      setBooks(data);
    } catch (err) {
      console.error("Failed to load library books", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks();

    const handleExternalAdd = () => fetchBooks();
    window.addEventListener("curio:media-added", handleExternalAdd);
    return () => window.removeEventListener("curio:media-added", handleExternalAdd);
  }, []);

  // Compute unique genres across all books
  const allGenres = useMemo(() => {
    const set = new Set<string>();
    books.forEach((b) => b.media.genres.forEach((g) => set.add(g)));
    return Array.from(set).sort();
  }, [books]);

  // Filter & Sort
  const filteredBooks = useMemo(() => {
    return books
      .filter(({ media, entry }) => {
        if (statusFilter !== "all" && entry.status !== statusFilter) return false;
        if (genreFilter !== "all" && !media.genres.includes(genreFilter)) return false;
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchTitle = media.title.toLowerCase().includes(q);
          const matchAuthor = media.creator.toLowerCase().includes(q);
          const matchGenre = media.genres.some((g) => g.toLowerCase().includes(q));
          if (!matchTitle && !matchAuthor && !matchGenre) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "title") {
          return a.media.title.localeCompare(b.media.title);
        }
        if (sortBy === "progress") {
          return (b.entry.progress || 0) - (a.entry.progress || 0);
        }
        return new Date(b.entry.addedAt).getTime() - new Date(a.entry.addedAt).getTime();
      });
  }, [books, statusFilter, genreFilter, searchQuery, sortBy]);

  // Statistics
  const currentlyReading = books.filter((b) => b.entry.status === "in_progress");
  const completedBooks = books.filter((b) => b.entry.status === "completed");
  const wantToRead = books.filter((b) => b.entry.status === "want_to_read");

  const handleOpenDetail = (book: EnrichedMediaItem) => {
    setSelectedBook(book);
  };

  const handleItemUpdated = async () => {
    await fetchBooks();
    if (selectedBook) {
      const refreshed = await mediaRepository.getEnrichedById(selectedBook.media.id);
      setSelectedBook(refreshed || null);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Library Vintage Header */}
      <section className="relative overflow-hidden rounded-sm border border-[#E3D9C6] bg-gradient-to-b from-[#FFFFFF] to-[#F8F5EF] p-8 md:p-10 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <div className="flex items-center gap-2 mb-2">
              <BookOpen className="w-4 h-4 text-brass" />
              <span className="text-xs uppercase tracking-[0.25em] font-sans font-semibold text-brass">
                Private Library
              </span>
            </div>
            <h1 className="text-3xl md:text-5xl font-serif font-bold text-walnut leading-tight">
              The Bookshelf
            </h1>
            <p className="mt-2 text-sm font-sans text-mahogany/90 italic font-serif">
              &ldquo;A room without books is like a body without a soul.&rdquo; &mdash; Cicero
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsCaptureModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm bg-white border border-[#D7C5A6] text-walnut hover:bg-parchment/60 font-sans text-sm font-medium tracking-wide shadow-2xs transition-colors"
            >
              <LinkIcon className="w-4 h-4 text-brass" />
              <span>Capture Link</span>
            </button>

            <button
              onClick={() => setIsAddModalOpen(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-walnut text-[#F1E7D3] hover:bg-[#3E3023] font-sans text-sm font-medium tracking-wide shadow transition-colors"
            >
              <Plus className="w-4 h-4 text-brass" />
              <span>Add Volume</span>
            </button>
          </div>
        </div>

        {/* Quick Shelf Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-8 pt-6 border-t border-[#E8DFCF]">
          <div>
            <div className="text-2xl font-serif font-bold text-walnut">{books.length}</div>
            <div className="text-[11px] font-sans uppercase tracking-wider text-mahogany">
              Total Volumes
            </div>
          </div>
          <div>
            <div className="text-2xl font-serif font-bold text-brass">{currentlyReading.length}</div>
            <div className="text-[11px] font-sans uppercase tracking-wider text-mahogany">
              On Reading Stand
            </div>
          </div>
          <div>
            <div className="text-2xl font-serif font-bold text-walnut">{wantToRead.length}</div>
            <div className="text-[11px] font-sans uppercase tracking-wider text-mahogany">
              Waiting on Shelf
            </div>
          </div>
          <div>
            <div className="text-2xl font-serif font-bold text-[#5A452D]">{completedBooks.length}</div>
            <div className="text-[11px] font-sans uppercase tracking-wider text-mahogany">
              Finished Volumes
            </div>
          </div>
        </div>
      </section>

      {/* Control & Filter Toolbar */}
      <section className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 p-4 rounded-sm border border-[#E3D9C6] bg-white shadow-sm">
        {/* Left: Search & Genre */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-mahogany/60 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search volumes, authors, topics..."
              className="w-full pl-9 pr-3 py-1.5 bg-[#FDFBF7] border border-[#D7C5A6] rounded text-sm text-walnut placeholder:text-mahogany/50 focus:outline-none focus:border-brass"
            />
          </div>

          {allGenres.length > 0 && (
            <select
              value={genreFilter}
              onChange={(e) => setGenreFilter(e.target.value)}
              className="px-3 py-1.5 bg-[#FDFBF7] border border-[#D7C5A6] rounded text-sm text-walnut focus:outline-none focus:border-brass"
            >
              <option value="all">All Genres</option>
              {allGenres.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Right: Status Filter, Sort, View Toggle */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Status Pills */}
          <div className="flex items-center gap-1 text-xs font-sans">
            <button
              onClick={() => setStatusFilter("all")}
              className={`px-2.5 py-1.5 rounded transition-colors ${
                statusFilter === "all"
                  ? "bg-[#F1E7D3] text-walnut font-bold"
                  : "text-mahogany hover:bg-[#F8F5EF]"
              }`}
            >
              All
            </button>
            <button
              onClick={() => setStatusFilter("in_progress")}
              className={`px-2.5 py-1.5 rounded transition-colors ${
                statusFilter === "in_progress"
                  ? "bg-[#F1E7D3] text-walnut font-bold"
                  : "text-mahogany hover:bg-[#F8F5EF]"
              }`}
            >
              Reading ({currentlyReading.length})
            </button>
            <button
              onClick={() => setStatusFilter("completed")}
              className={`px-2.5 py-1.5 rounded transition-colors ${
                statusFilter === "completed"
                  ? "bg-[#F1E7D3] text-walnut font-bold"
                  : "text-mahogany hover:bg-[#F8F5EF]"
              }`}
            >
              Completed ({completedBooks.length})
            </button>
          </div>

          <div className="h-5 w-[1px] bg-[#E8DFCF] mx-1" />

          {/* Sort Dropdown */}
          <div className="flex items-center gap-1.5 text-xs font-sans text-mahogany">
            <ArrowUpDown className="w-3.5 h-3.5 text-brass" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as "added" | "title" | "progress")}
              className="bg-transparent border-none text-walnut font-medium focus:outline-none cursor-pointer"
            >
              <option value="added">Recently Added</option>
              <option value="title">Title (A-Z)</option>
              <option value="progress">Reading Progress</option>
            </select>
          </div>

          <div className="h-5 w-[1px] bg-[#E8DFCF] mx-1" />

          {/* View Mode Toggle */}
          <div className="flex items-center border border-[#D7C5A6] rounded p-0.5 bg-[#FDFBF7]">
            <button
              onClick={() => setViewMode("spines")}
              className={`p-1.5 rounded transition-colors ${
                viewMode === "spines"
                  ? "bg-walnut text-[#F1E7D3]"
                  : "text-mahogany hover:text-walnut"
              }`}
              title="Bookshelf Spines View"
            >
              <Columns className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode("grid")}
              className={`p-1.5 rounded transition-colors ${
                viewMode === "grid"
                  ? "bg-walnut text-[#F1E7D3]"
                  : "text-mahogany hover:text-walnut"
              }`}
              title="Cover Card Grid View"
            >
              <Grid className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Main Bookshelf or Grid Display */}
      <section>
        {isLoading ? (
          <div className="text-center py-20 font-serif text-lg text-mahogany italic">
            Perusing library archives...
          </div>
        ) : filteredBooks.length === 0 ? (
          <div className="text-center py-16 px-4 border-2 border-dashed border-[#D7C5A6] rounded-sm bg-[#FDFBF7]">
            <div className="w-16 h-16 mx-auto mb-4 relative opacity-60">
              <Image
                src="/brand/curio-icon.svg"
                alt="Empty Shelf"
                fill
                className="object-contain"
              />
            </div>
            <h3 className="font-serif text-2xl font-bold text-walnut">
              {books.length === 0 ? "The Shelves are Quiet" : "No Volumes Match Your Search"}
            </h3>
            <p className="mt-2 text-sm font-sans text-mahogany max-w-md mx-auto">
              {books.length === 0
                ? "Every grand private library began with a solitary volume. Add your first book to place it upon the shelf."
                : "Try clearing your filters or search query."}
            </p>
            {books.length === 0 && (
              <button
                onClick={() => setIsAddModalOpen(true)}
                className="mt-5 inline-flex items-center gap-2 px-4 py-2 bg-walnut text-[#F1E7D3] rounded text-sm font-sans hover:bg-[#3E3023] transition-colors"
              >
                <Plus className="w-4 h-4 text-brass" />
                <span>Add First Book</span>
              </button>
            )}
          </div>
        ) : viewMode === "spines" ? (
          /* Realistic Vintage Wooden Bookshelf Presentation */
          <div className="space-y-12">
            <div className="bg-[#FFFFFF] border border-[#E3D9C6] rounded-sm p-6 shadow-md">
              <div className="flex items-center justify-between pb-3 mb-6 border-b border-[#E8DFCF]">
                <h3 className="font-serif text-xl font-bold text-walnut flex items-center gap-2">
                  <Bookmark className="w-4 h-4 text-brass" />
                  <span>Curated Library Shelf</span>
                </h3>
                <span className="text-xs font-sans text-mahogany/70">
                  {filteredBooks.length} {filteredBooks.length === 1 ? "Volume" : "Volumes"}
                </span>
              </div>

              {/* Wooden Shelf Structure */}
              <div className="relative pt-4 pb-0 bg-gradient-to-b from-[#2B1B11]/5 via-[#2B1B11]/10 to-[#2B1B11]/25 px-4 rounded-t-sm">
                {/* Horizontal row of book spines */}
                <div className="flex items-end gap-2.5 overflow-x-auto pb-0 pt-8 scrollbar-thin">
                  {filteredBooks.map((item) => (
                    <BookSpine
                      key={item.media.id}
                      item={item}
                      onClick={() => handleOpenDetail(item)}
                    />
                  ))}
                </div>

                {/* Heavy Mahogany Shelf Plank Base */}
                <div className="h-6 w-full bg-gradient-to-r from-[#291B12] via-[#382518] to-[#291B12] border-t-2 border-[#A47C4E]/60 shadow-[0_6px_10px_rgba(0,0,0,0.35)] rounded-b-sm flex items-center px-4 justify-between">
                  <span className="h-[2px] w-12 bg-[#A47C4E]/40" />
                  <span className="text-[9px] uppercase tracking-[0.3em] font-sans text-[#D7C5A6]/60">
                    Curio Shelving
                  </span>
                  <span className="h-[2px] w-12 bg-[#A47C4E]/40" />
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Cover Grid View */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredBooks.map((item) => (
              <MediaCard
                key={item.media.id}
                item={item}
                onDelete={fetchBooks}
                onClick={() => handleOpenDetail(item)}
              />
            ))}
          </div>
        )}
      </section>

      {/* Add Media Modal */}
      <AddMediaModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSuccess={fetchBooks}
      />

      {/* Quick Capture Modal */}
      <QuickCaptureModal
        isOpen={isCaptureModalOpen}
        onClose={() => setIsCaptureModalOpen(false)}
        onSuccess={fetchBooks}
      />

      {/* Media Detail Modal */}
      <MediaDetailModal
        item={selectedBook}
        isOpen={!!selectedBook}
        onClose={() => setSelectedBook(null)}
        onItemUpdated={handleItemUpdated}
      />
    </div>
  );
}
