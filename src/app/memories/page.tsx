import { MemoriesView } from "@/features/memories/components/MemoriesView";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Memories & Moments | CURIO",
  description:
    "A personal scrapbook and chronological chronicle of photographs, favorite scenes, quotes, and reflections gathered across your library and cinema.",
};

export default function MemoriesPage() {
  return <MemoriesView />;
}
