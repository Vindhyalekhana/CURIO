"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import {
  FolderOpen,
  Plus,
  Search,
  BookOpen,
  Sparkles,
  ArrowUpDown,
} from "lucide-react";
import { collectionRepository } from "@/db/repositories/collectionRepository";
import type { Collection, EnrichedCollection } from "@/types/media";
import { CollectionCard } from "./CollectionCard";
import { CollectionDetailView } from "./CollectionDetailView";
import { CreateCollectionModal } from "./CreateCollectionModal";

export function CollectionsView() {
  const [collections, setCollections] = useState<EnrichedCollection[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"newest" | "name" | "items">("newest");

  // Active / Selected Collection for detail view
  const [activeCollectionId, setActiveCollectionId] = useState<string | null>(null);

  // Modals
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingCollection, setEditingCollection] = useState<Collection | null>(null);

  const fetchCollections = useCallback(async () => {
    try {
      setIsLoading(true);
      const enriched = await collectionRepository.getAllEnriched();
      setCollections(enriched);
    } catch (err) {
      console.error("Failed to load collections", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCollections();
  }, [fetchCollections]);

  // Compute active collection object
  const activeEnriched = useMemo(() => {
    if (!activeCollectionId) return null;
    return collections.find((c) => c.collection.id === activeCollectionId) || null;
  }, [collections, activeCollectionId]);

  // Filter & Sort
  const filteredCollections = useMemo(() => {
    let list = collections.filter((c) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const inName = c.collection.name.toLowerCase().includes(q);
        const inDesc = (c.collection.description || "").toLowerCase().includes(q);
        if (!inName && !inDesc) return false;
      }
      return true;
    });

    if (sortBy === "name") {
      list = [...list].sort((a, b) => a.collection.name.localeCompare(b.collection.name));
    } else if (sortBy === "items") {
      list = [...list].sort((a, b) => b.items.length - a.items.length);
    } else {
      // newest
      list = [...list].sort(
        (a, b) =>
          new Date(b.collection.createdAt).getTime() -
          new Date(a.collection.createdAt).getTime()
      );
    }

    return list;
  }, [collections, searchQuery, sortBy]);

  const totalOrganizedItems = useMemo(() => {
    // Unique items across all collections
    const set = new Set<string>();
    collections.forEach((c) => c.items.forEach((i) => set.add(i.entry.id)));
    return set.size;
  }, [collections]);

  const handleDeleteCollection = async (collection: Collection) => {
    if (
      confirm(
        `Remove collection "${collection.name}"? (No books or films in your library will be deleted)`
      )
    ) {
      await collectionRepository.deleteCollection(collection.id);
      if (activeCollectionId === collection.id) {
        setActiveCollectionId(null);
      }
      await fetchCollections();
    }
  };

  const handleEditCollection = (collection: Collection) => {
    setEditingCollection(collection);
    setIsCreateModalOpen(true);
  };

  // If a collection detail view is active, render that
  if (activeEnriched) {
    return (
      <CollectionDetailView
        collection={activeEnriched.collection}
        items={activeEnriched.items}
        onBack={() => setActiveCollectionId(null)}
        onRefresh={fetchCollections}
      />
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Header Banner */}
      <section className="relative overflow-hidden rounded-sm border border-[#E3D9C6] bg-gradient-to-b from-[#FFFFFF] to-[#F8F5EF] p-6 sm:p-10 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 mb-2">
              <FolderOpen className="w-4 h-4 text-brass" />
              <span className="text-xs uppercase tracking-[0.25em] font-sans font-semibold text-brass">
                Thematic Anthologies
              </span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-serif font-bold text-walnut leading-tight">
              Curated Collections
            </h1>
            <p className="mt-2 text-sm font-sans text-mahogany/90 font-serif italic text-base leading-relaxed">
              &ldquo;A collection is not merely an accumulation of items, but a cabinet of affinities—where stories converse across centuries and mediums.&rdquo;
            </p>
          </div>

          <button
            onClick={() => {
              setEditingCollection(null);
              setIsCreateModalOpen(true);
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-walnut text-[#F1E7D3] hover:bg-[#3E3023] font-sans text-sm font-medium tracking-wide shadow transition-colors self-start md:self-center"
          >
            <Plus className="w-4 h-4 text-brass" />
            <span>Curate Collection</span>
          </button>
        </div>

        {/* Counter Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-8 pt-6 border-t border-[#E8DFCF]">
          <div>
            <div className="text-2xl sm:text-3xl font-serif font-bold text-walnut">
              {collections.length}
            </div>
            <div className="text-[11px] font-sans uppercase tracking-wider text-mahogany">
              Active Cabinets
            </div>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-serif font-bold text-brass">
              {totalOrganizedItems}
            </div>
            <div className="text-[11px] font-sans uppercase tracking-wider text-mahogany">
              Organized Works
            </div>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-serif font-bold text-burgundy">
              {collections.reduce((sum, c) => sum + c.items.length, 0)}
            </div>
            <div className="text-[11px] font-sans uppercase tracking-wider text-mahogany">
              Total Associations
            </div>
          </div>
        </div>
      </section>

      {/* Toolbar */}
      {collections.length > 0 && (
        <section className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 p-4 rounded-sm border border-[#E3D9C6] bg-white shadow-sm">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-mahogany/60 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search collections..."
              className="w-full pl-9 pr-3 py-1.5 bg-[#FDFBF7] border border-[#D7C5A6] rounded text-sm text-walnut placeholder:text-mahogany/50 focus:outline-none focus:border-brass"
            />
          </div>

          <div className="flex items-center gap-2 text-xs font-sans">
            <ArrowUpDown className="w-3.5 h-3.5 text-brass" />
            <span className="text-mahogany/70">Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="bg-[#FDFBF7] border border-[#D7C5A6] rounded px-2.5 py-1 text-walnut font-medium focus:outline-none focus:border-brass cursor-pointer"
            >
              <option value="newest">Recently Curated</option>
              <option value="name">Name (A-Z)</option>
              <option value="items">Most Works</option>
            </select>
          </div>
        </section>
      )}

      {/* Collections Grid or Empty State */}
      <section>
        {isLoading ? (
          <div className="text-center py-20 font-serif text-lg text-mahogany italic">
            Gathering your curated cabinets...
          </div>
        ) : collections.length === 0 ? (
          <div className="text-center py-16 px-4 border-2 border-dashed border-[#D7C5A6] rounded-sm bg-[#FDFBF7] max-w-lg mx-auto">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-[#F1E7D3] flex items-center justify-center text-brass shadow-inner">
              <FolderOpen className="w-8 h-8" />
            </div>
            <h3 className="font-serif text-2xl font-bold text-walnut">
              No Collections Curated Yet
            </h3>
            <p className="mt-2 text-sm font-sans text-mahogany leading-relaxed">
              Organize your books and films into bespoke themed shelves—like &ldquo;Gothic Autumn&rdquo;, &ldquo;Favorite Film Adaptations&rdquo;, or &ldquo;Philosophy of Time&rdquo;.
            </p>
            <button
              onClick={() => {
                setEditingCollection(null);
                setIsCreateModalOpen(true);
              }}
              className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 bg-walnut text-[#F1E7D3] hover:bg-[#3D2F22] rounded text-sm font-sans font-medium transition-colors shadow-sm"
            >
              <Plus className="w-4 h-4 text-brass" />
              <span>Curate First Collection</span>
            </button>
          </div>
        ) : filteredCollections.length === 0 ? (
          <div className="text-center py-12 text-sm font-sans text-mahogany">
            No collections match &ldquo;{searchQuery}&rdquo;.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCollections.map((enriched) => (
              <CollectionCard
                key={enriched.collection.id}
                enriched={enriched}
                onSelect={() => setActiveCollectionId(enriched.collection.id)}
                onEdit={() => handleEditCollection(enriched.collection)}
                onDelete={() => handleDeleteCollection(enriched.collection)}
              />
            ))}
          </div>
        )}
      </section>

      {/* Create / Edit Modal */}
      <CreateCollectionModal
        isOpen={isCreateModalOpen}
        onClose={() => {
          setIsCreateModalOpen(false);
          setEditingCollection(null);
        }}
        onSuccess={() => fetchCollections()}
        editingCollection={editingCollection}
      />
    </div>
  );
}
