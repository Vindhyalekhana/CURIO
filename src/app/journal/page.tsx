import type { Metadata } from "next";
import { JournalView } from "@/features/journal/components/JournalView";

export const metadata: Metadata = {
  title: "The Journal — CURIO",
  description:
    "Personal reflections, memorable quotations, and key realisations linked to your books and films.",
};

export default function JournalPage() {
  return <JournalView />;
}
