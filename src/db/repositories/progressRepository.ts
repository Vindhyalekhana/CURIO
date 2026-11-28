import { db } from "../database";
import type { EnrichedMediaItem, LibraryEntry, MediaItem } from "@/types/media";

export interface TowerStats {
  totalCompleted: number;
  totalBooks: number;
  totalMovies: number;
  totalPagesRead: number;
  totalWatchMinutes: number;
}

export interface TowerMilestone {
  threshold: number;
  label: string;
  architecturalTier: string;
  isUnlocked: boolean;
}

export const TOWER_MILESTONES: Omit<TowerMilestone, "isUnlocked">[] = [
  { threshold: 1, label: "The First Stone", architecturalTier: "Cornerstone Laid" },
  { threshold: 5, label: "The Pedestal", architecturalTier: "Plinth Complete" },
  { threshold: 10, label: "The Scriptorium", architecturalTier: "Lower Arcade Erected" },
  { threshold: 25, label: "The Great Colonnade", architecturalTier: "Mid-Gallery Vaults" },
  { threshold: 50, label: "The High Dome", architecturalTier: "Belfry & Cupola" },
  { threshold: 100, label: "The Spire Pinnacle", architecturalTier: "Monument Complete" },
];

export const progressRepository = {
  /**
   * Get all completed media items sorted by completion date (oldest first for bottom-up architectural stacking)
   */
  async getCompletedMedia(sortOrder: "asc" | "desc" = "asc"): Promise<EnrichedMediaItem[]> {
    const [mediaItems, libraryEntries] = await Promise.all([
      db.mediaItems.toArray(),
      db.libraryEntries.where("status").equals("completed").toArray(),
    ]);

    const mediaMap = new Map<string, MediaItem>();
    for (const m of mediaItems) {
      mediaMap.set(m.id, m);
    }

    const completed: EnrichedMediaItem[] = [];
    for (const entry of libraryEntries) {
      const media = mediaMap.get(entry.mediaId);
      if (media) {
        completed.push({ media, entry });
      }
    }

    // Sort by completedAt (fallback to addedAt)
    return completed.sort((a, b) => {
      const dateA = new Date(a.entry.completedAt || a.entry.addedAt).getTime();
      const dateB = new Date(b.entry.completedAt || b.entry.addedAt).getTime();
      return sortOrder === "asc" ? dateA - dateB : dateB - dateA;
    });
  },

  /**
   * Calculate cumulative stats for completed media
   */
  async getTowerStats(): Promise<TowerStats> {
    const items = await this.getCompletedMedia();

    let totalBooks = 0;
    let totalMovies = 0;
    let totalPagesRead = 0;
    let totalWatchMinutes = 0;

    for (const { media, entry } of items) {
      if (media.type === "book") {
        totalBooks += 1;
        totalPagesRead += entry.totalUnits || entry.progress || 0;
      } else if (media.type === "movie") {
        totalMovies += 1;
        totalWatchMinutes += entry.totalUnits || entry.progress || 0;
      }
    }

    return {
      totalCompleted: items.length,
      totalBooks,
      totalMovies,
      totalPagesRead,
      totalWatchMinutes,
    };
  },

  /**
   * Get milestone status based on completed count
   */
  getMilestones(totalCompleted: number): TowerMilestone[] {
    return TOWER_MILESTONES.map((m) => ({
      ...m,
      isUnlocked: totalCompleted >= m.threshold,
    }));
  },
};
