import { db } from "../database";
import type { Reflection } from "@/types/media";

export interface CreateReflectionInput {
  libraryEntryId?: string;         // null/undefined = standalone journal entry
  mediaTitle?: string;             // denormalised label for standalone context
  mediaType?: "book" | "movie";
  title?: string;
  content: string;
  quote?: string;
}

export const reflectionRepository = {
  /**
   * Create a new reflection (linked or standalone)
   */
  async create(input: CreateReflectionInput): Promise<Reflection> {
    const now = new Date().toISOString();
    const reflection: Reflection = {
      id: crypto.randomUUID(),
      libraryEntryId: input.libraryEntryId || "",
      content: input.content.trim(),
      quote: input.quote?.trim() || undefined,
      createdAt: now,
      updatedAt: now,
    };
    await db.reflections.add(reflection);
    return reflection;
  },

  /**
   * Get all reflections, sorted newest-first
   */
  async getAll(): Promise<Reflection[]> {
    const all = await db.reflections.toArray();
    return all.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },

  /**
   * Get reflections for a specific library entry
   */
  async getByEntryId(libraryEntryId: string): Promise<Reflection[]> {
    const all = await db.reflections
      .where("libraryEntryId")
      .equals(libraryEntryId)
      .toArray();
    return all.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },

  /**
   * Get a single reflection by id
   */
  async getById(id: string): Promise<Reflection | undefined> {
    return db.reflections.get(id);
  },

  /**
   * Update reflection content, quote, and updatedAt
   */
  async update(
    id: string,
    updates: Partial<Pick<Reflection, "content" | "quote">>
  ): Promise<void> {
    await db.reflections.update(id, {
      ...updates,
      updatedAt: new Date().toISOString(),
    });
  },

  /**
   * Delete a single reflection
   */
  async delete(id: string): Promise<void> {
    await db.reflections.delete(id);
  },
};
