"use client";

import { useEffect, useState } from "react";
import { X, ChevronLeft, ChevronRight, Calendar, MapPin, Clock, Bookmark, Quote } from "lucide-react";
import type { EnrichedMemoryItem, MemoryAttachment } from "@/types/media";

interface MemoryLightboxProps {
  isOpen: boolean;
  onClose: () => void;
  memoryItem: EnrichedMemoryItem | null;
  initialAttachmentIndex?: number;
}

export function MemoryLightbox({
  isOpen,
  onClose,
  memoryItem,
  initialAttachmentIndex = 0,
}: MemoryLightboxProps) {
  const [currentIndex, setCurrentIndex] = useState(initialAttachmentIndex);
  const [objectUrls, setObjectUrls] = useState<Map<string, string>>(new Map());

  // Generate object URLs for binary Blobs
  useEffect(() => {
    if (!isOpen || !memoryItem || memoryItem.attachments.length === 0) {
      setObjectUrls(new Map());
      return;
    }

    const urls = new Map<string, string>();
    for (const att of memoryItem.attachments) {
      if (att.blob) {
        urls.set(att.id, URL.createObjectURL(att.blob));
      }
    }
    setObjectUrls(urls);
    setCurrentIndex(initialAttachmentIndex);

    // Clean up URLs on unmount/close
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [isOpen, memoryItem, initialAttachmentIndex]);

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowLeft") {
        handlePrev();
      } else if (e.key === "ArrowRight") {
        handleNext();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, currentIndex, memoryItem]);

  if (!isOpen || !memoryItem) return null;

  const attachments = memoryItem.attachments || [];
  const currentAttachment: MemoryAttachment | undefined = attachments[currentIndex];
  const currentImageUrl = currentAttachment ? objectUrls.get(currentAttachment.id) : undefined;

  const handlePrev = () => {
    if (attachments.length <= 1) return;
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : attachments.length - 1));
  };

  const handleNext = () => {
    if (attachments.length <= 1) return;
    setCurrentIndex((prev) => (prev < attachments.length - 1 ? prev + 1 : 0));
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={memoryItem.memory.title || "Memory Viewer"}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 select-none animate-fadeIn"
    >
      {/* Close Button */}
      <button
        onClick={onClose}
        className="absolute top-4 right-4 z-50 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-[#F8F5EF] transition-colors"
        aria-label="Close photo viewer"
      >
        <X className="w-6 h-6" />
      </button>

      {/* Main Container */}
      <div className="relative w-full max-w-5xl max-h-[92vh] flex flex-col md:flex-row bg-[#1A1412] text-[#F8F5EF] rounded-sm overflow-hidden border border-[#A47C4E]/40 shadow-2xl">
        {/* Left: Image Canvas */}
        <div className="relative flex-1 bg-black flex items-center justify-center min-h-[300px] md:min-h-[500px] p-2 overflow-hidden">
          {currentImageUrl ? (
            <img
              src={currentImageUrl}
              alt={currentAttachment?.caption || memoryItem.memory.title}
              className="max-h-[75vh] w-auto max-w-full object-contain rounded-xs shadow-lg"
            />
          ) : (
            <div className="p-8 text-center text-[#D7C5A6]/60 font-serif italic text-sm">
              No photograph attachment available.
            </div>
          )}

          {/* Navigation Arrows if multiple photos */}
          {attachments.length > 1 && (
            <>
              <button
                onClick={handlePrev}
                className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/60 hover:bg-black/90 text-[#F1E7D3] border border-[#A47C4E]/40 transition-colors"
                aria-label="Previous photograph"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                onClick={handleNext}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/60 hover:bg-black/90 text-[#F1E7D3] border border-[#A47C4E]/40 transition-colors"
                aria-label="Next photograph"
              >
                <ChevronRight className="w-6 h-6" />
              </button>

              {/* Counter Indicator */}
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-black/70 rounded-full text-[11px] font-sans text-[#D7C5A6] border border-[#A47C4E]/30">
                {currentIndex + 1} of {attachments.length}
              </div>
            </>
          )}
        </div>

        {/* Right: Curatorial Notes Sidebar */}
        <div className="w-full md:w-80 lg:w-96 p-6 flex flex-col justify-between border-t md:border-t-0 md:border-l border-[#A47C4E]/30 bg-[#241A15] overflow-y-auto">
          <div className="space-y-4">
            {/* Associated Work Badge */}
            {memoryItem.media && (
              <div className="pb-3 border-b border-[#A47C4E]/20">
                <span className="text-[10px] uppercase font-sans tracking-[0.2em] text-[#A47C4E] font-bold block mb-1">
                  {memoryItem.media.type === "movie" ? "Cinema Memoir" : "Literary Keepsake"}
                </span>
                <h3 className="font-serif text-lg font-bold text-[#F8F5EF] leading-snug">
                  {memoryItem.media.title}
                </h3>
                <p className="text-xs font-serif italic text-[#D7C5A6]">
                  by {memoryItem.media.creator}
                </p>
              </div>
            )}

            {/* Memory Title & Type */}
            <div>
              <span className="inline-block px-2 py-0.5 rounded-xs bg-[#783D3D]/40 text-[#F1E7D3] text-[10px] font-sans uppercase tracking-wider font-semibold border border-[#783D3D] mb-1.5">
                {memoryItem.memory.memoryType.replace("_", " ")}
              </span>
              <h2 className="font-serif text-xl font-bold text-[#F8F5EF] leading-tight">
                {memoryItem.memory.title}
              </h2>
            </div>

            {/* Context Metadata (Timestamp, Page, Date, Location) */}
            <div className="space-y-1.5 text-xs font-sans text-[#D7C5A6]/90">
              {memoryItem.memory.eventDate && (
                <div className="flex items-center gap-2">
                  <Calendar className="w-3.5 h-3.5 text-[#A47C4E]" />
                  <span>
                    {new Date(memoryItem.memory.eventDate).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </span>
                </div>
              )}

              {memoryItem.memory.location && (
                <div className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-[#A47C4E]" />
                  <span>{memoryItem.memory.location}</span>
                </div>
              )}

              {memoryItem.memory.timestamp && (
                <div className="flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-[#A47C4E]" />
                  <span className="font-mono">Scene at {memoryItem.memory.timestamp}</span>
                </div>
              )}

              {(memoryItem.memory.pageNumber || memoryItem.memory.chapter) && (
                <div className="flex items-center gap-2">
                  <Bookmark className="w-3.5 h-3.5 text-[#A47C4E]" />
                  <span>
                    {memoryItem.memory.chapter ? `${memoryItem.memory.chapter}, ` : ""}
                    {memoryItem.memory.pageNumber ? `Page ${memoryItem.memory.pageNumber}` : ""}
                  </span>
                </div>
              )}
            </div>

            {/* Preserved Quote */}
            {memoryItem.memory.quoteText && (
              <div className="p-3 bg-[#1A1412] rounded-xs border-l-2 border-[#A47C4E] relative">
                <Quote className="w-4 h-4 text-[#A47C4E]/40 absolute top-2 right-2" />
                <p className="font-serif italic text-sm text-[#F1E7D3] leading-relaxed">
                  &ldquo;{memoryItem.memory.quoteText}&rdquo;
                </p>
              </div>
            )}

            {/* Personal Notes / Reflection */}
            {memoryItem.memory.description && (
              <div className="pt-2">
                <h4 className="text-[10px] uppercase font-sans tracking-wider text-[#A47C4E] font-bold mb-1">
                  Personal Reflections
                </h4>
                <p className="text-xs text-[#E8DFCF] leading-relaxed whitespace-pre-line font-sans">
                  {memoryItem.memory.description}
                </p>
              </div>
            )}

            {/* Attachment Caption */}
            {currentAttachment?.caption && (
              <div className="p-2.5 bg-[#1A1412]/60 rounded-xs border border-[#A47C4E]/30 text-xs italic text-[#D7C5A6]">
                &ldquo;{currentAttachment.caption}&rdquo;
              </div>
            )}
          </div>

          {/* Footer watermark */}
          <div className="pt-6 border-t border-[#A47C4E]/20 text-[10px] font-sans tracking-widest text-[#A47C4E]/60 uppercase text-center">
            Curio Personal Archive
          </div>
        </div>
      </div>
    </div>
  );
}
