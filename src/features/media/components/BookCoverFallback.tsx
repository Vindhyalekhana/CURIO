"use client";

// Deterministic vintage cloth palettes
const VINTAGE_BOOK_THEMES = [
  { bg: "#1D2A44", accent: "#C5A059", text: "#F4EFE6", border: "#2E3F61" }, // Antique Navy & Gold
  { bg: "#5C1D24", accent: "#D4AF37", text: "#F8F5EF", border: "#7E2B34" }, // Crimson Leather & Gilt
  { bg: "#1E3A2B", accent: "#C59B6D", text: "#F1E7D3", border: "#2E5540" }, // Forest Morroco & Brass
  { bg: "#38271D", accent: "#D7C5A6", text: "#F8F5EF", border: "#4F392B" }, // Aged Walnut & Cream
  { bg: "#37243C", accent: "#D4AF37", text: "#F4EFE6", border: "#53375A" }, // Imperial Plum & Gold
  { bg: "#4A3B32", accent: "#C5A059", text: "#F1E7D3", border: "#614E43" }, // Buckram Tan
];

function getThemeByTitle(title: string) {
  let hash = 0;
  for (let i = 0; i < title.length; i++) {
    hash = title.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % VINTAGE_BOOK_THEMES.length;
  return VINTAGE_BOOK_THEMES[index];
}

interface BookCoverFallbackProps {
  title: string;
  creator: string;
  releaseYear?: number;
  className?: string;
}

export function BookCoverFallback({
  title,
  creator,
  releaseYear,
  className = "",
}: BookCoverFallbackProps) {
  const theme = getThemeByTitle(title);

  return (
    <div
      style={{ backgroundColor: theme.bg }}
      className={`relative w-full h-full rounded-[3px] p-4 flex flex-col justify-between shadow-inner select-none overflow-hidden ${className}`}
    >
      {/* Book Spine Hingeline / Debossed Crease */}
      <div className="absolute left-3 top-0 bottom-0 w-[2px] bg-black/25 shadow-[1px_0_1px_rgba(255,255,255,0.08)]" />
      <div className="absolute left-4 top-0 bottom-0 w-[1px] bg-black/15" />

      {/* Gilt Ornamental Border */}
      <div
        style={{ borderColor: theme.accent }}
        className="relative z-10 w-full h-full border border-dashed rounded-[2px] p-3 flex flex-col justify-between"
      >
        {/* Top Vignette Ornament */}
        <div className="text-center">
          <div
            style={{ color: theme.accent }}
            className="text-[9px] uppercase tracking-[0.3em] font-sans font-semibold opacity-90"
          >
            Curio Library
          </div>
          <div
            style={{ backgroundColor: theme.accent }}
            className="w-8 h-[1px] mx-auto mt-1 opacity-70"
          />
        </div>

        {/* Center Title & Author */}
        <div className="my-auto text-center px-1">
          <h4
            style={{ color: theme.text }}
            className="font-serif font-bold text-base sm:text-lg leading-tight line-clamp-3"
          >
            {title}
          </h4>
          <p
            style={{ color: theme.accent }}
            className="font-serif italic text-xs mt-2 line-clamp-1"
          >
            {creator}
          </p>
        </div>

        {/* Bottom Year / Publisher Colophon */}
        <div className="text-center pt-1 border-t border-white/10">
          <span
            style={{ color: theme.text }}
            className="text-[10px] font-sans uppercase tracking-widest opacity-80"
          >
            {releaseYear || "Vol. I"}
          </span>
        </div>
      </div>
    </div>
  );
}
