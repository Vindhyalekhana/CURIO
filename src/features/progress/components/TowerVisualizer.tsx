"use client";

import { useMemo } from "react";
import { BookOpen, Film, Star, Award, Sparkles } from "lucide-react";
import type { EnrichedMediaItem } from "@/types/media";
import { TOWER_MILESTONES } from "@/db/repositories/progressRepository";

interface TowerVisualizerProps {
  items: EnrichedMediaItem[];
  onSelectItem: (item: EnrichedMediaItem) => void;
}

// Deterministic stratum styling for books
const BOOK_BRICK_THEMES = [
  { bg: "bg-[#2C1810]", border: "border-[#8C6D58]", gold: "text-[#D4AF37]", label: "Morocco Leather" },
  { bg: "bg-[#1E2B37]", border: "border-[#5B7083]", gold: "text-[#E5C158]", label: "Navy Buckram" },
  { bg: "bg-[#1A3323]", border: "border-[#4D7C5D]", gold: "text-[#C59B6D]", label: "Forest Linen" },
  { bg: "bg-[#4A1521]", border: "border-[#964B5B]", gold: "text-[#F1D592]", label: "Crimson Velvet" },
  { bg: "bg-[#3D2C1E]", border: "border-[#7C634E]", gold: "text-[#E8DCC4]", label: "Aged Calfskin" },
];

function getBookTheme(title: string) {
  let hash = 0;
  for (let i = 0; i < title.length; i++) {
    hash = title.charCodeAt(i) + ((hash << 5) - hash);
  }
  return BOOK_BRICK_THEMES[Math.abs(hash) % BOOK_BRICK_THEMES.length];
}

export function TowerVisualizer({ items, onSelectItem }: TowerVisualizerProps) {
  // Items are ordered oldest first (bottom of the tower to top).
  // In a bottom-up visual, the topmost item is the most recently completed.
  const reversedForRender = useMemo(() => {
    return [...items].reverse();
  }, [items]);

  // Map thresholds to milestones
  const milestoneMap = useMemo(() => {
    const map = new Map<number, typeof TOWER_MILESTONES[0]>();
    for (const m of TOWER_MILESTONES) {
      map.set(m.threshold, m);
    }
    return map;
  }, []);

  return (
    <div className="relative w-full max-w-xl mx-auto flex flex-col items-center select-none py-6">
      {/* Tower Pinnacle / Spire */}
      <div className="flex flex-col items-center mb-2">
        <div className="w-1.5 h-10 bg-gradient-to-t from-brass to-[#E5C158] rounded-t-full shadow-sm" />
        <div className="w-6 h-6 rotate-45 border-2 border-brass bg-[#F1E7D3] flex items-center justify-center shadow-md">
          <Sparkles className="w-3.5 h-3.5 text-brass -rotate-45" />
        </div>
        <div className="w-20 h-2 bg-gradient-to-r from-transparent via-brass to-transparent mt-1" />
        <span className="text-[10px] uppercase font-sans tracking-[0.25em] text-brass font-bold mt-1">
          Pinnacle &middot; Level {items.length}
        </span>
      </div>

      {/* Architectural Column / Strata Stack */}
      <div className="w-full space-y-1.5 px-3 sm:px-6">
        {reversedForRender.map((item, index) => {
          // Actual cumulative height level from the bottom (1-indexed)
          const levelFromBottom = items.length - index;
          const milestone = milestoneMap.get(levelFromBottom);
          const isBook = item.media.type === "book";
          const theme = isBook ? getBookTheme(item.media.title) : null;

          return (
            <div key={item.entry.id} className="w-full flex flex-col items-center">
              {/* Milestone Plaque if this level is a milestone */}
              {milestone && (
                <div className="w-full my-3 flex items-center gap-2">
                  <div className="flex-1 h-[1px] bg-gradient-to-r from-transparent via-brass/60 to-brass" />
                  <div className="px-3 py-1 rounded bg-[#F1E7D3] border border-brass/50 shadow-sm flex items-center gap-1.5 text-walnut">
                    <Award className="w-3.5 h-3.5 text-brass shrink-0" />
                    <span className="font-serif font-bold text-xs">
                      {milestone.label}
                    </span>
                    <span className="text-[10px] font-sans text-mahogany/70 uppercase tracking-wider">
                      ({milestone.threshold} {milestone.threshold === 1 ? "Work" : "Works"})
                    </span>
                  </div>
                  <div className="flex-1 h-[1px] bg-gradient-to-l from-transparent via-brass/60 to-brass" />
                </div>
              )}

              {/* The Stratum Brick */}
              <div
                role="button"
                tabIndex={0}
                onClick={() => onSelectItem(item)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelectItem(item);
                  }
                }}
                aria-label={`Completed ${isBook ? "book" : "film"}: ${item.media.title} by ${item.media.creator}. Click to view details.`}
                className={`group relative w-full h-14 sm:h-16 rounded-[3px] border shadow-md cursor-pointer transition-all duration-200 motion-reduce:transition-none hover:-translate-y-0.5 hover:shadow-xl flex items-center justify-between px-3 sm:px-5 overflow-hidden ${
                  isBook
                    ? `${theme?.bg} ${theme?.border} text-[#F1E7D3]`
                    : "bg-[#1C1618] border-[#783D3D] text-[#F8F5EF]"
                }`}
              >
                {/* Visual texture & filmstrip perforations */}
                {!isBook && (
                  <div className="absolute left-0 top-0 bottom-0 w-2.5 bg-black/50 border-r border-burgundy/40 flex flex-col justify-between py-1">
                    {[1, 2, 3, 4, 5].map((dot) => (
                      <div key={dot} className="w-1.5 h-1.5 rounded-sm bg-white/20 mx-auto" />
                    ))}
                  </div>
                )}
                {!isBook && (
                  <div className="absolute right-0 top-0 bottom-0 w-2.5 bg-black/50 border-l border-burgundy/40 flex flex-col justify-between py-1">
                    {[1, 2, 3, 4, 5].map((dot) => (
                      <div key={dot} className="w-1.5 h-1.5 rounded-sm bg-white/20 mx-auto" />
                    ))}
                  </div>
                )}

                {/* Left Gilt Level Indicator & Icon */}
                <div className="flex items-center gap-2.5 z-10 pl-2">
                  <div className="w-7 h-7 rounded-sm bg-black/40 border border-white/10 flex items-center justify-center shrink-0">
                    {isBook ? (
                      <BookOpen className="w-3.5 h-3.5 text-brass" />
                    ) : (
                      <Film className="w-3.5 h-3.5 text-burgundy" />
                    )}
                  </div>
                  <div className="flex flex-col text-left">
                    <span className="font-serif font-bold text-sm sm:text-base leading-tight truncate max-w-[180px] sm:max-w-xs text-white group-hover:text-brass transition-colors">
                      {item.media.title}
                    </span>
                    <span className="font-serif italic text-xs text-white/70 truncate max-w-[180px] sm:max-w-xs">
                      {item.media.creator} {item.media.releaseYear ? `(${item.media.releaseYear})` : ""}
                    </span>
                  </div>
                </div>

                {/* Right Stratum Attributes: Height level & Rating */}
                <div className="flex items-center gap-3 z-10 shrink-0 pr-2">
                  {item.entry.rating && (
                    <div className="hidden sm:flex items-center gap-0.5 text-brass">
                      <Star className="w-3.5 h-3.5 fill-brass" />
                      <span className="text-xs font-serif font-bold">{item.entry.rating}</span>
                    </div>
                  )}

                  <div className="text-right">
                    <div className="font-sans text-[10px] uppercase tracking-wider text-white/50">
                      Tier {levelFromBottom}
                    </div>
                    <div className="text-[11px] font-serif text-brass font-bold">
                      {isBook
                        ? `${item.entry.totalUnits || item.entry.progress || 0} pages`
                        : `${item.entry.totalUnits || item.entry.progress || 0} min`}
                    </div>
                  </div>
                </div>

                {/* Top highlight line for architectural stone look */}
                <div className="absolute top-0 left-0 right-0 h-[1px] bg-white/20 pointer-events-none" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Massive Plinth / Foundation Stone */}
      <div className="w-full mt-2 px-2 sm:px-4">
        <div className="relative w-full rounded-sm bg-gradient-to-b from-[#3D2C1E] via-[#2A1D13] to-[#1F150D] border-2 border-brass/60 shadow-2xl p-4 sm:p-5 text-center text-[#F1E7D3] overflow-hidden">
          {/* Subtle architectural stone texture borders */}
          <div className="absolute inset-1 border border-brass/30 pointer-events-none" />

          <div className="flex items-center justify-center gap-2 mb-1">
            <div className="w-2 h-2 rotate-45 bg-brass" />
            <span className="text-[10px] uppercase font-sans tracking-[0.3em] text-brass font-bold">
              Cornerstone
            </span>
            <div className="w-2 h-2 rotate-45 bg-brass" />
          </div>

          <h3 className="font-serif text-lg sm:text-xl font-bold tracking-wide uppercase text-[#F8F5EF]">
            Curio Intellectual Foundation
          </h3>
          <p className="text-xs font-serif italic text-brass/90 mt-1">
            Built from {items.length} preserved experience{items.length === 1 ? "" : "s"} &middot;{" "}
            {items.filter((i) => i.media.type === "book").length} books &middot;{" "}
            {items.filter((i) => i.media.type === "movie").length} films
          </p>
        </div>
      </div>
    </div>
  );
}
