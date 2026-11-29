"use client";

import { usePathname } from "next/navigation";
import { Header } from "@/components/layout/Header";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isLandingPage = pathname === "/";

  if (isLandingPage) {
    return <div className="min-h-screen bg-[#F8F5EF] text-walnut font-sans">{children}</div>;
  }

  return (
    <div className="min-h-screen bg-[#F8F5EF] text-walnut flex flex-col selection:bg-parchment selection:text-walnut font-sans">
      <Header />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
      <footer className="border-t border-[#E8DFCF] bg-[#F4EFE6]/70 py-6 text-center text-xs tracking-wider uppercase text-mahogany/80 font-sans">
        CURIO &middot; Every story has a place &middot; Local-first Personal Archive
      </footer>
    </div>
  );
}
