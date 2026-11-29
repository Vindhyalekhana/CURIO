"use client";

import { useEffect, useState } from "react";
import {
  Camera,
  Plus,
  LayoutGrid,
  List,
  Sparkles,
} from "lucide-react";
import type { MediaType, EnrichedMemoryItem } from "@/types/media";
import { memoryRepository } from "@/db/repositories/memoryRepository";
import { MemoryCard } from "./MemoryCard";
import { AddMemoryModal } from "./AddMemoryModal";
import { MemoryLightbox } from "./MemoryLightbox";

interface MediaMemoriesSectionProps {
  mediaItemId: string;
  mediaTitle: string;
  mediaType: MediaType;
}

export function MediaMemoriesSection({
  mediaItemId,
  mediaTitle,
  mediaType,
}: MediaMemoriesSectionProps) {
  const [memories, setMemories] = useState<EnrichedMemoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"scrapbook" | "journal">("scrapbook");

  // Modal & Lightbox states
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingMemory, setEditingMemory] = useState<EnrichedMemoryItem | null>(null);

  const [lightboxMemory, setLightboxMemory] = useState<EnrichedMemoryItem | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  const loadMemories = async () => {
    try {
      setIsLoading(true);
      const data = await memoryRepository.getMemoriesByMediaId(mediaItemId);
      setMemories(data);
    } catch {
      // Non-critical fallback
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (mediaItemId) {
      loadMemories();
    }
  }, [mediaItemId]);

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

  const totalAttachments = memories.reduce((acc, m) => acc + m.attachments.length, 0);

  return (
    <div className="pt-3 border-t border-[#E8DFCF]">
      {/* Section Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Camera className="w-4 h-4 text-brass" />
          <span className="text-xs uppercase tracking-wider font-sans text-mahogany font-semibold">
            Memories & Scrapbook
          </span>
          {memories.length > 0 && (
            <span className="px-2 py-0.5 rounded bg-[#F1E7D3] text-brass text-[10px] font-bold border border-[#D7C5A6]">
              {memories.length} {memories.length === 1 ? "moment" : "moments"}
              {totalAttachments > 0 ? ` · ${totalAttachments} photos` : ""}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {/* View Mode Toggle */}
          {memories.length > 0 && (
            <div className="flex items-center border border-[#D7C5A6] rounded-xs bg-white p-0.5 mr-1">
              <button
                type="button"
                onClick={() => setViewMode("scrapbook")}
                className={`p-1 rounded-2xs transition-colors ${
                  viewMode === "scrapbook"
                    ? "bg-walnut text-[#F1E7D3]"
                    : "text-mahogany/70 hover:text-walnut"
                }`}
                title="Scrapbook Gallery"
              >
                <LayoutGrid className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("journal")}
                className={`p-1 rounded-2xs transition-colors ${
                  viewMode === "journal"
                    ? "bg-walnut text-[#F1E7D3]"
                    : "text-mahogany/70 hover:text-walnut"
                }`}
                title="Chronological Journal"
              >
                <List className="w-3 h-3" />
              </button>
            </div>
          )}

          {/* Add Memory Button */}
          <button
            type="button"
            onClick={() => {
              setEditingMemory(null);
              setIsAddModalOpen(true);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-sans font-medium bg-[#F1E7D3] hover:bg-[#E8DCC2] text-walnut rounded-xs border border-brass/40 transition-colors shadow-2xs"
          >
            <Plus className="w-3 h-3 text-brass" />
            <span>Add Memory</span>
          </button>
        </div>
      </div>

      {/* Content Area */}
      {isLoading ? (
        <div className="py-6 text-center text-xs text-mahogany/60 font-sans">
          Opening keepsake cabinet...
        </div>
      ) : memories.length === 0 ? (
        <div className="p-4 bg-[#FDFBF7] rounded-xs border border-[#E8DFCF] text-center space-y-2">
          <Sparkles className="w-6 h-6 mx-auto text-brass/60" />
          <p className="font-serif italic text-sm text-walnut">
            No memories preserved yet for this {mediaType === "movie" ? "film" : "book"}.
          </p>
          <p className="text-xs font-sans text-mahogany/70 max-w-sm mx-auto">
            Attach movie tickets, favourite scenes, book passages, photos, or personal thoughts to keep the experience alive.
          </p>
          <button
            type="button"
            onClick={() => {
              setEditingMemory(null);
              setIsAddModalOpen(true);
            }}
            className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 bg-walnut text-[#F1E7D3] rounded-xs text-xs font-sans font-medium hover:bg-[#3D2F22] transition-colors"
          >
            <Plus className="w-3.5 h-3.5 text-brass" />
            <span>Preserve First Memory</span>
          </button>
        </div>
      ) : viewMode === "scrapbook" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-96 overflow-y-auto pr-1">
          {memories.map((m) => (
            <MemoryCard
              key={m.memory.id}
              memoryItem={m}
              mode="scrapbook"
              onOpenLightbox={handleOpenLightbox}
              onEdit={(item) => {
                setEditingMemory(item);
                setIsAddModalOpen(true);
              }}
              onDelete={handleDelete}
            />
          ))}
        </div>
      ) : (
        <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
          {memories.map((m) => (
            <MemoryCard
              key={m.memory.id}
              memoryItem={m}
              mode="journal"
              onOpenLightbox={handleOpenLightbox}
              onEdit={(item) => {
                setEditingMemory(item);
                setIsAddModalOpen(true);
              }}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {/* Add / Edit Memory Modal */}
      {isAddModalOpen && (
        <AddMemoryModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          mediaItemId={mediaItemId}
          mediaTitle={mediaTitle}
          mediaType={mediaType}
          existingMemory={editingMemory}
          onMemorySaved={loadMemories}
        />
      )}

      {/* Full-screen Lightbox Photo Viewer */}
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
