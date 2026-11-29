"use client";

import { useState, useRef } from "react";
import {
  X,
  Camera,
  Film,
  BookOpen,
  Quote,
  Feather,
  Sparkles,
  Calendar,
  MapPin,
  Clock,
  Bookmark,
  Upload,
  Trash2,
  AlertTriangle,
} from "lucide-react";
import type { MediaType, MemoryType, EnrichedMemoryItem } from "@/types/media";
import {
  processImageUpload,
  validateImageFile,
  type ProcessedImageResult,
} from "../services/imageProcessor";
import { memoryRepository } from "@/db/repositories/memoryRepository";

interface AddMemoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  mediaItemId: string;
  mediaTitle: string;
  mediaType: MediaType;
  existingMemory?: EnrichedMemoryItem | null;
  onMemorySaved: () => void;
}

export function AddMemoryModal({
  isOpen,
  onClose,
  mediaItemId,
  mediaTitle,
  mediaType,
  existingMemory,
  onMemorySaved,
}: AddMemoryModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [memoryType, setMemoryType] = useState<MemoryType>(
    existingMemory?.memory.memoryType || (mediaType === "movie" ? "favorite_scene" : "favorite_passage")
  );
  const [title, setTitle] = useState(existingMemory?.memory.title || "");
  const [description, setDescription] = useState(existingMemory?.memory.description || "");
  const [eventDate, setEventDate] = useState(
    existingMemory?.memory.eventDate || new Date().toISOString().split("T")[0]
  );
  const [quoteText, setQuoteText] = useState(existingMemory?.memory.quoteText || "");
  const [timestamp, setTimestamp] = useState(existingMemory?.memory.timestamp || "");
  const [pageNumber, setPageNumber] = useState<string>(
    existingMemory?.memory.pageNumber ? String(existingMemory.memory.pageNumber) : ""
  );
  const [chapter, setChapter] = useState(existingMemory?.memory.chapter || "");
  const [location, setLocation] = useState(existingMemory?.memory.location || "");

  // Attachments state
  const [pendingAttachments, setPendingAttachments] = useState<ProcessedImageResult[]>([]);
  const [previewUrls, setPreviewUrls] = useState<{ url: string; fileName: string }[]>([]);
  const [removedExistingAttachmentIds, setRemovedExistingAttachmentIds] = useState<string[]>([]);
  const [existingAttachments, setExistingAttachments] = useState(existingMemory?.attachments || []);

  const [isProcessingFiles, setIsProcessingFiles] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setErrorMessage(null);
    setIsProcessingFiles(true);

    try {
      const newProcessed: ProcessedImageResult[] = [];
      const newPreviews: { url: string; fileName: string }[] = [];

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const validation = validateImageFile(file, file.name);
        if (!validation.valid) {
          setErrorMessage(validation.error || "Invalid file format");
          setIsProcessingFiles(false);
          return;
        }

        const processed = await processImageUpload(file, file.name);
        newProcessed.push(processed);

        if (typeof window !== "undefined") {
          const objectUrl = URL.createObjectURL(processed.thumbnailBlob || processed.blob);
          newPreviews.push({ url: objectUrl, fileName: file.name });
        }
      }

      setPendingAttachments((prev) => [...prev, ...newProcessed]);
      setPreviewUrls((prev) => [...prev, ...newPreviews]);
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : "Failed to process image file");
    } finally {
      setIsProcessingFiles(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const removePendingAttachment = (index: number) => {
    setPendingAttachments((prev) => prev.filter((_, i) => i !== index));
    setPreviewUrls((prev) => {
      const removed = prev[index];
      if (removed) URL.revokeObjectURL(removed.url);
      return prev.filter((_, i) => i !== index);
    });
  };

  const removeExistingAttachment = (attachmentId: string) => {
    setRemovedExistingAttachmentIds((prev) => [...prev, attachmentId]);
    setExistingAttachments((prev) => prev.filter((a) => a.id !== attachmentId));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setErrorMessage("Please give this memory a title.");
      return;
    }

    try {
      setIsSaving(true);
      setErrorMessage(null);

      const parsedPage = pageNumber.trim() ? parseInt(pageNumber.trim(), 10) : undefined;

      if (existingMemory) {
        await memoryRepository.updateMemory(
          existingMemory.memory.id,
          {
            memoryType,
            title: title.trim(),
            description: description.trim() || undefined,
            eventDate: eventDate || undefined,
            quoteText: quoteText.trim() || undefined,
            timestamp: timestamp.trim() || undefined,
            pageNumber: parsedPage,
            chapter: chapter.trim() || undefined,
            location: location.trim() || undefined,
          },
          pendingAttachments,
          removedExistingAttachmentIds
        );
      } else {
        await memoryRepository.createMemory(
          {
            mediaItemId,
            memoryType,
            title: title.trim(),
            description: description.trim() || undefined,
            eventDate: eventDate || undefined,
            quoteText: quoteText.trim() || undefined,
            timestamp: timestamp.trim() || undefined,
            pageNumber: parsedPage,
            chapter: chapter.trim() || undefined,
            location: location.trim() || undefined,
          },
          pendingAttachments
        );
      }

      onMemorySaved();
      onClose();
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : "Failed to save memory.");
    } finally {
      setIsSaving(false);
    }
  };

  const memoryTypesList: { type: MemoryType; label: string; icon: any }[] = [
    { type: "photograph", label: "Photograph", icon: Camera },
    { type: "screenshot", label: "Screenshot", icon: Camera },
    {
      type: mediaType === "movie" ? "favorite_scene" : "favorite_passage",
      label: mediaType === "movie" ? "Favourite Scene" : "Favourite Passage",
      icon: mediaType === "movie" ? Film : BookOpen,
    },
    { type: "quote", label: "Favourite Quote", icon: Quote },
    { type: "personal_reflection", label: "Personal Note", icon: Feather },
    {
      type: mediaType === "movie" ? "viewing_moment" : "reading_moment",
      label: mediaType === "movie" ? "Viewing Moment" : "Reading Moment",
      icon: Sparkles,
    },
    { type: "custom", label: "Custom Memory", icon: Sparkles },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-memory-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 select-none animate-fadeIn overflow-y-auto"
    >
      <div className="bg-[#FFFFFF] border-2 border-[#D7C5A6] rounded-xs shadow-2xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden my-auto">
        {/* Header */}
        <div className="p-5 border-b border-[#E8DFCF] flex items-center justify-between bg-[#F8F5EF]">
          <div>
            <h2 id="modal-memory-title" className="font-serif text-2xl font-bold text-walnut">
              {existingMemory ? "Edit Preserved Memory" : "Preserve a Memory"}
            </h2>
            <p className="text-xs font-sans text-mahogany tracking-wider mt-0.5">
              Preserving for &ldquo;{mediaTitle}&rdquo;
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-walnut/60 hover:text-walnut hover:bg-parchment/60 rounded-xs transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5">
          {/* Error Banner */}
          {errorMessage && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-800 text-xs rounded-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Memory Type Selection */}
          <div>
            <label className="block text-xs uppercase font-sans font-semibold tracking-wider text-walnut mb-2">
              Kind of Moment
            </label>
            <div className="flex flex-wrap gap-2">
              {memoryTypesList.map((item) => {
                const Icon = item.icon;
                const isSelected = memoryType === item.type;
                return (
                  <button
                    key={item.type}
                    type="button"
                    onClick={() => setMemoryType(item.type)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xs border text-xs font-sans transition-all ${
                      isSelected
                        ? "bg-walnut text-[#F1E7D3] border-walnut font-medium shadow-xs"
                        : "bg-white text-mahogany border-[#D7C5A6] hover:bg-parchment/40"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 text-brass" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Memory Title */}
          <div>
            <label className="block text-xs uppercase font-sans font-semibold tracking-wider text-walnut mb-1">
              Title or Moment Name *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. The Docking Scene, Chapter IV revelation, Rain at the theater..."
              className="w-full bg-[#FFFFFF] border border-[#D7C5A6] rounded-xs px-3.5 py-2 text-sm font-serif font-bold text-walnut focus:outline-hidden focus:border-brass"
            />
          </div>

          {/* Context Details (Date, Location, Timestamp / Page) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs uppercase font-sans font-semibold tracking-wider text-walnut mb-1">
                <Calendar className="w-3 h-3 inline mr-1 text-brass" /> Date of Memory
              </label>
              <input
                type="date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="w-full bg-[#FFFFFF] border border-[#D7C5A6] rounded-xs px-3 py-1.5 text-xs font-sans text-walnut focus:outline-hidden focus:border-brass"
              />
            </div>

            <div>
              <label className="block text-xs uppercase font-sans font-semibold tracking-wider text-walnut mb-1">
                <MapPin className="w-3 h-3 inline mr-1 text-brass" /> Location or Setting
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Regal Cinema, Balcony armchair, Paris trip"
                className="w-full bg-[#FFFFFF] border border-[#D7C5A6] rounded-xs px-3 py-1.5 text-xs font-sans text-walnut focus:outline-hidden focus:border-brass"
              />
            </div>

            {mediaType === "movie" ? (
              <div>
                <label className="block text-xs uppercase font-sans font-semibold tracking-wider text-walnut mb-1">
                  <Clock className="w-3 h-3 inline mr-1 text-brass" /> Film Timestamp
                </label>
                <input
                  type="text"
                  value={timestamp}
                  onChange={(e) => setTimestamp(e.target.value)}
                  placeholder="e.g. 01:24:35 or Act III"
                  className="w-full bg-[#FFFFFF] border border-[#D7C5A6] rounded-xs px-3 py-1.5 text-xs font-mono text-walnut focus:outline-hidden focus:border-brass"
                />
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs uppercase font-sans font-semibold tracking-wider text-walnut mb-1">
                    <Bookmark className="w-3 h-3 inline mr-1 text-brass" /> Page Number
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={pageNumber}
                    onChange={(e) => setPageNumber(e.target.value)}
                    placeholder="e.g. 142"
                    className="w-full bg-[#FFFFFF] border border-[#D7C5A6] rounded-xs px-3 py-1.5 text-xs font-mono text-walnut focus:outline-hidden focus:border-brass"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase font-sans font-semibold tracking-wider text-walnut mb-1">
                    Chapter
                  </label>
                  <input
                    type="text"
                    value={chapter}
                    onChange={(e) => setChapter(e.target.value)}
                    placeholder="e.g. Chapter 5"
                    className="w-full bg-[#FFFFFF] border border-[#D7C5A6] rounded-xs px-3 py-1.5 text-xs font-sans text-walnut focus:outline-hidden focus:border-brass"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Quote Field */}
          <div>
            <label className="block text-xs uppercase font-sans font-semibold tracking-wider text-walnut mb-1">
              <Quote className="w-3 h-3 inline mr-1 text-brass" /> Quote or Memorable Passage
            </label>
            <textarea
              rows={2}
              value={quoteText}
              onChange={(e) => setQuoteText(e.target.value)}
              placeholder="Exact lines, dialogue, or sentences worth remembering..."
              className="w-full bg-[#FFFFFF] border border-[#D7C5A6] rounded-xs px-3.5 py-2 text-xs font-serif italic text-walnut focus:outline-hidden focus:border-brass"
            />
          </div>

          {/* Personal Reflection / Description */}
          <div>
            <label className="block text-xs uppercase font-sans font-semibold tracking-wider text-walnut mb-1">
              Personal Notes & Experience
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What did you feel? Who were you with? Why does this moment linger in your mind?"
              className="w-full bg-[#FFFFFF] border border-[#D7C5A6] rounded-xs px-3.5 py-2 text-xs font-sans text-walnut focus:outline-hidden focus:border-brass"
            />
          </div>

          {/* Photograph Upload & Scrapbook Attachment Zone */}
          <div className="pt-2 border-t border-[#E8DFCF]">
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs uppercase font-sans font-semibold tracking-wider text-walnut">
                Photographs, Screenshots & Tickets
              </label>
              <span className="text-[11px] font-sans text-mahogany/70">
                Max 10MB per image (JPEG, PNG, WebP)
              </span>
            </div>

            {/* Dropzone / Upload button */}
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-[#D7C5A6] hover:border-brass rounded-xs p-5 text-center cursor-pointer bg-[#FDFBF7] hover:bg-[#F8F5EF] transition-colors"
            >
              <Upload className="w-6 h-6 mx-auto text-brass mb-1.5" />
              <p className="text-xs font-sans text-walnut font-medium">
                Click to upload photographs or screenshots
              </p>
              <p className="text-[10px] font-sans text-mahogany/60 mt-0.5">
                Saved directly as binary Blobs into your local IndexedDB cabinet.
              </p>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleFileSelect}
                className="hidden"
              />
            </div>

            {/* Existing Attachments Previews */}
            {existingAttachments.length > 0 && (
              <div className="mt-3">
                <span className="text-[10px] uppercase font-sans font-bold text-mahogany tracking-wider block mb-1">
                  Existing Photographs:
                </span>
                <div className="flex flex-wrap gap-2">
                  {existingAttachments.map((att) => (
                    <div
                      key={att.id}
                      className="relative w-20 h-20 border border-[#D7C5A6] rounded-xs overflow-hidden bg-black/5 group"
                    >
                      <div className="w-full h-full flex items-center justify-center text-[10px] font-sans text-walnut/60 p-1 text-center truncate">
                        {att.fileName}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeExistingAttachment(att.id)}
                        className="absolute inset-0 bg-red-900/80 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        title="Remove photo"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Newly Selected Attachment Previews */}
            {previewUrls.length > 0 && (
              <div className="mt-3">
                <span className="text-[10px] uppercase font-sans font-bold text-mahogany tracking-wider block mb-1">
                  New Photographs Ready to Save:
                </span>
                <div className="flex flex-wrap gap-2">
                  {previewUrls.map((p, idx) => (
                    <div
                      key={idx}
                      className="relative w-20 h-20 border border-brass rounded-xs overflow-hidden group shadow-2xs"
                    >
                      <img
                        src={p.url}
                        alt={p.fileName}
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => removePendingAttachment(idx)}
                        className="absolute inset-0 bg-red-900/80 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        title="Remove"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Form Actions */}
          <div className="pt-4 border-t border-[#E8DFCF] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-walnut/70 hover:text-walnut font-sans text-xs font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving || isProcessingFiles}
              className="px-6 py-2.5 bg-walnut hover:bg-[#3E3023] text-[#F1E7D3] font-sans text-sm font-medium tracking-wide rounded-xs shadow-xs flex items-center gap-2 transition-colors disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4 text-brass" />
              <span>{isSaving ? "Preserving..." : existingMemory ? "Update Memory" : "Preserve Memory"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
