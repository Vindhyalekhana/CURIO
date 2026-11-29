"use client";

import { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import {
  Film,
  Plus,
  Search,
  Star,
  Ticket,
  Calendar,
  Tag,
  ArrowUpDown,
  Clapperboard,
  Link as LinkIcon,
} from "lucide-react";
import { mediaRepository } from "@/db/repositories/mediaRepository";
import type { EnrichedMediaItem } from "@/types/media";
import { MoviePosterFallback } from "@/features/media/components/MoviePosterFallback";
import { MediaDetailModal } from "@/features/media/components/MediaDetailModal";
import { AddMediaModal } from "@/features/library/components/AddMediaModal";
import { QuickCaptureModal } from "@/features/capture/components/QuickCaptureModal";

export function CinemaView() {
  const [movies, setMovies] = useState<EnrichedMediaItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"all" | "now_showing" | "watchlist" | "completed">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [genreFilter, setGenreFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"added" | "rating" | "year" | "title">("added");

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isCaptureModalOpen, setIsCaptureModalOpen] = useState(false);
  const [selectedMovie, setSelectedMovie] = useState<EnrichedMediaItem | null>(null);

  const fetchMovies = async () => {
    try {
      setIsLoading(true);
      const data = await mediaRepository.getByType("movie");
      setMovies(data);
    } catch (err) {
      console.error("Failed to load cinema movies", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMovies();

    const handleExternalAdd = () => fetchMovies();
    window.addEventListener("curio:media-added", handleExternalAdd);
    return () => window.removeEventListener("curio:media-added", handleExternalAdd);
  }, []);

  // Compute unique genres across all movies
  const allGenres = useMemo(() => {
    const set = new Set<string>();
    movies.forEach((m) => m.media.genres.forEach((g) => set.add(g)));
    return Array.from(set).sort();
  }, [movies]);

  // Tab filtering
  const filteredMovies = useMemo(() => {
    return movies
      .filter(({ media, entry }) => {
        if (activeTab === "now_showing" && entry.status !== "in_progress") return false;
        if (activeTab === "watchlist" && entry.status !== "want_to_watch") return false;
        if (activeTab === "completed" && entry.status !== "completed") return false;

        if (genreFilter !== "all" && !media.genres.includes(genreFilter)) return false;

        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchTitle = media.title.toLowerCase().includes(q);
          const matchDirector = media.creator.toLowerCase().includes(q);
          const matchGenre = media.genres.some((g) => g.toLowerCase().includes(q));
          if (!matchTitle && !matchDirector && !matchGenre) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "rating") {
          return (b.entry.rating || 0) - (a.entry.rating || 0);
        }
        if (sortBy === "year") {
          return (b.media.releaseYear || 0) - (a.media.releaseYear || 0);
        }
        if (sortBy === "title") {
          return a.media.title.localeCompare(b.media.title);
        }
        return new Date(b.entry.addedAt).getTime() - new Date(a.entry.addedAt).getTime();
      });
  }, [movies, activeTab, genreFilter, searchQuery, sortBy]);

  // Counts
  const nowShowing = movies.filter((m) => m.entry.status === "in_progress");
  const watchlist = movies.filter((m) => m.entry.status === "want_to_watch");
  const completed = movies.filter((m) => m.entry.status === "completed");

  const handleOpenDetail = (movie: EnrichedMediaItem) => {
    setSelectedMovie(movie);
  };

  const handleItemUpdated = async () => {
    await fetchMovies();
    if (selectedMovie) {
      const refreshed = await mediaRepository.getEnrichedById(selectedMovie.media.id);
      setSelectedMovie(refreshed || null);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Theatrical Cinema Header */}
      <section className="relative overflow-hidden rounded-sm border-2 border-[#783D3D] bg-gradient-to-b from-[#2B1515] to-[#1A0B0B] text-[#F8F5EF] p-8 md:p-10 shadow-xl">
        {/* Vintage Theater Light Bulbs Accent Row */}
        <div className="flex items-center justify-between opacity-40 mb-4 pointer-events-none">
          {Array.from({ length: 18 }).map((_, i) => (
            <div key={i} className="w-2 h-2 rounded-full bg-[#E5C158] shadow-[0_0_8px_#E5C158]" />
          ))}
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="max-w-xl">
            <div className="flex items-center gap-2 mb-2">
              <Film className="w-4 h-4 text-[#D4AF37]" />
              <span className="text-xs uppercase tracking-[0.3em] font-sans font-bold text-[#D4AF37]">
                Grand Picturehouse
              </span>
            </div>
            <h1 className="text-3xl md:text-5xl font-serif font-bold text-[#F8F5EF] leading-tight tracking-wide">
              The Cinema
            </h1>
            <p className="mt-2 text-sm font-sans text-[#D7C5A6] italic font-serif">
              &ldquo;Cinema is a matter of what&#39;s in the frame and what&#39;s out.&rdquo; &mdash; Martin Scorsese
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsCaptureModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm bg-[#1A0B0B] text-[#D4AF37] hover:bg-[#2B1515] border border-[#D4AF37]/40 font-sans text-sm font-medium tracking-wide shadow-md transition-colors"
            >
              <LinkIcon className="w-4 h-4 text-[#D4AF37]" />
              <span>Capture Link</span>
            </button>

            <button
              onClick={() => setIsAddModalOpen(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-[#783D3D] text-[#F8F5EF] hover:bg-[#8F4848] border border-[#D4AF37]/50 font-sans text-sm font-medium tracking-wide shadow-lg transition-colors"
            >
              <Plus className="w-4 h-4 text-[#D4AF37]" />
              <span>Record Film</span>
            </button>
          </div>
        </div>

        {/* Marquee Counters */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-8 pt-6 border-t border-[#783D3D]/60 relative z-10">
          <div>
            <div className="text-2xl font-serif font-bold text-[#F8F5EF]">{movies.length}</div>
            <div className="text-[11px] font-sans uppercase tracking-wider text-[#D7C5A6]">
              All Features
            </div>
          </div>
          <div>
            <div className="text-2xl font-serif font-bold text-[#D4AF37]">{nowShowing.length}</div>
            <div className="text-[11px] font-sans uppercase tracking-wider text-[#D7C5A6]">
              Now Showing
            </div>
          </div>
          <div>
            <div className="text-2xl font-serif font-bold text-[#F8F5EF]">{watchlist.length}</div>
            <div className="text-[11px] font-sans uppercase tracking-wider text-[#D7C5A6]">
              On Watchlist
            </div>
          </div>
          <div>
            <div className="text-2xl font-serif font-bold text-[#C5A059]">{completed.length}</div>
            <div className="text-[11px] font-sans uppercase tracking-wider text-[#D7C5A6]">
              Archived / Viewed
            </div>
          </div>
        </div>
      </section>

      {/* Theatrical Toolbar & Tabs */}
      <section className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 p-4 rounded-sm border border-[#E3D9C6] bg-white shadow-sm">
        {/* Categories / Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs font-sans">
          <button
            onClick={() => setActiveTab("all")}
            className={`px-3 py-1.5 rounded transition-colors ${
              activeTab === "all"
                ? "bg-[#783D3D] text-white font-bold"
                : "text-mahogany hover:bg-[#F8F5EF]"
            }`}
          >
            All Films ({movies.length})
          </button>
          <button
            onClick={() => setActiveTab("now_showing")}
            className={`px-3 py-1.5 rounded transition-colors ${
              activeTab === "now_showing"
                ? "bg-[#783D3D] text-white font-bold"
                : "text-mahogany hover:bg-[#F8F5EF]"
            }`}
          >
            Now Showing ({nowShowing.length})
          </button>
          <button
            onClick={() => setActiveTab("watchlist")}
            className={`px-3 py-1.5 rounded transition-colors ${
              activeTab === "watchlist"
                ? "bg-[#783D3D] text-white font-bold"
                : "text-mahogany hover:bg-[#F8F5EF]"
            }`}
          >
            Watchlist ({watchlist.length})
          </button>
          <button
            onClick={() => setActiveTab("completed")}
            className={`px-3 py-1.5 rounded transition-colors ${
              activeTab === "completed"
                ? "bg-[#783D3D] text-white font-bold"
                : "text-mahogany hover:bg-[#F8F5EF]"
            }`}
          >
            Archive ({completed.length})
          </button>
        </div>

        {/* Search, Filter & Sort */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:w-56">
            <Search className="w-4 h-4 text-mahogany/60 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search films, directors..."
              className="w-full pl-9 pr-3 py-1.5 bg-[#FDFBF7] border border-[#D7C5A6] rounded text-sm text-walnut placeholder:text-mahogany/50 focus:outline-none focus:border-burgundy"
            />
          </div>

          {allGenres.length > 0 && (
            <select
              value={genreFilter}
              onChange={(e) => setGenreFilter(e.target.value)}
              className="px-3 py-1.5 bg-[#FDFBF7] border border-[#D7C5A6] rounded text-xs text-walnut focus:outline-none focus:border-burgundy"
            >
              <option value="all">All Genres</option>
              {allGenres.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          )}

          <div className="flex items-center gap-1 text-xs font-sans text-mahogany">
            <ArrowUpDown className="w-3.5 h-3.5 text-burgundy" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as "added" | "rating" | "year" | "title")}
              className="bg-transparent border-none text-walnut font-medium focus:outline-none cursor-pointer"
            >
              <option value="added">Recently Added</option>
              <option value="rating">Highest Rated</option>
              <option value="year">Release Year</option>
              <option value="title">Title (A-Z)</option>
            </select>
          </div>
        </div>
      </section>

      {/* Main Theatrical Poster Gallery */}
      <section>
        {isLoading ? (
          <div className="text-center py-20 font-serif text-lg text-mahogany italic">
            Dimming house lights and rolling film reels...
          </div>
        ) : filteredMovies.length === 0 ? (
          <div className="text-center py-16 px-4 border-2 border-dashed border-[#D7C5A6] rounded-sm bg-[#FDFBF7]">
            <div className="w-16 h-16 mx-auto mb-4 relative opacity-60">
              <Image
                src="/brand/curio-icon.svg"
                alt="Empty Cinema"
                fill
                className="object-contain"
              />
            </div>
            <h3 className="font-serif text-2xl font-bold text-walnut">
              {movies.length === 0 ? "The Screen is Dark" : "No Films Match Your Search"}
            </h3>
            <p className="mt-2 text-sm font-sans text-mahogany max-w-md mx-auto">
              {movies.length === 0
                ? "Every grand picturehouse opens with a premiere. Record your first cinematic experience to ignite the screen."
                : "Try clearing your active filters or search terms."}
            </p>
            {movies.length === 0 && (
              <button
                onClick={() => setIsAddModalOpen(true)}
                className="mt-5 inline-flex items-center gap-2 px-4 py-2 bg-[#783D3D] text-[#F8F5EF] rounded text-sm font-sans hover:bg-[#8F4848] transition-colors"
              >
                <Plus className="w-4 h-4 text-[#D4AF37]" />
                <span>Record First Film</span>
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredMovies.map((item) => {
              const { media, entry } = item;
              return (
                <div
                  key={media.id}
                  onClick={() => handleOpenDetail(item)}
                  className="group relative bg-[#FFFFFF] border-2 border-[#E3D9C6] hover:border-[#783D3D] rounded-sm shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden cursor-pointer select-none"
                >
                  {/* Top Red Velvet Strip */}
                  <div className="h-1.5 w-full bg-[#783D3D]" />

                  <div className="p-4 flex-1 flex flex-col">
                    {/* Theatrical Poster Area */}
                    <div className="relative w-full aspect-[2/3] mb-4 rounded overflow-hidden bg-[#1A1412] shadow-inner">
                      {media.coverUrl ? (
                        <img
                          src={media.coverUrl}
                          alt={media.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          onError={(e) => {
                            (e.target as HTMLElement).style.display = "none";
                          }}
                        />
                      ) : (
                        <MoviePosterFallback
                          title={media.title}
                          creator={media.creator}
                          releaseYear={media.releaseYear}
                        />
                      )}

                      {/* Status Stamp Overlay */}
                      <div className="absolute top-2 right-2">
                        <span className="px-2 py-0.5 rounded text-[10px] font-sans font-bold uppercase tracking-wider bg-black/75 text-[#F8F5EF] backdrop-blur-sm border border-white/20">
                          {entry.status === "completed"
                            ? "Viewed"
                            : entry.status === "in_progress"
                            ? "Showing"
                            : "Watchlist"}
                        </span>
                      </div>
                    </div>

                    {/* Feature Details */}
                    <div>
                      <h3 className="font-serif text-xl font-bold text-walnut group-hover:text-burgundy transition-colors line-clamp-1">
                        {media.title}
                      </h3>
                      <p className="font-serif italic text-xs text-mahogany mt-0.5">
                        Directed by {media.creator}
                      </p>
                    </div>

                    {/* Metadata Year & Genres */}
                    <div className="flex flex-wrap items-center gap-2 text-xs font-sans text-mahogany/80 my-3">
                      {media.releaseYear && (
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-burgundy" />
                          {media.releaseYear}
                        </span>
                      )}
                      {media.genres && media.genres.length > 0 && (
                        <span className="flex items-center gap-1">
                          <Tag className="w-3 h-3 text-burgundy" />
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
                                ? "fill-[#C5A059] text-[#C5A059]"
                                : "text-[#E3D9C6]"
                            }`}
                          />
                        ))}
                      </div>
                    ) : null}
                  </div>

                  {/* Vintage Ticket Stub Bottom Strip */}
                  <div className="px-4 py-2 bg-[#FDFBF7] border-t border-dashed border-[#D7C5A6] flex items-center justify-between text-[10px] uppercase tracking-wider font-sans text-mahogany/80">
                    <span className="flex items-center gap-1">
                      <Ticket className="w-3 h-3 text-burgundy" />
                      Ticket #{media.id.slice(0, 5).toUpperCase()}
                    </span>
                    <span>Admit One</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Add Media Modal */}
      <AddMediaModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSuccess={fetchMovies}
      />

      {/* Quick Capture Modal */}
      <QuickCaptureModal
        isOpen={isCaptureModalOpen}
        onClose={() => setIsCaptureModalOpen(false)}
        onSuccess={fetchMovies}
      />

      {/* Media Detail Modal */}
      <MediaDetailModal
        item={selectedMovie}
        isOpen={!!selectedMovie}
        onClose={() => setSelectedMovie(null)}
        onItemUpdated={handleItemUpdated}
      />
    </div>
  );
}
