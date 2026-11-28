"use client";

import { useState } from "react";
import { X, FolderOpen } from "lucide-react";
import { collectionRepository } from "@/db/repositories/collectionRepository";
import type { Collection } from "@/types/media";

interface CreateCollectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (collection: Collection) => void;
  editingCollection?: Collection | null;
}

export function CreateCollectionModal({
  isOpen,
  onClose,
  onSuccess,
  editingCollection,
}: CreateCollectionModalProps) {
  const [name, setName] = useState(editingCollection?.name || "");
  const [description, setDescription] = useState(editingCollection?.description || "");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Please enter a collection name.");
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);

      if (editingCollection) {
        await collectionRepository.updateCollection(editingCollection.id, {
          name: name.trim(),
          description: description.trim() || undefined,
        });
        onSuccess({
          ...editingCollection,
          name: name.trim(),
          description: description.trim() || undefined,
        });
      } else {
        const created = await collectionRepository.createCollection({
          name: name.trim(),
          description: description.trim() || undefined,
        });
        onSuccess(created);
      }
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save collection.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-walnut/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#FFFFFF] border-2 border-[#E3D9C6] shadow-2xl rounded-sm w-full max-w-lg overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E8DFCF] bg-[#FDFBF7]">
          <div className="flex items-center gap-2">
            <FolderOpen className="w-5 h-5 text-brass" />
            <h2 className="text-xl font-serif font-bold text-walnut">
              {editingCollection ? "Edit Collection" : "Curate New Collection"}
            </h2>
          </div>
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 text-mahogany hover:text-walnut hover:bg-[#F1E7D3] rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-2.5 bg-red-50 border border-red-200 text-red-800 text-xs rounded">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs uppercase tracking-wider font-sans text-mahogany mb-1.5">
              Collection Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Gothic Autumn, Philosophical Cinema, Winter Reads"
              className="w-full px-3 py-2 bg-[#FDFBF7] border border-[#D7C5A6] rounded text-walnut text-sm focus:outline-none focus:border-brass"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider font-sans text-mahogany mb-1.5">
              Description or Curatorial Theme (Optional)
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Notes on why these works belong together, tone, mood, or context..."
              className="w-full px-3 py-2 bg-[#FDFBF7] border border-[#D7C5A6] rounded text-walnut text-sm focus:outline-none focus:border-brass"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#E8DFCF]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-[#D7C5A6] text-mahogany hover:bg-[#F8F5EF] rounded text-sm font-sans"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !name.trim()}
              className="px-5 py-2 bg-walnut text-[#F1E7D3] hover:bg-[#3D2F22] rounded text-sm font-sans font-medium transition-colors shadow-sm disabled:opacity-50"
            >
              {isSubmitting
                ? "Preserving..."
                : editingCollection
                ? "Save Changes"
                : "Create Collection"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
