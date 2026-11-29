"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  BookOpen,
  Film,
  Camera,
  TowerControl,
  Link as LinkIcon,
  ShieldCheck,
  Database,
  ArrowRight,
  Plus,
  Play,
  Star,
  ExternalLink,
  Lock,
  Layers,
  Sparkles,
  Search,
  CheckCircle2,
  FolderOpen,
  X,
  Menu,
  Bookmark,
  Feather,
  Quote,
  Clock,
  Compass,
  Heart,
  Eye,
  EyeOff,
} from "lucide-react";
import {
  DoodleArrow,
  DoodleUnderline,
  DoodleCircle,
  DoodleSparkle,
  DoodleHeart,
  DoodleStamp,
  WashiTape,
  HandwrittenStickyNote,
} from "./Doodles";

interface SampleCuriosity {
  type: "book" | "film";
  title: string;
  meta: string;
}

export function LandingPageView() {
  const [activeTab, setActiveTab] = useState<"library" | "cinema" | "journal" | "memories" | "tower">("library");
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [showCuratorDoodles, setShowCuratorDoodles] = useState(true);

  // Quick Capture Simulation State
  const [simUrl, setSimUrl] = useState("https://www.youtube.com/watch?v=aqz-KE-bpKQ");
  const [simResult, setSimResult] = useState<{
    type: string;
    title: string;
    creator: string;
    badge: string;
    badgeColor: string;
    note: string;
    provenance?: string;
  } | null>({
    type: "Cinema",
    title: "Big Buck Bunny (4K 60FPS Animation)",
    creator: "Blender Foundation",
    badge: "Cinema (YouTube)",
    badgeColor: "bg-[#783D3D]/10 text-[#783D3D] border-[#783D3D]/30",
    note: "High-resolution Open Movie project metadata retrieved via oEmbed.",
  });

  // Tower Stack Simulation State
  const [towerStack, setTowerStack] = useState<SampleCuriosity[]>([
    { type: "book", title: "Walden — H.D. Thoreau", meta: "352 pages" },
    { type: "film", title: "Interstellar — C. Nolan", meta: "169 min" },
    { type: "book", title: "Dracula — B. Stoker", meta: "418 pages" },
    { type: "film", title: "Nosferatu — F.W. Murnau", meta: "94 min" },
  ]);

  const moreCuriosities: SampleCuriosity[] = [
    { type: "book", title: "Crime and Punishment — F. Dostoevsky", meta: "545 pages" },
    { type: "film", title: "Seven Samurai — A. Kurosawa", meta: "207 min" },
    { type: "book", title: "The Odyssey — Homer", meta: "384 pages" },
    { type: "film", title: "Cinema Paradiso — G. Tornatore", meta: "155 min" },
    { type: "book", title: "Frankenstein — Mary Shelley", meta: "280 pages" },
    { type: "film", title: "Blade Runner — Ridley Scott", meta: "117 min" },
  ];
  const [moreIndex, setMoreIndex] = useState(0);

  // Lightbox Modal for Memories
  const [selectedPhoto, setSelectedPhoto] = useState<{
    title: string;
    caption: string;
    quote: string;
    meta: string;
    gradient: string;
    emoji: string;
    handwrittenNote?: string;
  } | null>(null);

  // Close modals on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedPhoto(null);
        setIsMobileNavOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleSimulateUrl = (url: string) => {
    setSimUrl(url);
    if (url.includes("youtube.com") || url.includes("youtu.be")) {
      setSimResult({
        type: "Cinema",
        title: "Big Buck Bunny (4K 60FPS Animation)",
        creator: "Blender Foundation",
        badge: "Cinema (YouTube)",
        badgeColor: "bg-[#783D3D]/10 text-[#783D3D] border-[#783D3D]/30",
        note: "Verified YouTube oEmbed metadata with safe SSRF DNS check.",
      });
    } else if (url.includes("books.google.com")) {
      setSimResult({
        type: "Library",
        title: "Frankenstein, or The Modern Prometheus",
        creator: "Mary Wollstonecraft Shelley",
        badge: "Library (Google Books)",
        badgeColor: "bg-[#A47C4E]/10 text-[#A47C4E] border-[#A47C4E]/30",
        note: "Verified Volume API response with author, page count, and cover preview.",
      });
    } else if (url.includes("share.google")) {
      setSimResult({
        type: "Cinema",
        title: "Interstellar (2014) — Theatrical Destination",
        creator: "Christopher Nolan",
        badge: "Resolved Redirect (SSRF-Guarded)",
        badgeColor: "bg-[#292017]/10 text-[#292017] border-[#292017]/30",
        note: "Followed bounded redirect chain (2 hops) from share.google to destination.",
        provenance: "Original: https://share.google/ed1Ow7IQ4Z5PwkEtX → Destination reached safely.",
      });
    } else if (url.includes("google.com/search") && url.includes("saaho")) {
      setSimResult({
        type: "Cinema",
        title: "Saaho (2019)",
        creator: "Dir. Sujeeth",
        badge: "Search Query Intent Identified",
        badgeColor: "bg-[#A47C4E]/15 text-[#79513B] border-[#A47C4E]/40",
        note: "Extracted search query 'saaho' and matched structured movie provider record.",
        provenance: "Search intent recognized: query parameter 'q=saaho' normalized.",
      });
    } else if (url.includes("imdb.com")) {
      setSimResult({
        type: "Cinema",
        title: "Blade Runner (1982)",
        creator: "Dir. Ridley Scott",
        badge: "Cinema (IMDb Entry)",
        badgeColor: "bg-[#A47C4E]/10 text-[#A47C4E] border-[#A47C4E]/30",
        note: "Structured cinema metadata parsed from OpenGraph tags.",
      });
    } else {
      setSimResult({
        type: "Web Archive",
        title: "Metropolis 1927 Digital Archive",
        creator: "Internet Archive Preservation",
        badge: "Web Link (Safe Fallback)",
        badgeColor: "bg-walnut/10 text-walnut border-walnut/30",
        note: "OpenGraph / HTML title extracted safely with user review requested.",
      });
    }
  };

  const handleAddTowerBlock = () => {
    const next = moreCuriosities[moreIndex % moreCuriosities.length];
    setMoreIndex((prev) => prev + 1);
    setTowerStack((prev) => [...prev, next]);
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#292017] selection:bg-[#EFE7D5] selection:text-[#292017] font-sans relative overflow-x-hidden">
      {/* SECTION 1 — Soft Editorial Navigation Bar */}
      <header className="sticky top-0 z-50 bg-[#FAF7F2]/90 backdrop-blur-md border-b border-[#E8E0D0] py-3.5 transition-all shadow-[0_2px_12px_rgba(40,25,10,0.03)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="relative">
              <Image
                src="/brand/curio-emblem.svg"
                alt="CURIO Emblem"
                width={36}
                height={36}
                className="w-9 h-9 transition-transform group-hover:scale-105"
              />
              {showCuratorDoodles && (
                <DoodleSparkle className="absolute -top-1.5 -right-1.5 text-[#B85D3B] animate-pulse" />
              )}
            </div>
            <div className="flex flex-col">
              <span className="font-serif text-xl font-bold tracking-[0.25em] text-[#292017] uppercase leading-none">
                CURIO
              </span>
              <span className="text-[0.625rem] tracking-[0.2em] uppercase text-[#79513B] font-medium mt-0.5 font-sans">
                Every story has a place
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5C4533]">
            <a href="#showcase" className="hover:text-[#292017] transition-colors relative py-1 group">
              <span>The Showcase</span>
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-[#B85D3B] transition-all group-hover:w-full rounded-full" />
            </a>
            <a href="#capture" className="hover:text-[#292017] transition-colors relative py-1 group">
              <span>Quick Capture</span>
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-[#B85D3B] transition-all group-hover:w-full rounded-full" />
            </a>
            <a href="#memories" className="hover:text-[#292017] transition-colors relative py-1 group">
              <span>Memories & Scrapbook</span>
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-[#B85D3B] transition-all group-hover:w-full rounded-full" />
            </a>
            <a href="#tower" className="hover:text-[#292017] transition-colors relative py-1 group">
              <span>Progress Tower</span>
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-[#B85D3B] transition-all group-hover:w-full rounded-full" />
            </a>
            <a href="#philosophy" className="hover:text-[#292017] transition-colors relative py-1 group">
              <span>Philosophy</span>
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-[#B85D3B] transition-all group-hover:w-full rounded-full" />
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            {/* Interactive Curator Margin Doodles Toggle */}
            <button
              onClick={() => setShowCuratorDoodles(!showCuratorDoodles)}
              className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#DCD3C1] bg-[#F5EFEB]/80 hover:bg-[#EFE8D8] text-[0.72rem] text-[#694F3B] font-medium transition-colors"
              title="Toggle handwritten margin notes and sketches"
            >
              {showCuratorDoodles ? (
                <>
                  <Eye className="w-3.5 h-3.5 text-[#B85D3B]" />
                  <span>Doodles On</span>
                </>
              ) : (
                <>
                  <EyeOff className="w-3.5 h-3.5 text-stone-400" />
                  <span>Clean View</span>
                </>
              )}
            </button>

            <Link
              href="/app"
              className="inline-flex items-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 rounded-md bg-[#292017] text-[#FAF7F2] font-medium text-xs sm:text-sm tracking-wider uppercase hover:bg-[#3E3023] transition-all shadow-[0_2px_8px_rgba(40,25,10,0.15)] hover:shadow-md hover:-translate-y-0.5"
            >
              <span>Enter CURIO</span>
              <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </Link>

            {/* Mobile Hamburger Button */}
            <button
              onClick={() => setIsMobileNavOpen(!isMobileNavOpen)}
              className="md:hidden p-2 rounded text-[#292017] hover:bg-[#EFE7D5] transition-colors"
              aria-label="Toggle Navigation Menu"
              aria-expanded={isMobileNavOpen}
            >
              {isMobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {isMobileNavOpen && (
          <div className="md:hidden px-4 pt-3 pb-5 bg-[#FAF7F2] border-b border-[#E8E0D0] animate-fadeIn">
            <nav className="flex flex-col gap-3 text-sm font-medium text-[#5C4533]">
              <a
                href="#showcase"
                onClick={() => setIsMobileNavOpen(false)}
                className="py-1.5 hover:text-[#292017] transition-colors"
              >
                The Showcase
              </a>
              <a
                href="#capture"
                onClick={() => setIsMobileNavOpen(false)}
                className="py-1.5 hover:text-[#292017] transition-colors"
              >
                Quick Capture Simulator
              </a>
              <a
                href="#memories"
                onClick={() => setIsMobileNavOpen(false)}
                className="py-1.5 hover:text-[#292017] transition-colors"
              >
                Memories & Scrapbook
              </a>
              <a
                href="#tower"
                onClick={() => setIsMobileNavOpen(false)}
                className="py-1.5 hover:text-[#292017] transition-colors"
              >
                Progress Tower
              </a>
              <a
                href="#philosophy"
                onClick={() => setIsMobileNavOpen(false)}
                className="py-1.5 hover:text-[#292017] transition-colors"
              >
                Philosophy & Privacy
              </a>
              <div className="pt-2 border-t border-[#E8E0D0] flex flex-col gap-2">
                <Link
                  href="/app"
                  onClick={() => setIsMobileNavOpen(false)}
                  className="w-full text-center py-2.5 bg-[#292017] text-[#FAF7F2] font-medium text-xs uppercase tracking-wider rounded"
                >
                  Enter Cabinet Overview
                </Link>
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* SECTION 2 — Soft, Clear, Highly Effective Hero with Doodles */}
      <section className="relative pt-16 pb-20 md:pt-24 md:pb-28 text-center border-b border-[#E8E0D0] overflow-hidden bg-[radial-gradient(ellipse_at_top,_rgba(245,237,222,0.85)_0%,_transparent_75%)]">
        {/* Subtle decorative background touches */}
        <div className="absolute top-12 left-8 md:left-24 opacity-20 pointer-events-none text-[#A47C4E]">
          <BookOpen className="w-16 h-16 -rotate-12" />
        </div>
        <div className="absolute top-20 right-8 md:right-28 opacity-20 pointer-events-none text-[#783D3D]">
          <Film className="w-14 h-14 rotate-12" />
        </div>

        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          {/* Badge & Stamp */}
          <div className="flex flex-wrap items-center justify-center gap-3 mb-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#D4C3A3] bg-[#FFFFFF]/80 shadow-[0_1px_4px_rgba(40,25,10,0.04)] text-xs uppercase tracking-[0.25em] font-semibold text-[#8C663C]">
              <Sparkles className="w-3.5 h-3.5 text-[#B85D3B]" />
              <span>Antique Digital Sanctuary &middot; Pure Local-First</span>
            </div>
            {showCuratorDoodles && (
              <DoodleStamp text="100% PRIVATE" subtext="in your browser" className="hidden sm:inline-flex scale-90" />
            )}
          </div>

          {/* Main Headline */}
          <h1 className="font-serif text-4xl sm:text-6xl md:text-7xl font-bold text-[#292017] tracking-tight leading-[1.08] mb-6">
            Every story has a place.
            <span className="block text-xl sm:text-2xl md:text-3xl font-normal text-[#5C4533] mt-3 font-serif">
              A personal{" "}
              <DoodleCircle circleColor="text-[#B85D3B]">
                digital cabinet
              </DoodleCircle>{" "}
              for your books, films, and memories.
            </span>
          </h1>

          {/* Handwritten margin note banner */}
          {showCuratorDoodles && (
            <div className="inline-flex items-center gap-2 mb-6 px-4 py-1.5 rounded-full bg-[#FFFDF5] border border-dashed border-[#DECFB3] text-[#783D3D] shadow-xs animate-fadeIn">
              <span className="font-handwriting text-xl sm:text-2xl">
                “No social feed. No ads. Just a quiet home for things that moved you.”
              </span>
              <DoodleHeart className="text-[#B85D3B] scale-90" />
            </div>
          )}

          <p className="text-base sm:text-lg md:text-xl text-[#5C4533] max-w-2xl mx-auto mb-10 leading-relaxed font-sans font-normal">
            CURIO is a private home for books, cinema classics, personal photograph scrapbooks, life reflections, and reading tower progress—preserved locally in your browser with zero cloud surveillance.
          </p>

          {/* CTAs with Handwritten Arrow Doodle */}
          <div className="relative inline-block mb-14">
            <div className="flex flex-wrap items-center justify-center gap-4">
              <div className="relative">
                <Link
                  href="/app"
                  className="inline-flex items-center gap-2.5 px-8 py-3.5 rounded-md bg-[#292017] text-[#FAF7F2] font-medium text-sm tracking-widest uppercase hover:bg-[#3E3023] transition-all shadow-[0_4px_16px_rgba(40,25,10,0.18)] hover:shadow-lg hover:-translate-y-0.5"
                >
                  <span>Enter CURIO</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                {/* Hand-drawn arrow pointing to main CTA */}
                {showCuratorDoodles && (
                  <div className="hidden sm:block absolute -bottom-11 -left-28 pointer-events-none select-none text-[#B85D3B]">
                    <span className="font-handwriting text-lg block -rotate-6">
                      start curating here ⇣
                    </span>
                    <DoodleArrow direction="curve-up" className="w-14 h-8 text-[#B85D3B] ml-8 -scale-y-100" />
                  </div>
                )}
              </div>

              <a
                href="#showcase"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-md bg-[#FFFFFF] border border-[#D7C5A6] text-[#292017] font-medium text-sm tracking-wider uppercase hover:bg-[#F5EFEB] hover:border-[#A47C4E] transition-all shadow-xs"
              >
                <span>Explore Interactive Demo</span>
              </a>

              <Link
                href="/capture"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-md bg-[#A47C4E]/10 border border-[#A47C4E]/40 text-[#292017] font-medium text-sm tracking-wider uppercase hover:bg-[#A47C4E] hover:text-white transition-all shadow-xs"
              >
                <LinkIcon className="w-4 h-4" />
                <span>Quick Capture Link</span>
              </Link>
            </div>
          </div>

          {/* Floating Handwritten Sticky Notes Showcase in Hero */}
          {showCuratorDoodles && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-4xl mx-auto mb-12 text-left">
              <HandwrittenStickyNote
                note="Finished Crime and Punishment at 2am in tears. Unforgettable."
                authorOrDate="Reading Log, Oct 14"
                color="yellow"
                rotate="-rotate-2"
                tapeColor="amber"
              />
              <HandwrittenStickyNote
                note="Interstellar on 70mm IMAX... Hans Zimmer’s organ score gave me whole-body chills."
                authorOrDate="Cinema Diary, Nov 2"
                color="rose"
                rotate="rotate-1"
                tapeColor="rose"
              />
              <HandwrittenStickyNote
                note="Found a tiny used bookstore tucked into a Prague alleyway. Preserved the receipt."
                authorOrDate="Travel Memory, Autumn"
                color="sage"
                rotate="-rotate-1"
                tapeColor="sage"
              />
            </div>
          )}

          {/* Value Badges */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-4xl mx-auto text-xs text-[#5C4533] font-medium uppercase tracking-wider">
            <div className="flex items-center justify-center gap-2 p-3 bg-[#FFFFFF]/80 border border-[#E8E0D0] rounded-md shadow-xs">
              <Lock className="w-4 h-4 text-[#A47C4E]" />
              <span>100% Local-First</span>
            </div>
            <div className="flex items-center justify-center gap-2 p-3 bg-[#FFFFFF]/80 border border-[#E8E0D0] rounded-md shadow-xs">
              <Database className="w-4 h-4 text-[#A47C4E]" />
              <span>Sovereign JSON</span>
            </div>
            <div className="flex items-center justify-center gap-2 p-3 bg-[#FFFFFF]/80 border border-[#E8E0D0] rounded-md shadow-xs">
              <ShieldCheck className="w-4 h-4 text-[#A47C4E]" />
              <span>Hardened SSRF</span>
            </div>
            <div className="flex items-center justify-center gap-2 p-3 bg-[#FFFFFF]/80 border border-[#E8E0D0] rounded-md shadow-xs">
              <Camera className="w-4 h-4 text-[#A47C4E]" />
              <span>Memory Scrapbook</span>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3 — Interactive Product Showcase (5 Distinct Experiences) */}
      <section id="showcase" className="py-20 bg-[#FAF7F2] border-b border-[#E8E0D0] relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-xs uppercase tracking-[0.25em] font-bold text-[#A47C4E] block mb-2">
              01 &middot; Five Architectural Experiences
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold text-[#292017] mb-4">
              Step Inside the Living Cabinet
            </h2>
            <div className="w-36 mx-auto text-[#B85D3B] -mt-2 mb-3">
              <DoodleUnderline />
            </div>
            <p className="text-[#5C4533] text-sm sm:text-base leading-relaxed">
              Explore how CURIO preserves your literary bookshelf, cinematic journeys, personal reflections, preserved memories, and vertical progress with tactile antique craftsmanship.
            </p>
          </div>

          {/* Showcase Sandbox Frame */}
          <div className="bg-[#FFFFFF] border-2 border-[#D7C5A6] rounded-xl shadow-[0_8px_30px_rgba(40,25,10,0.06)] overflow-hidden">
            {/* Tab Navigation with Doodles */}
            <div className="flex border-b border-[#E8E0D0] bg-[#F7F3EA] overflow-x-auto scrollbar-none items-center">
              <button
                onClick={() => setActiveTab("library")}
                className={`flex items-center gap-2.5 px-6 py-4 text-sm font-semibold whitespace-nowrap transition-all border-b-2 ${
                  activeTab === "library"
                    ? "bg-[#FFFFFF] text-[#292017] border-[#A47C4E] shadow-xs"
                    : "text-[#5C4533] border-transparent hover:text-[#292017]"
                }`}
              >
                <BookOpen className="w-4 h-4 text-[#A47C4E]" />
                <span>The Library</span>
              </button>

              <button
                onClick={() => setActiveTab("cinema")}
                className={`flex items-center gap-2.5 px-6 py-4 text-sm font-semibold whitespace-nowrap transition-all border-b-2 ${
                  activeTab === "cinema"
                    ? "bg-[#FFFFFF] text-[#292017] border-[#783D3D] shadow-xs"
                    : "text-[#5C4533] border-transparent hover:text-[#292017]"
                }`}
              >
                <Film className="w-4 h-4 text-[#783D3D]" />
                <span>The Cinema</span>
              </button>

              <button
                onClick={() => setActiveTab("journal")}
                className={`flex items-center gap-2.5 px-6 py-4 text-sm font-semibold whitespace-nowrap transition-all border-b-2 ${
                  activeTab === "journal"
                    ? "bg-[#FFFFFF] text-[#292017] border-[#79513B] shadow-xs"
                    : "text-[#5C4533] border-transparent hover:text-[#292017]"
                }`}
              >
                <Bookmark className="w-4 h-4 text-[#79513B]" />
                <span>The Journal</span>
              </button>

              <button
                onClick={() => setActiveTab("memories")}
                className={`flex items-center gap-2.5 px-6 py-4 text-sm font-semibold whitespace-nowrap transition-all border-b-2 ${
                  activeTab === "memories"
                    ? "bg-[#FFFFFF] text-[#292017] border-[#A47C4E] shadow-xs"
                    : "text-[#5C4533] border-transparent hover:text-[#292017]"
                }`}
              >
                <Camera className="w-4 h-4 text-[#5C4533]" />
                <span>Memories & Scrapbook</span>
              </button>

              <button
                onClick={() => setActiveTab("tower")}
                className={`flex items-center gap-2.5 px-6 py-4 text-sm font-semibold whitespace-nowrap transition-all border-b-2 ${
                  activeTab === "tower"
                    ? "bg-[#FFFFFF] text-[#292017] border-[#292017] shadow-xs"
                    : "text-[#5C4533] border-transparent hover:text-[#292017]"
                }`}
              >
                <TowerControl className="w-4 h-4 text-[#292017]" />
                <span>The Progress Tower</span>
              </button>

              {showCuratorDoodles && (
                <div className="hidden lg:flex items-center ml-auto pr-6 text-[#79513B] font-handwriting text-lg gap-1.5 select-none">
                  <span>hand-annotated rooms</span>
                  <DoodleSparkle className="text-[#B85D3B]" />
                </div>
              )}
            </div>

            {/* Sandbox Content Panels */}
            <div className="p-6 sm:p-10 bg-[#FAF7F2]/50">
              {/* 1. Library Experience */}
              {activeTab === "library" && (
                <div className="space-y-6 animate-fadeIn">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-[#E8E0D0]">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-serif text-2xl font-bold text-[#292017]">The Private Antique Bookshelf</h3>
                        {showCuratorDoodles && (
                          <span className="font-handwriting text-sm px-2 py-0.5 rounded bg-[#FDF5E6] border border-[#DECFB3] text-[#79513B]">
                            32 volumes on shelf
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#5C4533]">Personal reading log with embossed cloth bindings, page tracking, and preserved quotes.</p>
                    </div>
                    <Link
                      href="/library"
                      className="inline-flex items-center gap-1.5 text-xs uppercase font-bold tracking-wider text-[#A47C4E] hover:text-[#292017] transition-colors"
                    >
                      <span>Open Library in App</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Book 1 */}
                    <div className="bg-[#FFFFFF] border border-[#D7C5A6] rounded-lg p-5 shadow-xs hover:shadow-md hover:border-[#A47C4E] transition-all flex flex-col justify-between relative group">
                      <div className="absolute -top-2 right-6">
                        <WashiTape color="amber" className="scale-75" />
                      </div>
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-[0.65rem] font-bold tracking-wider uppercase px-2 py-0.5 bg-[#FAF5EA] text-[#292017] border border-[#D7C5A6] rounded">
                            Reading
                          </span>
                          <div className="flex text-[#A47C4E]">
                            {"★".repeat(5)}
                          </div>
                        </div>
                        <h4 className="font-serif text-xl font-bold text-[#292017] mb-1">Frankenstein</h4>
                        <p className="text-xs italic text-[#5C4533] mb-3">Mary Wollstonecraft Shelley (1818)</p>
                        <blockquote className="font-serif italic text-xs text-[#292017] border-l-2 border-[#A47C4E] pl-3 py-1 mb-4 leading-relaxed bg-[#FAF5EA]/50 rounded-r">
                          &ldquo;Beware; for I am fearless, and therefore powerful.&rdquo;
                        </blockquote>
                      </div>
                      <div>
                        {showCuratorDoodles && (
                          <p className="font-handwriting text-sm text-[#79513B] mb-2 -rotate-1">
                            ✎ page 210: chilling confrontation on the glacier
                          </p>
                        )}
                        <div className="flex justify-between text-xs text-[#5C4533] font-medium mb-1">
                          <span>Page 210 of 280</span>
                          <span>75%</span>
                        </div>
                        <div className="w-full h-1.5 bg-[#EFE7D5] rounded-full overflow-hidden">
                          <div className="h-full bg-[#A47C4E] w-3/4 rounded-full" />
                        </div>
                      </div>
                    </div>

                    {/* Book 2 */}
                    <div className="bg-[#FFFFFF] border border-[#D7C5A6] rounded-lg p-5 shadow-xs hover:shadow-md hover:border-[#A47C4E] transition-all flex flex-col justify-between relative group">
                      <div className="absolute -top-2 right-6">
                        <WashiTape color="sage" className="scale-75" />
                      </div>
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-[0.65rem] font-bold tracking-wider uppercase px-2 py-0.5 bg-[#E8F0EA] text-[#2E5540] border border-[#C5D8C9] rounded">
                            Completed
                          </span>
                          <div className="flex text-[#A47C4E]">
                            {"★".repeat(5)}
                          </div>
                        </div>
                        <h4 className="font-serif text-xl font-bold text-[#292017] mb-1">Walden</h4>
                        <p className="text-xs italic text-[#5C4533] mb-3">Henry David Thoreau (1854)</p>
                        <blockquote className="font-serif italic text-xs text-[#292017] border-l-2 border-[#2E5540] pl-3 py-1 mb-4 leading-relaxed bg-[#FAF5EA]/50 rounded-r">
                          &ldquo;I went to the woods because I wished to live deliberately.&rdquo;
                        </blockquote>
                      </div>
                      <div>
                        {showCuratorDoodles && (
                          <p className="font-handwriting text-sm text-[#2E5540] mb-2 rotate-1">
                            ✦ reread every autumn by the window
                          </p>
                        )}
                        <div className="flex justify-between text-xs text-[#5C4533] font-medium mb-1">
                          <span>352 pages completed</span>
                          <span>100%</span>
                        </div>
                        <div className="w-full h-1.5 bg-[#EFE7D5] rounded-full overflow-hidden">
                          <div className="h-full bg-[#2E5540] w-full rounded-full" />
                        </div>
                      </div>
                    </div>

                    {/* Book 3 */}
                    <div className="bg-[#FFFFFF] border border-[#D7C5A6] rounded-lg p-5 shadow-xs hover:shadow-md hover:border-[#A47C4E] transition-all flex flex-col justify-between relative group">
                      <div className="absolute -top-2 right-6">
                        <WashiTape color="rose" className="scale-75" />
                      </div>
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-[0.65rem] font-bold tracking-wider uppercase px-2 py-0.5 bg-[#FAF5EA] text-[#292017] border border-[#D7C5A6] rounded">
                            Queued
                          </span>
                          <div className="flex text-[#5C4533]/40">
                            {"★".repeat(5)}
                          </div>
                        </div>
                        <h4 className="font-serif text-xl font-bold text-[#292017] mb-1">Dracula</h4>
                        <p className="text-xs italic text-[#5C4533] mb-3">Bram Stoker (1897)</p>
                        <blockquote className="font-serif italic text-xs text-[#292017] border-l-2 border-[#783D3D] pl-3 py-1 mb-4 leading-relaxed bg-[#FAF5EA]/50 rounded-r">
                          &ldquo;We learn from failure, not from success!&rdquo;
                        </blockquote>
                      </div>
                      <div>
                        {showCuratorDoodles && (
                          <p className="font-handwriting text-sm text-[#783D3D] mb-2 -rotate-1">
                            ✎ saved for a stormy October evening
                          </p>
                        )}
                        <div className="flex justify-between text-xs text-[#5C4533] font-medium mb-1">
                          <span>Unread</span>
                          <span>0%</span>
                        </div>
                        <div className="w-full h-1.5 bg-[#EFE7D5] rounded-full overflow-hidden">
                          <div className="h-full bg-[#A47C4E] w-0 rounded-full" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* 2. Cinema Experience */}
              {activeTab === "cinema" && (
                <div className="space-y-6 animate-fadeIn">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-[#E8E0D0]">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-serif text-2xl font-bold text-[#292017]">The Theatrical Cinema Archive</h3>
                        {showCuratorDoodles && (
                          <span className="font-handwriting text-sm px-2 py-0.5 rounded bg-[#FDF5E6] border border-[#DECFB3] text-[#783D3D]">
                            18 master prints watched
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#5C4533]">Preserve cinema classics, director notes, dialogue quotes, and format records.</p>
                    </div>
                    <Link
                      href="/cinema"
                      className="inline-flex items-center gap-1.5 text-xs uppercase font-bold tracking-wider text-[#783D3D] hover:text-[#292017] transition-colors"
                    >
                      <span>Open Cinema in App</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Movie 1 */}
                    <div className="bg-[#FFFFFF] border border-[#D7C5A6] rounded-lg p-5 shadow-xs hover:shadow-md hover:border-[#783D3D] transition-all flex flex-col justify-between relative group">
                      <div className="absolute -top-2 right-6">
                        <WashiTape color="amber" className="scale-75" />
                      </div>
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-[0.65rem] font-bold tracking-wider uppercase px-2 py-0.5 bg-[#E8F0EA] text-[#2E5540] border border-[#C5D8C9] rounded">
                            Watched
                          </span>
                          <span className="text-xs text-[#5C4533] font-serif">169 min</span>
                        </div>
                        <h4 className="font-serif text-xl font-bold text-[#292017] mb-1">Interstellar</h4>
                        <p className="text-xs italic text-[#5C4533] mb-3">Dir. Christopher Nolan (2014)</p>
                        <blockquote className="font-serif italic text-xs text-[#292017] border-l-2 border-[#783D3D] pl-3 py-1 mb-4 leading-relaxed bg-[#FAF5EA]/50 rounded-r">
                          &ldquo;Mankind was born on Earth. It was never meant to die here.&rdquo;
                        </blockquote>
                        {showCuratorDoodles && (
                          <p className="font-handwriting text-sm text-[#783D3D] mb-3 -rotate-1">
                            ✦ soundtrack by Zimmer still plays in my head
                          </p>
                        )}
                      </div>
                      <div className="pt-3 border-t border-[#E8E0D0] flex justify-between items-center text-xs text-[#A47C4E]">
                        <span>70mm IMAX Screening</span>
                        <span>★★★★★</span>
                      </div>
                    </div>

                    {/* Movie 2 */}
                    <div className="bg-[#FFFFFF] border border-[#D7C5A6] rounded-lg p-5 shadow-xs hover:shadow-md hover:border-[#783D3D] transition-all flex flex-col justify-between relative group">
                      <div className="absolute -top-2 right-6">
                        <WashiTape color="cream" className="scale-75" />
                      </div>
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-[0.65rem] font-bold tracking-wider uppercase px-2 py-0.5 bg-[#E8F0EA] text-[#2E5540] border border-[#C5D8C9] rounded">
                            Watched
                          </span>
                          <span className="text-xs text-[#5C4533] font-serif">94 min</span>
                        </div>
                        <h4 className="font-serif text-xl font-bold text-[#292017] mb-1">Nosferatu</h4>
                        <p className="text-xs italic text-[#5C4533] mb-3">Dir. F.W. Murnau (1922)</p>
                        <blockquote className="font-serif italic text-xs text-[#292017] border-l-2 border-[#292017] pl-3 py-1 mb-4 leading-relaxed bg-[#FAF5EA]/50 rounded-r">
                          German Expressionist landmark with haunting shadow play and organ score.
                        </blockquote>
                        {showCuratorDoodles && (
                          <p className="font-handwriting text-sm text-[#5C4533] mb-3 rotate-1">
                            ✎ that creeping staircase shadow shot!
                          </p>
                        )}
                      </div>
                      <div className="pt-3 border-t border-[#E8E0D0] flex justify-between items-center text-xs text-[#A47C4E]">
                        <span>Restored 35mm Master</span>
                        <span>★★★★★</span>
                      </div>
                    </div>

                    {/* Movie 3 */}
                    <div className="bg-[#FFFFFF] border border-[#D7C5A6] rounded-lg p-5 shadow-xs hover:shadow-md hover:border-[#783D3D] transition-all flex flex-col justify-between relative group">
                      <div className="absolute -top-2 right-6">
                        <WashiTape color="sage" className="scale-75" />
                      </div>
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-[0.65rem] font-bold tracking-wider uppercase px-2 py-0.5 bg-[#FAF5EA] text-[#292017] border border-[#D7C5A6] rounded">
                            Queued
                          </span>
                          <span className="text-xs text-[#5C4533] font-serif">117 min</span>
                        </div>
                        <h4 className="font-serif text-xl font-bold text-[#292017] mb-1">Blade Runner</h4>
                        <p className="text-xs italic text-[#5C4533] mb-3">Dir. Ridley Scott (1982)</p>
                        <blockquote className="font-serif italic text-xs text-[#292017] border-l-2 border-[#A47C4E] pl-3 py-1 mb-4 leading-relaxed bg-[#FAF5EA]/50 rounded-r">
                          &ldquo;All those moments will be lost in time, like tears in rain.&rdquo;
                        </blockquote>
                        {showCuratorDoodles && (
                          <p className="font-handwriting text-sm text-[#A47C4E] mb-3 -rotate-1">
                            ✦ Vangelis synthesizer masterpiece
                          </p>
                        )}
                      </div>
                      <div className="pt-3 border-t border-[#E8E0D0] flex justify-between items-center text-xs text-[#A47C4E]">
                        <span>Final Cut Edition</span>
                        <span>★★★★★</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* 3. The Journal Experience */}
              {activeTab === "journal" && (
                <div className="space-y-6 animate-fadeIn">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-[#E8E0D0]">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-serif text-2xl font-bold text-[#292017]">The Philosophical Journal</h3>
                        {showCuratorDoodles && (
                          <span className="font-handwriting text-sm px-2 py-0.5 rounded bg-[#FDF5E6] border border-[#DECFB3] text-[#79513B]">
                            written by candlelight
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#5C4533]">Personal reflections, reading diaries, and contemplative thoughts connected to your media.</p>
                    </div>
                    <Link
                      href="/journal"
                      className="inline-flex items-center gap-1.5 text-xs uppercase font-bold tracking-wider text-[#79513B] hover:text-[#292017] transition-colors"
                    >
                      <span>Open Journal in App</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Journal Entry 1 */}
                    <div className="bg-[#FFFFFF] border border-[#D7C5A6] rounded-lg p-6 shadow-xs hover:border-[#79513B] transition-all flex flex-col justify-between relative overflow-hidden">
                      <div className="absolute top-2 right-4">
                        <WashiTape color="amber" className="scale-75" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 text-[0.65rem] text-[#5C4533] uppercase tracking-widest font-semibold mb-2">
                          <Clock className="w-3.5 h-3.5 text-[#A47C4E]" />
                          <span>Autumn &middot; Evening Reflection</span>
                        </div>
                        <h4 className="font-serif text-xl font-bold text-[#292017] mb-2">
                          On Silence and Deliberate Living
                        </h4>
                        <p className="text-xs italic text-[#A47C4E] font-medium mb-3">Linked Work: Walden (1854)</p>
                        <p className="text-xs text-[#292017]/90 leading-relaxed font-sans mb-4">
                          Reading chapter three by the window while rain tapped against the glass. Thoreau asks what we truly need to live well. The answer is simpler than the modern world would have us believe: time, clean thought, and quiet attention.
                        </p>
                        {showCuratorDoodles && (
                          <div className="p-2.5 rounded bg-[#FFFDF5] border border-dashed border-[#DECFB3] mb-3">
                            <span className="font-handwriting text-base text-[#79513B]">
                              “Simplify, simplify. We need so much less noise.”
                            </span>
                          </div>
                        )}
                      </div>
                      <div className="pt-3 border-t border-[#E8E0D0] flex justify-between items-center text-[0.7rem] text-[#5C4533]">
                        <span className="font-mono">Oct 24, 2026</span>
                        <span className="px-2 py-0.5 bg-[#FAF5EA] rounded text-[0.65rem] font-medium">Solitude</span>
                      </div>
                    </div>

                    {/* Journal Entry 2 */}
                    <div className="bg-[#FFFFFF] border border-[#D7C5A6] rounded-lg p-6 shadow-xs hover:border-[#79513B] transition-all flex flex-col justify-between relative overflow-hidden">
                      <div className="absolute top-2 right-4">
                        <WashiTape color="sage" className="scale-75" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 text-[0.65rem] text-[#5C4533] uppercase tracking-widest font-semibold mb-2">
                          <Clock className="w-3.5 h-3.5 text-[#A47C4E]" />
                          <span>Late Night &middot; Cinema Memory</span>
                        </div>
                        <h4 className="font-serif text-xl font-bold text-[#292017] mb-2">
                          The Projection Booth and Nostalgia
                        </h4>
                        <p className="text-xs italic text-[#A47C4E] font-medium mb-3">Linked Work: Cinema Paradiso (1988)</p>
                        <p className="text-xs text-[#292017]/90 leading-relaxed font-sans mb-4">
                          Morricone&apos;s love theme at the finale. The reel of censored kisses preserved for decades. A reminder that art is not consumed—it is lived alongside our own growing up.
                        </p>
                        {showCuratorDoodles && (
                          <div className="p-2.5 rounded bg-[#FFFDF5] border border-dashed border-[#DECFB3] mb-3">
                            <span className="font-handwriting text-base text-[#79513B]">
                              “Movies are the dreams we borrow when our own are resting.”
                            </span>
                          </div>
                        )}
                      </div>
                      <div className="pt-3 border-t border-[#E8E0D0] flex justify-between items-center text-[0.7rem] text-[#5C4533]">
                        <span className="font-mono">Nov 12, 2026</span>
                        <span className="px-2 py-0.5 bg-[#FAF5EA] rounded text-[0.65rem] font-medium">Film History</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* 4. Memories & Scrapbook Experience */}
              {activeTab === "memories" && (
                <div className="space-y-6 animate-fadeIn">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-[#E8E0D0]">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-serif text-2xl font-bold text-[#292017]">Memories & Photograph Scrapbook</h3>
                        {showCuratorDoodles && (
                          <span className="font-handwriting text-sm px-2 py-0.5 rounded bg-[#FDF5E6] border border-[#DECFB3] text-[#A47C4E]">
                            lossless photo keepsake
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#5C4533]">Attach photos, theater ticket stubs, and scene memories preserved losslessly in local storage.</p>
                    </div>
                    <Link
                      href="/memories"
                      className="inline-flex items-center gap-1.5 text-xs uppercase font-bold tracking-wider text-[#A47C4E] hover:text-[#292017] transition-colors"
                    >
                      <span>Open Memories in App</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Memory 1 */}
                    <div
                      onClick={() =>
                        setSelectedPhoto({
                          title: "The Docking Scene",
                          caption: "From Interstellar (2014)",
                          quote: "“It's not possible. No, it's necessary.” Tense theater moment with Zimmer's roaring organs.",
                          meta: "02:08:45 &middot; IMAX Screening",
                          gradient: "from-[#1A1412] to-[#292017]",
                          emoji: "🚀",
                          handwrittenNote: "Gripped the armrest so hard my knuckles were white!",
                        })
                      }
                      className="cursor-pointer bg-[#FFFFFF] border border-[#D7C5A6] p-4 pb-5 rounded-lg shadow-sm hover:shadow-lg hover:-translate-y-1 hover:border-[#A47C4E] transition-all rotate-[-0.8deg] hover:rotate-0 relative"
                    >
                      <div className="absolute -top-2.5 left-1/2 -translate-x-1/2">
                        <WashiTape color="amber" className="-rotate-1" />
                      </div>
                      <div className="w-full aspect-4/3 bg-gradient-to-br from-[#1A1412] to-[#292017] rounded mb-3 flex items-center justify-center text-4xl shadow-inner mt-1">
                        🚀
                      </div>
                      <h4 className="font-serif text-lg font-bold text-[#292017] mb-0.5">The Docking Scene</h4>
                      <p className="text-xs italic text-[#5C4533] mb-2">From Interstellar (2014)</p>
                      <p className="text-xs text-[#292017]/90 line-clamp-2 mb-3">
                        &ldquo;It&apos;s not possible. No, it&apos;s necessary.&rdquo; Tense theater moment with Zimmer&apos;s roaring organs.
                      </p>
                      {showCuratorDoodles && (
                        <p className="font-handwriting text-sm text-[#783D3D] mb-2 -rotate-1">
                          ✎ IMAX midnight premiere
                        </p>
                      )}
                      <div className="pt-2 border-t border-dashed border-[#E8E0D0] flex justify-between text-[0.65rem] text-[#A47C4E] uppercase font-bold tracking-wider">
                        <span>02:08:45</span>
                        <span>IMAX Screening</span>
                      </div>
                    </div>

                    {/* Memory 2 */}
                    <div
                      onClick={() =>
                        setSelectedPhoto({
                          title: "Reading by the Lake",
                          caption: "From Walden (1854)",
                          quote: "Early autumn sunrise with black tea. Page 112 marked with dried maple leaf.",
                          meta: "Page 112 &middot; Autumn Morning",
                          gradient: "from-[#2E5540] to-[#1E3A2B]",
                          emoji: "🌲",
                          handwrittenNote: "The dried maple leaf is still pressed between pages 112 and 113.",
                        })
                      }
                      className="cursor-pointer bg-[#FFFFFF] border border-[#D7C5A6] p-4 pb-5 rounded-lg shadow-sm hover:shadow-lg hover:-translate-y-1 hover:border-[#A47C4E] transition-all rotate-[0.9deg] hover:rotate-0 relative"
                    >
                      <div className="absolute -top-2.5 left-1/2 -translate-x-1/2">
                        <WashiTape color="sage" className="rotate-2" />
                      </div>
                      <div className="w-full aspect-4/3 bg-gradient-to-br from-[#2E5540] to-[#1E3A2B] rounded mb-3 flex items-center justify-center text-4xl shadow-inner mt-1">
                        🌲
                      </div>
                      <h4 className="font-serif text-lg font-bold text-[#292017] mb-0.5">Reading by the Lake</h4>
                      <p className="text-xs italic text-[#5C4533] mb-2">From Walden (1854)</p>
                      <p className="text-xs text-[#292017]/90 line-clamp-2 mb-3">
                        Early autumn sunrise with black tea. Page 112 marked with dried maple leaf.
                      </p>
                      {showCuratorDoodles && (
                        <p className="font-handwriting text-sm text-[#2E5540] mb-2 rotate-1">
                          ✎ misty sunrise, hot black tea
                        </p>
                      )}
                      <div className="pt-2 border-t border-dashed border-[#E8E0D0] flex justify-between text-[0.65rem] text-[#A47C4E] uppercase font-bold tracking-wider">
                        <span>Page 112</span>
                        <span>Autumn Morning</span>
                      </div>
                    </div>

                    {/* Memory 3 */}
                    <div
                      onClick={() =>
                        setSelectedPhoto({
                          title: "Preserved Ticket Stub",
                          caption: "From Nosferatu (1922)",
                          quote: "Original 1922 retrospective screening at the Heritage Film Guild.",
                          meta: "Orchestra Row G &middot; 35mm Print",
                          gradient: "from-[#783D3D] to-[#4A1A1A]",
                          emoji: "🎟️",
                          handwrittenNote: "Live pipe organ accompaniment — the floor shook during the voyage.",
                        })
                      }
                      className="cursor-pointer bg-[#FFFFFF] border border-[#D7C5A6] p-4 pb-5 rounded-lg shadow-sm hover:shadow-lg hover:-translate-y-1 hover:border-[#A47C4E] transition-all rotate-[-0.7deg] hover:rotate-0 relative"
                    >
                      <div className="absolute -top-2.5 left-1/2 -translate-x-1/2">
                        <WashiTape color="rose" className="-rotate-2" />
                      </div>
                      <div className="w-full aspect-4/3 bg-gradient-to-br from-[#783D3D] to-[#4A1A1A] rounded mb-3 flex items-center justify-center text-4xl shadow-inner mt-1">
                        🎟️
                      </div>
                      <h4 className="font-serif text-lg font-bold text-[#292017] mb-0.5">Preserved Ticket Stub</h4>
                      <p className="text-xs italic text-[#5C4533] mb-2">From Nosferatu (1922)</p>
                      <p className="text-xs text-[#292017]/90 line-clamp-2 mb-3">
                        Original 1922 retrospective screening at the Heritage Film Guild.
                      </p>
                      {showCuratorDoodles && (
                        <p className="font-handwriting text-sm text-[#783D3D] mb-2 -rotate-1">
                          ✎ live pipe organ accompaniment
                        </p>
                      )}
                      <div className="pt-2 border-t border-dashed border-[#E8E0D0] flex justify-between text-[0.65rem] text-[#A47C4E] uppercase font-bold tracking-wider">
                        <span>Orchestra Row G</span>
                        <span>35mm Print</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* 5. Progress Tower Experience */}
              {activeTab === "tower" && (
                <div className="space-y-6 animate-fadeIn">
                  <div className="text-center max-w-xl mx-auto mb-4">
                    <div className="flex items-center justify-center gap-2">
                      <h3 className="font-serif text-2xl font-bold text-[#292017] mb-1">The Architectural Progress Tower</h3>
                      {showCuratorDoodles && (
                        <span className="font-handwriting text-base text-[#B85D3B]">
                          🧱 stack every finished curiosity
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#5C4533]">
                      Every finished book and movie stacks into your visual progress spire. Complete another curiosity below to watch it rise!
                    </p>
                  </div>

                  <div className="max-w-md mx-auto bg-[#FFFFFF] border border-[#D7C5A6] rounded-xl p-6 shadow-sm relative">
                    {showCuratorDoodles && (
                      <div className="absolute -top-3 right-4">
                        <WashiTape color="amber" />
                      </div>
                    )}
                    {/* Vertical Tower Stack */}
                    <div className="flex flex-col-reverse gap-1.5 min-h-[260px] p-4 bg-[#FAF7F2] border border-[#E8E0D0] rounded-lg mb-5 justify-start">
                      {towerStack.map((item, idx) => (
                        <div
                          key={idx}
                          className={`p-2.5 px-3.5 rounded text-xs font-semibold flex items-center justify-between text-[#FAF7F2] animate-slideUp shadow-xs ${
                            item.type === "book"
                              ? "bg-[#1D2A44] border-l-4 border-[#A47C4E]"
                              : "bg-[#783D3D] border-l-4 border-[#C5A059]"
                          }`}
                        >
                          <span className="truncate pr-2 font-serif">{item.title}</span>
                          <span className="text-[0.65rem] opacity-90 whitespace-nowrap uppercase tracking-wider">{item.meta}</span>
                        </div>
                      ))}
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <button
                        onClick={handleAddTowerBlock}
                        className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-[#A47C4E] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#8C663C] transition-colors shadow-xs"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Complete Another Curiosity</span>
                      </button>

                      <Link
                        href="/tower"
                        className="px-4 py-2.5 rounded-md bg-[#FFFFFF] border border-[#D7C5A6] text-[#292017] text-xs font-semibold uppercase tracking-wider hover:bg-[#FAF7F2] transition-colors"
                      >
                        View in App
                      </Link>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4 — Universal Quick Capture Demonstration */}
      <section id="capture" className="py-20 bg-[#FAF7F2] border-b border-[#E8E0D0] relative">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs uppercase tracking-[0.25em] font-bold text-[#A47C4E] block mb-2">
              02 &middot; Instant Ingestion & Provenance
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#292017] mb-3">
              Universal Quick Capture
            </h2>
            <div className="w-28 mx-auto text-[#B85D3B] -mt-1 mb-3">
              <DoodleUnderline />
            </div>
            <p className="text-xs sm:text-sm text-[#5C4533] leading-relaxed">
              Demonstrating URL capture from YouTube, Google Books, Google Search queries, and shortener redirects with server-side SSRF validation.
            </p>
          </div>

          <div className="bg-[#FFFFFF] border-2 border-[#D7C5A6] rounded-xl p-6 sm:p-8 shadow-[0_4px_24px_rgba(40,25,10,0.05)] relative">
            {/* Handwritten guide note */}
            {showCuratorDoodles && (
              <div className="flex items-center justify-between mb-3 text-[#79513B]">
                <div className="inline-flex items-center gap-1.5 font-handwriting text-lg">
                  <span>✎ paste any link from around the web</span>
                  <DoodleSparkle className="text-[#B85D3B]" />
                </div>
                <span className="font-handwriting text-sm text-[#2E5540] hidden sm:inline">
                  ✓ verified SSRF safe
                </span>
              </div>
            )}

            {/* URL Input Form */}
            <div className="flex flex-col sm:flex-row gap-2 mb-3">
              <div className="relative flex-1">
                <LinkIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#5C4533]/60" />
                <input
                  type="url"
                  value={simUrl}
                  onChange={(e) => setSimUrl(e.target.value)}
                  placeholder="Paste a URL here..."
                  className="w-full pl-9 pr-3 py-2.5 text-xs font-mono bg-[#FAF7F2] border border-[#D7C5A6] rounded-md text-[#292017] focus:outline-none focus:border-[#A47C4E]"
                />
              </div>
              <button
                onClick={() => handleSimulateUrl(simUrl)}
                className="px-6 py-2.5 bg-[#292017] text-[#FAF7F2] text-xs font-semibold uppercase tracking-wider rounded-md hover:bg-[#3E3023] transition-colors shadow-xs"
              >
                Resolve
              </button>
            </div>

            {/* Interactive Sample Pills */}
            <div className="mb-6">
              <span className="text-[0.65rem] uppercase tracking-wider text-[#5C4533] font-bold block mb-2">
                Click a sample link to simulate:
              </span>
              <div className="flex flex-wrap gap-1.5">
                <button
                  onClick={() => handleSimulateUrl("https://www.youtube.com/watch?v=aqz-KE-bpKQ")}
                  className="text-[0.7rem] px-3 py-1 bg-[#FAF7F2] border border-[#D7C5A6] rounded-full text-[#292017] hover:bg-[#A47C4E] hover:text-white transition-colors"
                >
                  🎬 YouTube
                </button>
                <button
                  onClick={() => handleSimulateUrl("https://books.google.com/books?id=Frankenstein")}
                  className="text-[0.7rem] px-3 py-1 bg-[#FAF7F2] border border-[#D7C5A6] rounded-full text-[#292017] hover:bg-[#A47C4E] hover:text-white transition-colors"
                >
                  📖 Google Books
                </button>
                <button
                  onClick={() => handleSimulateUrl("https://share.google/ed1Ow7IQ4Z5PwkEtX")}
                  className="text-[0.7rem] px-3 py-1 bg-[#FAF7F2] border border-[#D7C5A6] rounded-full text-[#292017] hover:bg-[#A47C4E] hover:text-white transition-colors"
                >
                  🔗 share.google Redirect
                </button>
                <button
                  onClick={() => handleSimulateUrl("https://www.google.com/search?q=saaho")}
                  className="text-[0.7rem] px-3 py-1 bg-[#FAF7F2] border border-[#D7C5A6] rounded-full text-[#292017] hover:bg-[#A47C4E] hover:text-white transition-colors"
                >
                  🔍 Search (q=saaho)
                </button>
                <button
                  onClick={() => handleSimulateUrl("https://www.imdb.com/title/tt0083658/")}
                  className="text-[0.7rem] px-3 py-1 bg-[#FAF7F2] border border-[#D7C5A6] rounded-full text-[#292017] hover:bg-[#A47C4E] hover:text-white transition-colors"
                >
                  ⭐ IMDb
                </button>
              </div>
            </div>

            {/* Result Preview Box */}
            {simResult && (
              <div className="p-4 bg-[#FAF7F2] border border-[#A47C4E]/40 rounded-lg animate-fadeIn relative">
                {showCuratorDoodles && (
                  <div className="absolute -top-3 right-4">
                    <WashiTape color="amber" className="scale-75" />
                  </div>
                )}
                <div className="flex items-center justify-between mb-2">
                  <span className={`text-[0.65rem] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${simResult.badgeColor}`}>
                    {simResult.badge}
                  </span>
                  <span className="text-[0.65rem] text-[#2E5540] font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    SSRF Checked
                  </span>
                </div>
                <h4 className="font-serif text-lg font-bold text-[#292017] mb-0.5">{simResult.title}</h4>
                <p className="text-xs text-[#5C4533] font-medium mb-2">{simResult.creator}</p>
                {simResult.provenance && (
                  <div className="p-2 mb-2 bg-[#FFFFFF] border border-[#D7C5A6] rounded text-[0.65rem] font-mono text-[#5C4533] break-all">
                    {simResult.provenance}
                  </div>
                )}
                <p className="text-[0.7rem] text-[#5C4533] italic">{simResult.note}</p>
              </div>
            )}

            <div className="mt-5 pt-4 border-t border-[#E8E0D0] flex items-center justify-between text-xs">
              <span className="text-[#5C4533]">Demonstration mode &middot; No external network requests made to animate UI</span>
              <Link
                href="/capture"
                className="font-semibold text-[#A47C4E] hover:text-[#292017] inline-flex items-center gap-1 uppercase tracking-wider text-[0.7rem]"
              >
                <span>Launch Quick Capture</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5 — Memories & Moments Showcase */}
      <section id="memories" className="py-20 bg-[#FAF7F2] border-b border-[#E8E0D0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <span className="text-xs uppercase tracking-[0.25em] font-bold text-[#A47C4E] block mb-2">
              03 &middot; Emotional Resonance & Visual Keepsakes
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold text-[#292017] mb-4">
              Preserve the Moments You Never Want to Lose
            </h2>
            <div className="w-44 mx-auto text-[#B85D3B] -mt-1 mb-3">
              <DoodleUnderline />
            </div>
            <p className="text-[#5C4533] text-sm sm:text-base leading-relaxed">
              Cinema and literature are more than data points. Preserve a film ticket, a scene screenshot, a dried flower pressed into a chapter, or the memory of who you sat beside in the dark.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Scrapbook Polaroid 1 */}
            <div
              onClick={() =>
                setSelectedPhoto({
                  title: "The Docking Scene",
                  caption: "From Interstellar (2014)",
                  quote: "“It's not possible. No, it's necessary.” Tense theater moment with Zimmer's roaring organs.",
                  meta: "02:08:45 &middot; IMAX Screening",
                  gradient: "from-[#1A1412] to-[#292017]",
                  emoji: "🚀",
                  handwrittenNote: "My favorite scene in cinema history. The soundtrack gave me chills.",
                })
              }
              className="cursor-pointer bg-[#FFFFFF] border border-[#D7C5A6] p-4 pb-5 rounded-lg shadow-sm hover:shadow-xl hover:-translate-y-1.5 hover:border-[#A47C4E] transition-all rotate-[-1deg] hover:rotate-0 relative group"
            >
              <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 z-10">
                <WashiTape color="amber" className="-rotate-1" />
              </div>
              <div className="w-full aspect-4/3 bg-gradient-to-br from-[#1A1412] to-[#292017] rounded mb-3 flex items-center justify-center text-4xl shadow-inner mt-1">
                🚀
              </div>
              <h4 className="font-serif text-lg font-bold text-[#292017] mb-0.5">The Docking Scene</h4>
              <p className="text-xs italic text-[#5C4533] mb-2">Interstellar (2014)</p>
              <p className="text-xs text-[#292017]/90 line-clamp-2 mb-3">
                &ldquo;It&apos;s not possible. No, it&apos;s necessary.&rdquo; Tense theater moment with Zimmer&apos;s roaring organs.
              </p>
              {showCuratorDoodles && (
                <p className="font-handwriting text-sm text-[#783D3D] mb-2">
                  ✎ watched with Leo on opening night
                </p>
              )}
              <div className="pt-2 border-t border-dashed border-[#E8E0D0] flex justify-between text-[0.65rem] text-[#A47C4E] uppercase font-bold tracking-wider">
                <span>02:08:45</span>
                <span>IMAX Screening</span>
              </div>
            </div>

            {/* Scrapbook Polaroid 2 */}
            <div
              onClick={() =>
                setSelectedPhoto({
                  title: "Reading by the Lake",
                  caption: "From Walden (1854)",
                  quote: "Early autumn sunrise with black tea. Page 112 marked with dried maple leaf.",
                  meta: "Page 112 &middot; Autumn Morning",
                  gradient: "from-[#2E5540] to-[#1E3A2B]",
                  emoji: "🌲",
                  handwrittenNote: "Crisp autumn air. Marked page 112 with a pressed maple leaf.",
                })
              }
              className="cursor-pointer bg-[#FFFFFF] border border-[#D7C5A6] p-4 pb-5 rounded-lg shadow-sm hover:shadow-xl hover:-translate-y-1.5 hover:border-[#A47C4E] transition-all rotate-[1.2deg] hover:rotate-0 relative group"
            >
              <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 z-10">
                <WashiTape color="sage" className="rotate-2" />
              </div>
              <div className="w-full aspect-4/3 bg-gradient-to-br from-[#2E5540] to-[#1E3A2B] rounded mb-3 flex items-center justify-center text-4xl shadow-inner mt-1">
                🌲
              </div>
              <h4 className="font-serif text-lg font-bold text-[#292017] mb-0.5">Reading by the Lake</h4>
              <p className="text-xs italic text-[#5C4533] mb-2">Walden (1854)</p>
              <p className="text-xs text-[#292017]/90 line-clamp-2 mb-3">
                Early autumn sunrise with black tea. Page 112 marked with dried maple leaf.
              </p>
              {showCuratorDoodles && (
                <p className="font-handwriting text-sm text-[#2E5540] mb-2">
                  ✎ autumn morning on the porch
                </p>
              )}
              <div className="pt-2 border-t border-dashed border-[#E8E0D0] flex justify-between text-[0.65rem] text-[#A47C4E] uppercase font-bold tracking-wider">
                <span>Page 112</span>
                <span>Autumn Morning</span>
              </div>
            </div>

            {/* Scrapbook Polaroid 3 */}
            <div
              onClick={() =>
                setSelectedPhoto({
                  title: "Preserved Ticket Stub",
                  caption: "From Nosferatu (1922)",
                  quote: "Original 1922 retrospective screening at the Heritage Film Guild.",
                  meta: "Orchestra Row G &middot; 35mm Print",
                  gradient: "from-[#783D3D] to-[#4A1A1A]",
                  emoji: "🎟️",
                  handwrittenNote: "Heritage Film Guild retrospective. The 35mm film grain was gorgeous.",
                })
              }
              className="cursor-pointer bg-[#FFFFFF] border border-[#D7C5A6] p-4 pb-5 rounded-lg shadow-sm hover:shadow-xl hover:-translate-y-1.5 hover:border-[#A47C4E] transition-all rotate-[-0.9deg] hover:rotate-0 relative group"
            >
              <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 z-10">
                <WashiTape color="rose" className="-rotate-1" />
              </div>
              <div className="w-full aspect-4/3 bg-gradient-to-br from-[#783D3D] to-[#4A1A1A] rounded mb-3 flex items-center justify-center text-4xl shadow-inner mt-1">
                🎟️
              </div>
              <h4 className="font-serif text-lg font-bold text-[#292017] mb-0.5">Preserved Ticket Stub</h4>
              <p className="text-xs italic text-[#5C4533] mb-2">Nosferatu (1922)</p>
              <p className="text-xs text-[#292017]/90 line-clamp-2 mb-3">
                Original 1922 retrospective screening at the Heritage Film Guild.
              </p>
              {showCuratorDoodles && (
                <p className="font-handwriting text-sm text-[#783D3D] mb-2">
                  ✎ orchestra row G &middot; pure magic
                </p>
              )}
              <div className="pt-2 border-t border-dashed border-[#E8E0D0] flex justify-between text-[0.65rem] text-[#A47C4E] uppercase font-bold tracking-wider">
                <span>Orchestra Row G</span>
                <span>35mm Print</span>
              </div>
            </div>

            {/* Scrapbook Polaroid 4 */}
            <div
              onClick={() =>
                setSelectedPhoto({
                  title: "The Rooftop Soliloquy",
                  caption: "From Blade Runner (1982)",
                  quote: "“I've seen things you people wouldn't believe... All those moments will be lost in time, like tears in rain.”",
                  meta: "01:47:12 &middot; Final Cut",
                  gradient: "from-[#1D2A44] to-[#121A2B]",
                  emoji: "🕊️",
                  handwrittenNote: "Rutger Hauer's greatest performance. That single white dove.",
                })
              }
              className="cursor-pointer bg-[#FFFFFF] border border-[#D7C5A6] p-4 pb-5 rounded-lg shadow-sm hover:shadow-xl hover:-translate-y-1.5 hover:border-[#A47C4E] transition-all rotate-[0.8deg] hover:rotate-0 relative group"
            >
              <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 z-10">
                <WashiTape color="cream" className="rotate-1" />
              </div>
              <div className="w-full aspect-4/3 bg-gradient-to-br from-[#1D2A44] to-[#121A2B] rounded mb-3 flex items-center justify-center text-4xl shadow-inner mt-1">
                🕊️
              </div>
              <h4 className="font-serif text-lg font-bold text-[#292017] mb-0.5">The Rooftop Soliloquy</h4>
              <p className="text-xs italic text-[#5C4533] mb-2">Blade Runner (1982)</p>
              <p className="text-xs text-[#292017]/90 line-clamp-2 mb-3">
                &ldquo;All those moments will be lost in time, like tears in rain.&rdquo; Rain, dove, and neon tears.
              </p>
              {showCuratorDoodles && (
                <p className="font-handwriting text-sm text-[#A47C4E] mb-2">
                  ✎ like tears in rain...
                </p>
              )}
              <div className="pt-2 border-t border-dashed border-[#E8E0D0] flex justify-between text-[0.65rem] text-[#A47C4E] uppercase font-bold tracking-wider">
                <span>01:47:12</span>
                <span>Final Cut</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 6 — Progress Tower Architectural Records */}
      <section id="tower" className="py-20 bg-[#FAF7F2] border-b border-[#E8E0D0] relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <span className="text-xs uppercase tracking-[0.25em] font-bold text-[#A47C4E] block mb-2">
              04 &middot; Visual Accumulation
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold text-[#292017] mb-4">
              Watch Your Intellectual Spire Grow
            </h2>
            <div className="w-36 mx-auto text-[#B85D3B] -mt-1 mb-3">
              <DoodleUnderline />
            </div>
            <p className="text-[#5C4533] text-sm sm:text-base leading-relaxed">
              Every book finished and film experienced becomes a structural brick in your architectural Progress Tower. A physical visual metaphor for a lifetime of stories.
            </p>
          </div>

          <div className="max-w-2xl mx-auto bg-[#FFFFFF] border-2 border-[#D7C5A6] rounded-xl p-8 shadow-[0_4px_24px_rgba(40,25,10,0.06)] relative">
            {showCuratorDoodles && (
              <div className="flex items-center justify-between mb-4">
                <div className="inline-flex items-center gap-2 font-handwriting text-lg text-[#79513B]">
                  <span>✎ current spire: 4 finished works & counting</span>
                </div>
                <DoodleStamp text="ARCHIVED" className="scale-75" />
              </div>
            )}

            <div className="flex flex-col-reverse gap-2 min-h-[300px] p-6 bg-[#FAF7F2] border border-[#E8E0D0] rounded-lg mb-6 justify-start">
              {towerStack.map((item, idx) => (
                <div
                  key={idx}
                  className={`p-3 px-4 rounded text-xs font-semibold flex items-center justify-between text-[#FAF7F2] animate-slideUp shadow-xs ${
                    item.type === "book"
                      ? "bg-[#1D2A44] border-l-4 border-[#A47C4E]"
                      : "bg-[#783D3D] border-l-4 border-[#C5A059]"
                  }`}
                >
                  <span className="truncate pr-3 text-sm font-serif">{item.title}</span>
                  <span className="text-[0.65rem] opacity-90 uppercase tracking-widest whitespace-nowrap">{item.meta}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <button
                onClick={handleAddTowerBlock}
                className="w-full sm:w-auto flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md bg-[#A47C4E] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#8C663C] transition-colors shadow-xs"
              >
                <Plus className="w-4 h-4" />
                <span>Complete Another Curiosity</span>
              </button>

              <Link
                href="/tower"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md bg-[#FFFFFF] border border-[#D7C5A6] text-[#292017] text-xs font-semibold uppercase tracking-wider hover:bg-[#FAF7F2] transition-colors"
              >
                <span>View Full Tower in App</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 7 — Privacy & Local-First Philosophy with Handwritten Accents */}
      <section id="philosophy" className="py-20 bg-[#FAF7F2] border-b border-[#E8E0D0] relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <span className="text-xs uppercase tracking-[0.25em] font-bold text-[#A47C4E] block mb-2">
              05 &middot; Sovereignty & Transparency
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold text-[#292017] mb-4">
              Designed for Ownership and Longevity
            </h2>
            <div className="w-40 mx-auto text-[#B85D3B] -mt-1 mb-3">
              <DoodleUnderline />
            </div>
            <p className="text-[#5C4533] text-sm sm:text-base leading-relaxed">
              CURIO is not a social network or surveillance tracking platform. Your curiosities, thoughts, and memories belong exclusively to you.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
            <div className="bg-[#FFFFFF] border border-[#D7C5A6] rounded-xl p-8 shadow-xs hover:border-[#A47C4E] transition-all relative">
              <div className="absolute -top-2.5 right-8">
                <WashiTape color="amber" className="scale-75" />
              </div>
              <div className="w-12 h-12 rounded-lg bg-[#FAF5EA] flex items-center justify-center text-[#A47C4E] mb-6">
                <Lock className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl font-bold text-[#292017] mb-3">Pure Local-First Storage</h3>
              <p className="text-xs text-[#5C4533] leading-relaxed mb-4">
                All records, journal notes, reading progress events, and photograph attachments reside strictly in your browser&apos;s IndexedDB. No external database, no hidden sync servers, no accounts required.
              </p>
              {showCuratorDoodles && (
                <p className="font-handwriting text-base text-[#79513B]">
                  ✎ stays on your machine. forever private.
                </p>
              )}
            </div>

            <div className="bg-[#FFFFFF] border border-[#D7C5A6] rounded-xl p-8 shadow-xs hover:border-[#A47C4E] transition-all relative">
              <div className="absolute -top-2.5 right-8">
                <WashiTape color="sage" className="scale-75" />
              </div>
              <div className="w-12 h-12 rounded-lg bg-[#FAF5EA] flex items-center justify-center text-[#A47C4E] mb-6">
                <Database className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl font-bold text-[#292017] mb-3">Sovereign JSON Portability</h3>
              <p className="text-xs text-[#5C4533] leading-relaxed mb-4">
                Export a validated, tamper-resistant archive of your entire cabinet at any moment. Restore atomically in any modern browser with rollback protection and foreign-key integrity guarantees.
              </p>
              {showCuratorDoodles && (
                <p className="font-handwriting text-base text-[#2E5540]">
                  ✦ one-click encrypted JSON backup
                </p>
              )}
            </div>

            <div className="bg-[#FFFFFF] border border-[#D7C5A6] rounded-xl p-8 shadow-xs hover:border-[#A47C4E] transition-all relative">
              <div className="absolute -top-2.5 right-8">
                <WashiTape color="rose" className="scale-75" />
              </div>
              <div className="w-12 h-12 rounded-lg bg-[#FAF5EA] flex items-center justify-center text-[#A47C4E] mb-6">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl font-bold text-[#292017] mb-3">Hardened SSRF Protection</h3>
              <p className="text-xs text-[#5C4533] leading-relaxed mb-4">
                When capturing links or following shortener redirects, CURIO verifies DNS records server-side, strictly preventing request forgery against private, cloud metadata, or loopback networks.
              </p>
              {showCuratorDoodles && (
                <p className="font-handwriting text-base text-[#783D3D]">
                  ✓ safe redirect following, zero leaks
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 8 — Soft Final Call to Action */}
      <section className="py-24 bg-gradient-to-b from-[#FAF7F2] to-[#F2ECE0] text-center relative overflow-hidden">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="bg-[#FFFFFF] border-2 border-[#A47C4E] rounded-2xl p-10 sm:p-14 shadow-xl relative">
            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
              <WashiTape color="amber" className="scale-110" />
            </div>

            <span className="text-xs uppercase tracking-[0.25em] font-bold text-[#A47C4E] block mb-3">
              Begin Your Collection
            </span>
            <h2 className="font-serif text-3xl sm:text-5xl font-bold text-[#292017] mb-4">
              Every story has a place.
            </h2>
            <p className="text-[#5C4533] text-sm sm:text-base max-w-xl mx-auto mb-6 leading-relaxed">
              Enter CURIO to catalog your first book, record a cinema classic, capture an online link, or preserve a personal photograph memory.
            </p>

            {showCuratorDoodles && (
              <div className="mb-8 font-handwriting text-2xl text-[#79513B] inline-flex items-center gap-2">
                <span>“Your life in stories. Quiet, private, and yours forever.”</span>
                <DoodleHeart className="text-[#B85D3B]" />
              </div>
            )}

            <div>
              <Link
                href="/app"
                className="inline-flex items-center gap-2.5 px-10 py-4 rounded-md bg-[#292017] text-[#FAF7F2] font-medium text-sm tracking-widest uppercase hover:bg-[#3E3023] transition-all shadow-md hover:shadow-xl hover:-translate-y-0.5"
              >
                <span>Enter CURIO</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 9 — Soft Editorial Footer */}
      <footer className="bg-[#292017] text-[#FAF7F2] py-12 border-t border-[#3E3023]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-8 border-b border-[#3E3023]">
            <div className="flex items-center gap-3">
              <Image
                src="/brand/curio-emblem.svg"
                alt="CURIO Emblem"
                width={32}
                height={32}
                className="w-8 h-8 opacity-90"
              />
              <div className="flex flex-col">
                <span className="font-serif text-lg font-bold tracking-[0.25em] uppercase text-[#FAF7F2]">
                  CURIO
                </span>
                <span className="text-[0.625rem] tracking-[0.2em] uppercase text-[#D7C5A6] font-medium font-sans">
                  Every story has a place
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-[#D7C5A6] font-medium tracking-wide">
              <Link href="/app" className="hover:text-[#FAF7F2] transition-colors">The Cabinet</Link>
              <Link href="/library" className="hover:text-[#FAF7F2] transition-colors">The Library</Link>
              <Link href="/cinema" className="hover:text-[#FAF7F2] transition-colors">The Cinema</Link>
              <Link href="/journal" className="hover:text-[#FAF7F2] transition-colors">The Journal</Link>
              <Link href="/memories" className="hover:text-[#FAF7F2] transition-colors">Memories</Link>
              <Link href="/tower" className="hover:text-[#FAF7F2] transition-colors">The Tower</Link>
              <Link href="/collections" className="hover:text-[#FAF7F2] transition-colors">Collections</Link>
              <Link href="/settings" className="hover:text-[#FAF7F2] transition-colors">Backup & Restore</Link>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-[#D7C5A6]/70 gap-2">
            <span>&copy; {new Date().getFullYear()} CURIO &middot; A Vintage-Inspired Local-First Personal Cabinet</span>
            <span>Zero Tracking &middot; Sovereign IndexedDB &middot; Open Portability</span>
          </div>
        </div>
      </footer>

      {/* Lightbox Modal for Memories with Handwritten Keepsake Notes */}
      {selectedPhoto && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn"
          onClick={() => setSelectedPhoto(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="bg-[#FFFFFF] border-2 border-[#D7C5A6] p-6 sm:p-8 max-w-lg w-full rounded-2xl shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelectedPhoto(null)}
              className="absolute top-4 right-4 p-1.5 text-[#5C4533] hover:text-[#292017] bg-[#FAF7F2] rounded-full"
              aria-label="Close photo preview"
            >
              <X className="w-4 h-4" />
            </button>
            <div className={`w-full aspect-4/3 bg-gradient-to-br ${selectedPhoto.gradient} rounded-lg mb-4 flex items-center justify-center text-6xl shadow-inner`}>
              {selectedPhoto.emoji}
            </div>
            <h3 className="font-serif text-2xl font-bold text-[#292017] mb-1">{selectedPhoto.title}</h3>
            <p className="text-xs italic text-[#5C4533] mb-3">{selectedPhoto.caption}</p>
            <blockquote className="font-serif italic text-sm text-[#292017] border-l-2 border-[#A47C4E] pl-3 py-1 mb-4 leading-relaxed bg-[#FAF7F2] rounded-r">
              {selectedPhoto.quote}
            </blockquote>
            {selectedPhoto.handwrittenNote && (
              <div className="mb-4 p-3 bg-[#FFFDF5] border border-dashed border-[#DECFB3] rounded-lg">
                <span className="font-handwriting text-xl text-[#79513B] block">
                  ✎ “{selectedPhoto.handwrittenNote}”
                </span>
              </div>
            )}
            <div className="pt-3 border-t border-[#E8E0D0] flex justify-between text-xs text-[#A47C4E] font-bold uppercase tracking-wider">
              <span dangerouslySetInnerHTML={{ __html: selectedPhoto.meta }} />
              <span>Full Archive Memory</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
