import { DashboardView } from "@/features/dashboard/components/DashboardView";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dashboard Overview | CURIO",
  description: "Personal digital cabinet overview of your books, films, and memories.",
};

export default function AppDashboardPage() {
  return <DashboardView />;
}
