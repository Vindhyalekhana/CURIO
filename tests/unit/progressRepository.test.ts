import { describe, it, expect, beforeEach } from "vitest";
import "fake-indexeddb/auto";
import { progressRepository } from "@/db/repositories/progressRepository";
import { mediaRepository } from "@/db/repositories/mediaRepository";
import { db } from "@/db/database";

beforeEach(async () => {
  await db.mediaItems.clear();
  await db.libraryEntries.clear();
});

describe("progressRepository", () => {
  it("returns empty list and zero stats when no media is completed", async () => {
    // Add in-progress item
    await mediaRepository.createMediaWithEntry({
      type: "book",
      title: "In-Progress Novel",
      creator: "Author A",
      status: "in_progress",
      progress: 50,
      totalUnits: 200,
    });

    const completed = await progressRepository.getCompletedMedia();
    const stats = await progressRepository.getTowerStats();

    expect(completed).toHaveLength(0);
    expect(stats.totalCompleted).toBe(0);
    expect(stats.totalBooks).toBe(0);
    expect(stats.totalMovies).toBe(0);
    expect(stats.totalPagesRead).toBe(0);
    expect(stats.totalWatchMinutes).toBe(0);
  });

  it("queries completed books and films in chronological order", async () => {
    // 1. Add completed book
    const book = await mediaRepository.createMediaWithEntry({
      type: "book",
      title: "The Odyssey",
      creator: "Homer",
      status: "completed",
      progress: 350,
      totalUnits: 350,
      rating: 5,
    });

    // Slight delay to ensure different timestamps
    await new Promise((r) => setTimeout(r, 10));

    // 2. Add completed movie
    const movie = await mediaRepository.createMediaWithEntry({
      type: "movie",
      title: "Citizen Kane",
      creator: "Orson Welles",
      status: "completed",
      progress: 119,
      totalUnits: 119,
      rating: 5,
    });

    const completedAsc = await progressRepository.getCompletedMedia("asc");
    expect(completedAsc).toHaveLength(2);
    expect(completedAsc[0].media.title).toBe("The Odyssey");
    expect(completedAsc[1].media.title).toBe("Citizen Kane");

    const completedDesc = await progressRepository.getCompletedMedia("desc");
    expect(completedDesc[0].media.title).toBe("Citizen Kane");
    expect(completedDesc[1].media.title).toBe("The Odyssey");
  });

  it("calculates accurate aggregate tower stats for mixed media", async () => {
    await mediaRepository.createMediaWithEntry({
      type: "book",
      title: "War and Peace",
      creator: "Leo Tolstoy",
      status: "completed",
      progress: 1225,
      totalUnits: 1225,
    });

    await mediaRepository.createMediaWithEntry({
      type: "movie",
      title: "Seven Samurai",
      creator: "Akira Kurosawa",
      status: "completed",
      progress: 207,
      totalUnits: 207,
    });

    await mediaRepository.createMediaWithEntry({
      type: "book",
      title: "Crime and Punishment",
      creator: "Fyodor Dostoevsky",
      status: "want_to_read",
      progress: 0,
      totalUnits: 500,
    });

    const stats = await progressRepository.getTowerStats();
    expect(stats.totalCompleted).toBe(2);
    expect(stats.totalBooks).toBe(1);
    expect(stats.totalMovies).toBe(1);
    expect(stats.totalPagesRead).toBe(1225);
    expect(stats.totalWatchMinutes).toBe(207);
  });

  it("reopened media disappears dynamically from completed totals", async () => {
    const { entry } = await mediaRepository.createMediaWithEntry({
      type: "book",
      title: "Moby Dick",
      creator: "Herman Melville",
      status: "completed",
      progress: 600,
      totalUnits: 600,
    });

    let completed = await progressRepository.getCompletedMedia();
    expect(completed).toHaveLength(1);

    // Reopen media by changing status back to in_progress
    await mediaRepository.updateStatus(entry.id, "in_progress");

    completed = await progressRepository.getCompletedMedia();
    expect(completed).toHaveLength(0);

    const stats = await progressRepository.getTowerStats();
    expect(stats.totalCompleted).toBe(0);
    expect(stats.totalBooks).toBe(0);
  });

  it("evaluates milestone unlocks correctly according to completion thresholds", () => {
    const milestonesAt0 = progressRepository.getMilestones(0);
    expect(milestonesAt0.every((m) => !m.isUnlocked)).toBe(true);

    const milestonesAt1 = progressRepository.getMilestones(1);
    expect(milestonesAt1.find((m) => m.threshold === 1)?.isUnlocked).toBe(true);
    expect(milestonesAt1.find((m) => m.threshold === 5)?.isUnlocked).toBe(false);

    const milestonesAt12 = progressRepository.getMilestones(12);
    expect(milestonesAt12.find((m) => m.threshold === 1)?.isUnlocked).toBe(true);
    expect(milestonesAt12.find((m) => m.threshold === 5)?.isUnlocked).toBe(true);
    expect(milestonesAt12.find((m) => m.threshold === 10)?.isUnlocked).toBe(true);
    expect(milestonesAt12.find((m) => m.threshold === 25)?.isUnlocked).toBe(false);
  });
});
