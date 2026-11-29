import { LandingPageView } from "@/features/landing/components/LandingPageView";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "CURIO — Every story has a place",
  description: "A private, vintage-inspired digital cabinet for your books, films, life memories, photographs, and personal reflections.",
};

export default function RootHomePage() {
  return <LandingPageView />;
}
