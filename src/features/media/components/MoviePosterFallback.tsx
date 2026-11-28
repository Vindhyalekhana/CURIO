"use client";

import { Film } from "lucide-react";

interface MoviePosterFallbackProps {
  title: string;
  creator: string;
  releaseYear?: number;
  className?: string;
}

export function MoviePosterFallback({
  title,
  creator,
  releaseYear,
  className = "",
}: MoviePosterFallbackProps) {
  return (
    <div
      className={`relative w-full h-full bg-[#1A1412] text-[#F8F5EF] p-4 flex flex-col justify-between rounded-[2px] border-2 border-[#A47C4E]/70 shadow-lg select-none overflow-hidden ${className}`}
    >
      {/* Background Theatrical Vignette */}
      <div className="absolute inset-0 bg-radial from-transparent via-[#1A1412]/60 to-[#0D0A09] pointer-events-none" />

      {/* Theatrical Watermark Reel */}
      <div className="absolute -right-6 -bottom-6 opacity-10 pointer-events-none">
        <Film className="w-40 h-40 text-[#A47C4E]" />
      </div>

      {/* Top Deco Header */}
      <div className="relative z-10 text-center border-b border-[#A47C4E]/40 pb-2">
        <div className="text-[9px] uppercase tracking-[0.35em] text-[#A47C4E] font-sans font-bold">
          Curio Cinema Classic
        </div>
      </div>

      {/* Center Feature Presentation */}
      <div className="relative z-10 text-center my-auto px-2">
        <h4 className="font-serif font-bold text-xl md:text-2xl text-[#F8F5EF] leading-tight tracking-wide uppercase drop-shadow-md line-clamp-3">
          {title}
        </h4>
        <div className="w-12 h-[1px] bg-[#A47C4E] mx-auto my-2.5 opacity-80" />
        <p className="font-serif italic text-xs text-[#D7C5A6] line-clamp-1">
          A Film by {creator}
        </p>
      </div>

      {/* Bottom Billing Block */}
      <div className="relative z-10 text-center pt-2 border-t border-[#A47C4E]/30 text-[9px] font-sans tracking-widest text-[#A47C4E]/90 uppercase flex items-center justify-between">
        <span>Curio Picturehouse</span>
        <span>{releaseYear || "Vintage"}</span>
      </div>
    </div>
  );
}
