import type { Metadata } from "next";
import { TowerView } from "@/features/progress/components/TowerView";

export const metadata: Metadata = {
  title: "The Progress Tower — CURIO",
  description:
    "An architectural 2D monument celebrating your completed books and cinematic journeys.",
};

export default function TowerPage() {
  return <TowerView />;
}
