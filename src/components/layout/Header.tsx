"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Film,
  Bookmark,
  TowerControl as Tower,
  Compass,
  FolderOpen,
  Settings,
  Menu,
  X,
  Plus,
  Link as LinkIcon,
  LucideIcon,
  Camera,
} from "lucide-react";
import { AddMediaModal } from "@/features/library/components/AddMediaModal";
import { QuickCaptureModal } from "@/features/capture/components/QuickCaptureModal";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  badge?: string;
}

export function Header() {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isCaptureModalOpen, setIsCaptureModalOpen] = useState(false);

  const navLinks: NavItem[] = [
    { href: "/app", label: "Overview", icon: Compass },
    { href: "/library", label: "The Library", icon: BookOpen },
    { href: "/cinema", label: "The Cinema", icon: Film },
    { href: "/journal", label: "The Journal", icon: Bookmark },
    { href: "/tower", label: "The Tower", icon: Tower },
    { href: "/collections", label: "Collections", icon: FolderOpen },
    { href: "/memories", label: "Memories", icon: Camera },
    { href: "/settings", label: "Settings", icon: Settings },
  ];

  return (
    <header className="border-b border-[#E3D9C6] bg-[#FFFFFF]/95 backdrop-blur-md sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo & Brand Identity */}
          <Link href="/app" className="flex items-center gap-3.5 group">
            <div className="relative w-11 h-11 transition-transform duration-300 group-hover:scale-105">
              <Image
                src="/brand/curio-emblem.svg"
                alt="CURIO Emblem"
                fill
                priority
                className="object-contain"
              />
            </div>
            <div className="flex flex-col">
              <span className="font-serif text-2xl font-bold tracking-[0.25em] text-walnut uppercase leading-none">
                CURIO
              </span>
              <span className="text-[10px] uppercase font-sans tracking-[0.2em] text-mahogany font-medium mt-1">
                Every story has a place
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-1 font-sans text-sm">
            {navLinks.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-sm transition-all duration-200 ${
                    isActive
                      ? "text-walnut font-bold border-b-2 border-brass bg-[#F8F5EF]"
                      : "text-mahogany hover:text-walnut hover:bg-[#F8F5EF]"
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 ${
                      item.href === "/cinema"
                        ? "text-burgundy"
                        : "text-brass"
                    }`}
                  />
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className="text-[9px] uppercase tracking-wider px-1 py-0.2 rounded bg-[#F1E7D3] text-brass border border-[#D7C5A6] font-semibold">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Header Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => setIsCaptureModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-white border border-[#D7C5A6] text-walnut hover:bg-parchment/60 text-xs font-sans font-medium transition-colors shadow-2xs"
              title="Quick Capture via Link"
            >
              <LinkIcon className="w-3.5 h-3.5 text-brass" />
              <span className="hidden sm:inline">Quick Capture</span>
              <span className="sm:hidden">Capture</span>
            </button>

            <button
              onClick={() => setIsAddModalOpen(true)}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-sm bg-walnut text-[#F1E7D3] hover:bg-[#3D2F22] text-xs font-sans font-medium transition-colors shadow-sm"
            >
              <Plus className="w-3.5 h-3.5 text-brass" />
              <span>Record</span>
            </button>

            {/* Mobile Hamburger Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 rounded-sm text-mahogany hover:text-walnut hover:bg-[#F8F5EF] transition-colors"
              aria-label="Toggle navigation menu"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {isMobileMenuOpen && (
        <div className="lg:hidden border-t border-[#E3D9C6] bg-[#FFFFFF] px-4 pt-3 pb-6 space-y-1 shadow-xl animate-in slide-in-from-top-2 duration-200">
          <div className="flex justify-between items-center pb-2 mb-2 border-b border-[#E8DFCF]">
            <span className="text-xs uppercase tracking-wider font-sans text-brass font-bold">
              Personal Cabinet
            </span>
            <button
              onClick={() => {
                setIsMobileMenuOpen(false);
                setIsAddModalOpen(true);
              }}
              className="inline-flex items-center gap-1 px-3 py-1 bg-walnut text-[#F1E7D3] rounded text-xs font-sans font-medium"
            >
              <Plus className="w-3 h-3 text-brass" />
              <span>Record Curiosity</span>
            </button>
          </div>

          {navLinks.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center justify-between px-3 py-2.5 rounded-sm text-sm font-sans transition-colors ${
                  isActive
                    ? "bg-[#F1E7D3] text-walnut font-bold"
                    : "text-mahogany hover:bg-[#F8F5EF]"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon
                    className={`w-4 h-4 ${
                      item.href === "/cinema" ? "text-burgundy" : "text-brass"
                    }`}
                  />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-white text-brass border border-[#D7C5A6]">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      )}

      {/* Quick Add Modal */}
      <AddMediaModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSuccess={() => {
          if (typeof window !== "undefined") {
            window.dispatchEvent(new CustomEvent("curio:media-added"));
          }
        }}
      />

      {/* Quick Capture Modal */}
      <QuickCaptureModal
        isOpen={isCaptureModalOpen}
        onClose={() => setIsCaptureModalOpen(false)}
        onSuccess={() => {
          if (typeof window !== "undefined") {
            window.dispatchEvent(new CustomEvent("curio:media-added"));
          }
        }}
      />
    </header>
  );
}
