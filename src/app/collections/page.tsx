import type { Metadata } from "next";
import { CollectionsView } from "@/features/collections/components/CollectionsView";

export const metadata: Metadata = {
  title: "Collections — CURIO",
  description:
    "Curated thematic shelves, bespoke anthologies, and cross-media cabinets.",
};

export default function CollectionsPage() {
  return <CollectionsView />;
}
