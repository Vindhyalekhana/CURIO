import { describe, it, expect } from "vitest";
import { formatStatusLabel } from "@/lib/utils";

describe("Visual Experience Utilities & Formatters", () => {
  it("formats status labels appropriately for library and cinema contexts", () => {
    expect(formatStatusLabel("want_to_read")).toBe("To Read");
    expect(formatStatusLabel("want_to_watch")).toBe("To Watch");
    expect(formatStatusLabel("in_progress")).toBe("In Progress");
    expect(formatStatusLabel("completed")).toBe("Completed");
    expect(formatStatusLabel("on_hold")).toBe("On Hold");
    expect(formatStatusLabel("abandoned")).toBe("Shelved");
  });

  it("properly filters and sorts simulated library items", () => {
    const items = [
      { title: "Zeno's Conscience", creator: "Italo Svevo", year: 1923, progress: 100 },
      { title: "Crime and Punishment", creator: "Fyodor Dostoevsky", year: 1866, progress: 450 },
      { title: "Alice in Wonderland", creator: "Lewis Carroll", year: 1865, progress: 20 },
    ];

    // Alphabetical title sort
    const sortedByTitle = [...items].sort((a, b) => a.title.localeCompare(b.title));
    expect(sortedByTitle[0].title).toBe("Alice in Wonderland");
    expect(sortedByTitle[2].title).toBe("Zeno's Conscience");

    // Progress sort
    const sortedByProgress = [...items].sort((a, b) => b.progress - a.progress);
    expect(sortedByProgress[0].title).toBe("Crime and Punishment");
    expect(sortedByProgress[2].title).toBe("Alice in Wonderland");
  });
});
