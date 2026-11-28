"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import {
  TowerControl as Tower,
  BookOpen,
  Film,
  Award,
  Layers,
  List,
  Star,
  ExternalLink,
  Clock,
  Sparkles,
} from "lucide-react";
import {
  progressRepository,
  type TowerStats,
  type TowerMilestone,
} from "@/db/repositories/progressRepository";
import type { EnrichedMediaItem } from "@/types/media";
import { TowerVisualizer } from "./TowerVisualizer";
import { MediaDetailModal } from "@/features/media/components/MediaDetailModal";

export function TowerView() {
  const [items, setItems] = useState<EnrichedMediaItem[]>([]);
  const [stats, setStats] = useState<TowerStats>({
    totalCompleted: 0,
    totalBooks: 0,
    totalMovies: 0,
    totalPagesRead: 0,
    totalWatchMinutes: 0,
  });
  const [milestones, setMilestones] = useState<TowerMilestone[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // View & Filter controls
  const [viewMode, setViewMode] = useState<"tower" | "ledger">("tower");
  const [mediaFilter, setMediaFilter] = useState<"all" | "book" | "movie">("all");

  // Detail Modal State
  const [selectedItem, setSelectedItem] = useState<EnrichedMediaItem | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  const fetchTowerData = useCallback(async () => {
    try {
      setIsLoading(true);
      const [completed, towerStats] = await Promise.all([
        progressRepository.getCompletedMedia("asc"),
        progressRepository.getTowerStats(),
      ]);

      setItems(completed);
      setStats(towerStats);
      setMilestones(progressRepository.getMilestones(completed.length));
    } catch (err) {
      console.error("Failed to load progress tower records", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTowerData();

    const handleExternalUpdate = () => fetchTowerData();
    window.addEventListener("curio:media-added", handleExternalUpdate);
    return () => window.removeEventListener("curio:media-added", handleExternalUpdate);
  }, [fetchTowerData]);

  // Filter items based on active pill
  const filteredItems = useMemo(() => {
    if (mediaFilter === "all") return items;
    return items.filter((i) => i.media.type === mediaFilter);
  }, [items, mediaFilter]);

  const handleSelectItem = (item: EnrichedMediaItem) => {
    setSelectedItem(item);
    setIsDetailOpen(true);
  };

  const handleItemUpdated = async () => {
    await fetchTowerData();
    if (selectedItem) {
      // Re-query selected item to check if it's still completed
      const allCompleted = await progressRepository.getCompletedMedia();
      const updated = allCompleted.find((i) => i.media.id === selectedItem.media.id);
      if (updated) {
        setSelectedItem(updated);
      } else {
        // If status changed to non-completed, close modal
        setIsDetailOpen(false);
      }
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Architectural Header Banner */}
      <section className="relative overflow-hidden rounded-sm border border-[#E3D9C6] bg-gradient-to-b from-[#FFFFFF] to-[#F8F5EF] p-6 sm:p-10 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 mb-2">
              <Tower className="w-4 h-4 text-brass" />
              <span className="text-xs uppercase tracking-[0.25em] font-sans font-semibold text-brass">
                Monuments of the Mind
              </span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-serif font-bold text-walnut leading-tight">
              The Progress Tower
            </h1>
            <p className="mt-2 text-sm font-sans text-mahogany/90 font-serif italic text-base leading-relaxed">
              &ldquo;We build the tower of our mind book by book, reel by reel. Every completed journey becomes a stratum in our personal monument.&rdquo;
            </p>
          </div>

          {/* View Mode Toggle */}
          <div className="flex items-center self-start md:self-center gap-1.5 p-1 bg-white border border-[#D7C5A6] rounded-sm shadow-inner">
            <button
              onClick={() => setViewMode("tower")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-sm text-xs font-sans font-medium transition-all ${
                viewMode === "tower"
                  ? "bg-[#F1E7D3] text-walnut font-bold shadow-sm"
                  : "text-mahogany hover:bg-[#F8F5EF]"
              }`}
              title="2D Architectural Tower"
            >
              <Layers className="w-3.5 h-3.5 text-brass" />
              <span>Architectural Tower</span>
            </button>
            <button
              onClick={() => setViewMode("ledger")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-sm text-xs font-sans font-medium transition-all ${
                viewMode === "ledger"
                  ? "bg-[#F1E7D3] text-walnut font-bold shadow-sm"
                  : "text-mahogany hover:bg-[#F8F5EF]"
              }`}
              title="Accessible Ledger View"
            >
              <List className="w-3.5 h-3.5 text-brass" />
              <span>Ledger View</span>
            </button>
          </div>
        </div>

        {/* Cumulative Architectural Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8 pt-6 border-t border-[#E8DFCF]">
          <div>
            <div className="text-2xl sm:text-3xl font-serif font-bold text-walnut">
              {stats.totalCompleted}
            </div>
            <div className="text-[11px] font-sans uppercase tracking-wider text-mahogany">
              Completed Strata
            </div>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-serif font-bold text-brass">
              {stats.totalBooks}
            </div>
            <div className="text-[11px] font-sans uppercase tracking-wider text-mahogany">
              Volumes Read ({stats.totalPagesRead.toLocaleString()} pages)
            </div>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-serif font-bold text-burgundy">
              {stats.totalMovies}
            </div>
            <div className="text-[11px] font-sans uppercase tracking-wider text-mahogany">
              Films Screened ({Math.round(stats.totalWatchMinutes / 60)} hrs)
            </div>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-serif font-bold text-walnut">
              {milestones.filter((m) => m.isUnlocked).length} / {milestones.length}
            </div>
            <div className="text-[11px] font-sans uppercase tracking-wider text-mahogany">
              Architectural Tiers
            </div>
          </div>
        </div>
      </section>

      {/* Filter Toolbar */}
      {items.length > 0 && (
        <section className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-sm border border-[#E3D9C6] bg-white shadow-sm">
          <div className="flex items-center gap-1.5 text-xs font-sans">
            <span className="text-mahogany/70 uppercase tracking-wider text-[10px] mr-2">
              Filter Column:
            </span>
            {[
              { key: "all", label: `All Strata (${items.length})` },
              { key: "book", label: `Books (${stats.totalBooks})` },
              { key: "movie", label: `Films (${stats.totalMovies})` },
            ].map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setMediaFilter(key as typeof mediaFilter)}
                className={`px-3 py-1.5 rounded transition-colors ${
                  mediaFilter === key
                    ? "bg-[#F1E7D3] text-walnut font-bold border border-[#D7C5A6]"
                    : "text-mahogany hover:bg-[#F8F5EF]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="text-xs font-serif italic text-mahogany">
            Click any stratum to review reflections &amp; details
          </div>
        </section>
      )}

      {/* Main Visualizer or Empty State */}
      <section>
        {isLoading ? (
          <div className="text-center py-20 font-serif text-lg text-mahogany italic">
            Surveying the foundations of your tower...
          </div>
        ) : items.length === 0 ? (
          /* Empty State */
          <div className="text-center py-16 px-4 border-2 border-dashed border-[#D7C5A6] rounded-sm bg-[#FDFBF7] max-w-2xl mx-auto">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-[#F1E7D3] flex items-center justify-center text-brass shadow-inner">
              <Tower className="w-8 h-8" />
            </div>
            <h3 className="font-serif text-2xl font-bold text-walnut">
              The Foundations Await
            </h3>
            <p className="mt-2 text-sm font-sans text-mahogany max-w-md mx-auto leading-relaxed">
              Your tower begins when you finish your first book or movie. When you mark any volume in your Library or film in your Cinema as <strong>Completed</strong>, it will physically stack into your growing monument.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/library"
                className="inline-flex items-center gap-2 px-4 py-2 bg-walnut text-[#F1E7D3] rounded text-sm font-sans hover:bg-[#3E3023] transition-colors shadow-sm"
              >
                <BookOpen className="w-4 h-4 text-brass" />
                <span>Visit The Library</span>
              </Link>
              <Link
                href="/cinema"
                className="inline-flex items-center gap-2 px-4 py-2 bg-[#783D3D] text-[#F8F5EF] rounded text-sm font-sans hover:bg-[#8F4848] transition-colors shadow-sm"
              >
                <Film className="w-4 h-4 text-white" />
                <span>Visit The Cinema</span>
              </Link>
            </div>
          </div>
        ) : viewMode === "tower" ? (
          /* 2D Architectural Tower */
          <div className="rounded-sm border border-[#E3D9C6] bg-gradient-to-b from-[#FDFBF7] to-[#F1E7D3]/30 p-4 sm:p-8 shadow-sm">
            <TowerVisualizer items={filteredItems} onSelectItem={handleSelectItem} />
          </div>
        ) : (
          /* Accessible Ledger View */
          <div className="rounded-sm border border-[#E3D9C6] bg-white shadow-sm overflow-hidden">
            <div className="p-4 border-b border-[#E8DFCF] bg-[#FDFBF7]">
              <h3 className="font-serif font-bold text-lg text-walnut">
                Completed Experiences Ledger ({filteredItems.length})
              </h3>
            </div>
            <div className="divide-y divide-[#E8DFCF]">
              {filteredItems.map((item, idx) => {
                const isBook = item.media.type === "book";
                return (
                  <div
                    key={item.entry.id}
                    onClick={() => handleSelectItem(item)}
                    className="p-4 flex items-center justify-between hover:bg-[#F8F5EF] cursor-pointer transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-serif text-sm font-bold text-brass w-6 text-right">
                        #{idx + 1}
                      </span>
                      <div className="w-8 h-8 rounded bg-[#F1E7D3] flex items-center justify-center text-walnut">
                        {isBook ? (
                          <BookOpen className="w-4 h-4 text-brass" />
                        ) : (
                          <Film className="w-4 h-4 text-burgundy" />
                        )}
                      </div>
                      <div>
                        <div className="font-serif font-bold text-walnut text-base">
                          {item.media.title}
                        </div>
                        <div className="text-xs font-sans text-mahogany">
                          {item.media.creator} &middot; Finished on{" "}
                          {item.entry.completedAt
                            ? new Date(item.entry.completedAt).toLocaleDateString()
                            : "Recorded"}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      {item.entry.rating && (
                        <div className="flex items-center gap-1 text-brass text-sm font-serif">
                          <Star className="w-3.5 h-3.5 fill-brass" />
                          <span>{item.entry.rating}</span>
                        </div>
                      )}
                      <ExternalLink className="w-4 h-4 text-mahogany/50 hover:text-walnut" />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Media Detail Modal Integration */}
      {selectedItem && (
        <MediaDetailModal
          item={selectedItem}
          isOpen={isDetailOpen}
          onClose={() => setIsDetailOpen(false)}
          onItemUpdated={handleItemUpdated}
        />
      )}
    </div>
  );
}
