"use client";

import type { EnrichedMediaItem } from "@/types/media";

const SPINE_COLOR_THEMES = [
  { bg: "#1D2A44", gold: "#D4AF37", ribs: "#141D30" }, // Navy
  { bg: "#5C1D24", gold: "#E5C158", ribs: "#42141A" }, // Crimson
  { bg: "#1E3A2B", gold: "#C59B6D", ribs: "#13251B" }, // Forest
  { bg: "#38271D", gold: "#D7C5A6", ribs: "#271B14" }, // Walnut
  { bg: "#37243C", gold: "#D4AF37", ribs: "#251829" }, // Plum
  { bg: "#4A3B32", gold: "#C5A059", ribs: "#352A24" }, // Tan
];

function getThemeByTitle(title: string) {
  let hash = 0;
  for (let i = 0; i < title.length; i++) {
    hash = title.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % SPINE_COLOR_THEMES.length;
  return SPINE_COLOR_THEMES[index];
}

interface BookSpineProps {
  item: EnrichedMediaItem;
  onClick: () => void;
}

export function BookSpine({ item, onClick }: BookSpineProps) {
  const { media, entry } = item;
  const theme = getThemeByTitle(media.title);

  // Height variation for real shelf look (250px - 310px)
  const lengthSeed = media.title.length + (media.releaseYear || 2000);
  const heightPx = 250 + (lengthSeed % 60);

  const isCompleted = entry.status === "completed";
  const isInProgress = entry.status === "in_progress";

  return (
    <div
      onClick={onClick}
      style={{
        backgroundColor: theme.bg,
        height: `${heightPx}px`,
      }}
      className="group relative cursor-pointer select-none transition-all duration-300 hover:-translate-y-4 hover:shadow-2xl flex flex-col justify-between py-4 px-2 w-11 sm:w-13 md:w-14 rounded-t-[3px] border-r border-black/30 shadow-md border-l border-white/10 shrink-0"
      title={`${media.title} by ${media.creator}`}
    >
      {/* Top Raised Ribbing */}
      <div className="w-full space-y-1">
        <div
          style={{ backgroundColor: theme.ribs }}
          className="h-[3px] w-full rounded-sm shadow-inner"
        />
        <div
          style={{ backgroundColor: theme.ribs }}
          className="h-[2px] w-full rounded-sm shadow-inner"
        />
      </div>

      {/* Brass Bookmark Ribbon if in progress */}
      {isInProgress && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-2.5 h-6 bg-brass rounded-b-sm shadow-sm pointer-events-none z-10">
          <div className="w-0 h-0 border-l-[5px] border-l-transparent border-r-[5px] border-r-transparent border-t-[4px] border-t-brass absolute bottom-0" />
        </div>
      )}

      {/* Vertical Spine Title & Author */}
      <div className="flex-1 flex items-center justify-center my-2 overflow-hidden">
        <div
          style={{ color: theme.gold }}
          className="font-serif font-bold text-xs tracking-wider whitespace-nowrap [writing-mode:vertical-rl] rotate-180 line-clamp-1 group-hover:scale-105 transition-transform"
        >
          {media.title}
        </div>
      </div>

      {/* Author Name */}
      <div className="overflow-hidden my-1">
        <div
          style={{ color: "#F1E7D3" }}
          className="font-serif italic text-[10px] whitespace-nowrap [writing-mode:vertical-rl] rotate-180 opacity-80 line-clamp-1"
        >
          {media.creator}
        </div>
      </div>

      {/* Bottom Embossed Seal & Finished Star */}
      <div className="w-full pt-2 flex flex-col items-center">
        {isCompleted ? (
          <span style={{ color: theme.gold }} className="text-xs leading-none">
            &#9733;
          </span>
        ) : (
          <span
            style={{ color: theme.gold }}
            className="text-[9px] uppercase tracking-tighter opacity-70"
          >
            {media.releaseYear ? `${media.releaseYear}`.slice(-2) : "C"}
          </span>
        )}
        <div
          style={{ backgroundColor: theme.ribs }}
          className="h-[3px] w-full mt-2 rounded-sm shadow-inner"
        />
      </div>
    </div>
  );
}
