"use client";

import { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import {
  BookOpen,
  Film,
  Plus,
  Search,
  Calendar,
  Quote,
  Trash2,
  Edit3,
  X,
  Feather,
  Link as LinkIcon,
} from "lucide-react";
import { reflectionRepository } from "@/db/repositories/reflectionRepository";
import { mediaRepository } from "@/db/repositories/mediaRepository";
import type { Reflection, EnrichedMediaItem } from "@/types/media";

interface EnrichedReflection {
  reflection: Reflection;
  media?: EnrichedMediaItem;
}

export function JournalView() {
  const [entries, setEntries] = useState<EnrichedReflection[]>([]);
  const [mediaItems, setMediaItems] = useState<EnrichedMediaItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [mediaTypeFilter, setMediaTypeFilter] = useState<"all" | "book" | "movie" | "standalone">("all");
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingReflection, setEditingReflection] = useState<Reflection | null>(null);

  // Editor state
  const [editorContent, setEditorContent] = useState("");
  const [editorQuote, setEditorQuote] = useState("");
  const [editorLinkedEntryId, setEditorLinkedEntryId] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const fetchAll = async () => {
    try {
      setIsLoading(true);
      const [reflections, allMedia] = await Promise.all([
        reflectionRepository.getAll(),
        mediaRepository.getAllEnriched(),
      ]);

      // Build entry map for fast lookup
      const entryMap = new Map<string, EnrichedMediaItem>();
      for (const item of allMedia) {
        entryMap.set(item.entry.id, item);
      }

      const enriched: EnrichedReflection[] = reflections.map((r) => ({
        reflection: r,
        media: r.libraryEntryId ? entryMap.get(r.libraryEntryId) : undefined,
      }));

      setEntries(enriched);
      setMediaItems(allMedia);
    } catch (err) {
      console.error("Failed to load journal entries", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const filteredEntries = useMemo(() => {
    return entries.filter(({ reflection, media }) => {
      if (mediaTypeFilter === "standalone" && reflection.libraryEntryId) return false;
      if (mediaTypeFilter === "book" && media?.media.type !== "book") return false;
      if (mediaTypeFilter === "movie" && media?.media.type !== "movie") return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const inContent = reflection.content.toLowerCase().includes(q);
        const inQuote = (reflection.quote || "").toLowerCase().includes(q);
        const inTitle = (media?.media.title || "").toLowerCase().includes(q);
        if (!inContent && !inQuote && !inTitle) return false;
      }
      return true;
    });
  }, [entries, searchQuery, mediaTypeFilter]);

  const handleOpenEditor = (existing?: Reflection) => {
    if (existing) {
      setEditingReflection(existing);
      setEditorContent(existing.content);
      setEditorQuote(existing.quote || "");
      setEditorLinkedEntryId(existing.libraryEntryId || "");
    } else {
      setEditingReflection(null);
      setEditorContent("");
      setEditorQuote("");
      setEditorLinkedEntryId("");
    }
    setIsEditorOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editorContent.trim()) return;
    try {
      setIsSaving(true);
      if (editingReflection) {
        await reflectionRepository.update(editingReflection.id, {
          content: editorContent.trim(),
          quote: editorQuote.trim() || undefined,
        });
      } else {
        await reflectionRepository.create({
          libraryEntryId: editorLinkedEntryId || undefined,
          content: editorContent.trim(),
          quote: editorQuote.trim() || undefined,
        });
      }
      setIsEditorOpen(false);
      await fetchAll();
    } catch (err) {
      console.error("Failed to save reflection", err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (confirm(`Remove this journal entry${title ? ` for "${title}"` : ""}?`)) {
      await reflectionRepository.delete(id);
      await fetchAll();
    }
  };

  const standaloneCount = entries.filter((e) => !e.reflection.libraryEntryId).length;
  const bookCount = entries.filter((e) => e.media?.media.type === "book").length;
  const movieCount = entries.filter((e) => e.media?.media.type === "movie").length;

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Journal Header Banner */}
      <section className="relative overflow-hidden rounded-sm border border-[#E3D9C6] bg-gradient-to-b from-[#FFFFFF] to-[#F8F5EF] p-8 md:p-10 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <div className="flex items-center gap-2 mb-2">
              <Feather className="w-4 h-4 text-brass" />
              <span className="text-xs uppercase tracking-[0.25em] font-sans font-semibold text-brass">
                Personal Literary Journal
              </span>
            </div>
            <h1 className="text-3xl md:text-5xl font-serif font-bold text-walnut leading-tight">
              The Journal
            </h1>
            <p className="mt-2 text-sm font-sans text-mahogany/90 font-serif italic text-base">
              &ldquo;We write to taste life twice, in the moment and in retrospect.&rdquo;
              <span className="not-italic font-sans text-xs"> — Anaïs Nin</span>
            </p>
          </div>

          <button
            onClick={() => handleOpenEditor()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-walnut text-[#F1E7D3] hover:bg-[#3E3023] font-sans text-sm font-medium tracking-wide shadow transition-colors"
          >
            <Plus className="w-4 h-4 text-brass" />
            <span>Write New Entry</span>
          </button>
        </div>

        {/* Summary Counters */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-8 pt-6 border-t border-[#E8DFCF]">
          <div>
            <div className="text-2xl font-serif font-bold text-walnut">{entries.length}</div>
            <div className="text-[11px] font-sans uppercase tracking-wider text-mahogany">Total Entries</div>
          </div>
          <div>
            <div className="text-2xl font-serif font-bold text-brass">{bookCount}</div>
            <div className="text-[11px] font-sans uppercase tracking-wider text-mahogany">Book Reflections</div>
          </div>
          <div>
            <div className="text-2xl font-serif font-bold text-burgundy">{movieCount}</div>
            <div className="text-[11px] font-sans uppercase tracking-wider text-mahogany">Film Reflections</div>
          </div>
          <div>
            <div className="text-2xl font-serif font-bold text-walnut">{standaloneCount}</div>
            <div className="text-[11px] font-sans uppercase tracking-wider text-mahogany">Standalone Notes</div>
          </div>
        </div>
      </section>

      {/* Filter & Search Toolbar */}
      <section className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 p-4 rounded-sm border border-[#E3D9C6] bg-white shadow-sm">
        <div className="flex flex-wrap items-center gap-1.5 text-xs font-sans">
          {[
            { key: "all", label: `All Entries (${entries.length})` },
            { key: "book", label: `Books (${bookCount})` },
            { key: "movie", label: `Films (${movieCount})` },
            { key: "standalone", label: `Notes (${standaloneCount})` },
          ].map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setMediaTypeFilter(key as typeof mediaTypeFilter)}
              className={`px-3 py-1.5 rounded transition-colors ${
                mediaTypeFilter === key
                  ? "bg-[#F1E7D3] text-walnut font-bold"
                  : "text-mahogany hover:bg-[#F8F5EF]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="relative flex-1 max-w-xs">
          <Search className="w-4 h-4 text-mahogany/60 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search reflections, quotes..."
            className="w-full pl-9 pr-3 py-1.5 bg-[#FDFBF7] border border-[#D7C5A6] rounded text-sm text-walnut placeholder:text-mahogany/50 focus:outline-none focus:border-brass"
          />
        </div>
      </section>

      {/* Journal Timeline */}
      <section>
        {isLoading ? (
          <div className="text-center py-20 font-serif text-lg text-mahogany italic">
            Turning the pages of your journal...
          </div>
        ) : filteredEntries.length === 0 ? (
          <div className="text-center py-16 px-4 border-2 border-dashed border-[#D7C5A6] rounded-sm bg-[#FDFBF7]">
            <div className="w-16 h-16 mx-auto mb-4 relative opacity-60">
              <Image src="/brand/curio-icon.svg" alt="Empty Journal" fill className="object-contain" />
            </div>
            <h3 className="font-serif text-2xl font-bold text-walnut">
              {entries.length === 0 ? "The Journal is Blank" : "No Entries Found"}
            </h3>
            <p className="mt-2 text-sm font-sans text-mahogany max-w-md mx-auto">
              {entries.length === 0
                ? "Every great literary journal starts with a single thought. Record your first reflection or memorable quotation."
                : "Try clearing your search or adjusting the filter."}
            </p>
            {entries.length === 0 && (
              <button
                onClick={() => handleOpenEditor()}
                className="mt-5 inline-flex items-center gap-2 px-4 py-2 bg-walnut text-[#F1E7D3] rounded text-sm font-sans hover:bg-[#3E3023] transition-colors"
              >
                <Feather className="w-4 h-4 text-brass" />
                <span>Write First Entry</span>
              </button>
            )}
          </div>
        ) : (
          <div className="relative">
            {/* Vertical Timeline Spine */}
            <div className="absolute left-4 sm:left-8 top-0 bottom-0 w-[2px] bg-[#E8DFCF] pointer-events-none" />

            <div className="space-y-6 pl-10 sm:pl-16">
              {filteredEntries.map(({ reflection, media }) => (
                <article
                  key={reflection.id}
                  className="relative group bg-[#FFFFFF] border border-[#E3D9C6] hover:border-brass/60 rounded-sm shadow-sm hover:shadow-md transition-all duration-300"
                >
                  {/* Timeline Dot */}
                  <div className="absolute -left-[26px] sm:-left-[34px] top-5 w-4 h-4 rounded-full bg-[#F1E7D3] border-2 border-brass shadow-sm flex items-center justify-center">
                    <div className="w-1.5 h-1.5 rounded-full bg-brass" />
                  </div>

                  {/* Top accent strip */}
                  <div className={`h-1 w-full rounded-t-sm ${media?.media.type === "movie" ? "bg-burgundy" : "bg-brass"}`} />

                  <div className="p-5">
                    {/* Entry Header: linked media context */}
                    {media && (
                      <div className="flex items-center gap-2 mb-3 pb-3 border-b border-[#F1E7D3]">
                        {media.media.type === "book" ? (
                          <BookOpen className="w-3.5 h-3.5 text-brass shrink-0" />
                        ) : (
                          <Film className="w-3.5 h-3.5 text-burgundy shrink-0" />
                        )}
                        <span className="font-serif font-bold text-sm text-walnut">
                          {media.media.title}
                        </span>
                        <span className="font-serif italic text-xs text-mahogany">
                          by {media.media.creator}
                        </span>
                      </div>
                    )}

                    {/* Pull Quote — displayed prominently when present */}
                    {reflection.quote && (
                      <blockquote className="relative mb-4 pl-4 border-l-2 border-brass/60">
                        <Quote className="w-4 h-4 text-brass/40 absolute -top-1 -left-1 fill-brass/20" />
                        <p className="font-serif italic text-base text-walnut leading-relaxed">
                          &ldquo;{reflection.quote}&rdquo;
                        </p>
                      </blockquote>
                    )}

                    {/* Reflection Body */}
                    <p className="text-sm font-sans text-walnut/90 leading-relaxed whitespace-pre-wrap">
                      {reflection.content}
                    </p>

                    {/* Footer: timestamp and actions */}
                    <div className="flex items-center justify-between mt-4 pt-3 border-t border-[#F1E7D3]">
                      <div className="flex items-center gap-1.5 text-[11px] text-mahogany/70 font-sans">
                        <Calendar className="w-3 h-3 text-brass" />
                        <span>
                          {new Date(reflection.createdAt).toLocaleDateString("en-GB", {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          })}
                        </span>
                        {!reflection.libraryEntryId && (
                          <span className="ml-2 px-1.5 py-0.5 rounded bg-[#F1E7D3] text-brass text-[10px] uppercase tracking-wider font-medium border border-[#D7C5A6]">
                            Standalone
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => handleOpenEditor(reflection)}
                          className="p-1.5 text-mahogany hover:text-walnut hover:bg-[#F1E7D3] rounded transition-colors"
                          title="Edit entry"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(reflection.id, media?.media.title || "")}
                          className="p-1.5 text-mahogany hover:text-red-700 hover:bg-red-50 rounded transition-colors"
                          title="Delete entry"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Reflection Editor Modal */}
      {isEditorOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-walnut/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-[#FFFFFF] border-2 border-[#E3D9C6] shadow-2xl rounded-sm w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            {/* Editor Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E8DFCF] bg-[#FDFBF7]">
              <div>
                <span className="text-[10px] tracking-[0.2em] uppercase font-sans text-brass font-bold">
                  Journal Entry
                </span>
                <h2 className="text-2xl font-serif font-bold text-walnut mt-0.5">
                  {editingReflection ? "Edit Reflection" : "New Reflection"}
                </h2>
              </div>
              <button
                onClick={() => setIsEditorOpen(false)}
                className="p-1.5 text-mahogany hover:text-walnut hover:bg-[#F1E7D3] rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-5">
              {/* Link to Media (only for new entries) */}
              {!editingReflection && mediaItems.length > 0 && (
                <div>
                  <label className="block text-xs uppercase tracking-wider font-sans text-mahogany mb-1.5">
                    <LinkIcon className="w-3.5 h-3.5 inline mr-1 text-brass" />
                    Link to a Book or Film (optional)
                  </label>
                  <select
                    value={editorLinkedEntryId}
                    onChange={(e) => setEditorLinkedEntryId(e.target.value)}
                    className="w-full px-3 py-2 bg-[#FDFBF7] border border-[#D7C5A6] rounded text-walnut text-sm focus:outline-none focus:border-brass"
                  >
                    <option value="">Standalone journal entry</option>
                    {mediaItems.map(({ media, entry }) => (
                      <option key={entry.id} value={entry.id}>
                        [{media.type === "book" ? "Book" : "Film"}] {media.title} — {media.creator}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Pull Quote */}
              <div>
                <label className="block text-xs uppercase tracking-wider font-sans text-mahogany mb-1.5">
                  <Quote className="w-3.5 h-3.5 inline mr-1 text-brass" />
                  Memorable Quotation (optional)
                </label>
                <textarea
                  rows={2}
                  value={editorQuote}
                  onChange={(e) => setEditorQuote(e.target.value)}
                  placeholder="A memorable line from the text or film..."
                  className="w-full px-3 py-2 bg-[#FDFBF7] border border-[#D7C5A6] rounded text-walnut text-sm focus:outline-none focus:border-brass font-serif italic"
                />
              </div>

              {/* Reflection Body */}
              <div>
                <label className="block text-xs uppercase tracking-wider font-sans text-mahogany mb-1.5">
                  <Feather className="w-3.5 h-3.5 inline mr-1 text-brass" />
                  Reflection *
                </label>
                <textarea
                  rows={8}
                  required
                  value={editorContent}
                  onChange={(e) => setEditorContent(e.target.value)}
                  placeholder="Write your thoughts, impressions, what this experience meant to you..."
                  className="w-full px-3 py-2 bg-[#FDFBF7] border border-[#D7C5A6] rounded text-walnut text-sm focus:outline-none focus:border-brass leading-relaxed"
                />
                <div className="text-[11px] text-mahogany/50 mt-1 text-right font-sans">
                  {editorContent.length} / 10,000
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#E8DFCF]">
                <button
                  type="button"
                  onClick={() => setIsEditorOpen(false)}
                  className="px-4 py-2 border border-[#D7C5A6] text-mahogany hover:bg-[#F8F5EF] rounded text-sm font-sans"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving || !editorContent.trim()}
                  className="px-6 py-2 bg-walnut text-[#F1E7D3] hover:bg-[#3D2F22] rounded text-sm font-sans font-medium disabled:opacity-50 transition-colors shadow-sm"
                >
                  {isSaving ? "Saving..." : editingReflection ? "Update Entry" : "Preserve to Journal"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
