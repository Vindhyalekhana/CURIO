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
} from "lucide-react";

interface SampleCuriosity {
  type: "book" | "film";
  title: string;
  meta: string;
}

export function LandingPageView() {
  const [activeTab, setActiveTab] = useState<"library" | "cinema" | "journal" | "memories" | "tower">("library");
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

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
    <div className="min-h-screen bg-[#F8F5EF] text-walnut selection:bg-parchment selection:text-walnut font-sans">
      {/* SECTION 1 — Premium Editorial Navigation Bar */}
      <header className="sticky top-0 z-50 bg-[#FFFFFF]/95 backdrop-blur-md border-b border-[#E3D9C6] py-3.5 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <Image
              src="/brand/curio-emblem.svg"
              alt="CURIO Emblem"
              width={36}
              height={36}
              className="w-9 h-9 transition-transform group-hover:scale-105"
            />
            <div className="flex flex-col">
              <span className="font-serif text-xl font-bold tracking-[0.25em] text-walnut uppercase leading-none">
                CURIO
              </span>
              <span className="text-[0.625rem] tracking-[0.2em] uppercase text-mahogany/80 font-medium mt-0.5">
                Every story has a place
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-mahogany">
            <a href="#showcase" className="hover:text-walnut transition-colors">
              The Showcase
            </a>
            <a href="#capture" className="hover:text-walnut transition-colors">
              Quick Capture
            </a>
            <a href="#memories" className="hover:text-walnut transition-colors">
              Memories & Scrapbook
            </a>
            <a href="#tower" className="hover:text-walnut transition-colors">
              Progress Tower
            </a>
            <a href="#philosophy" className="hover:text-walnut transition-colors">
              Philosophy
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/app"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-walnut text-parchment font-medium text-xs sm:text-sm tracking-wider uppercase hover:bg-[#3E3023] transition-all shadow-sm hover:shadow-md"
            >
              <span>Enter CURIO</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            {/* Mobile Hamburger Button */}
            <button
              onClick={() => setIsMobileNavOpen(!isMobileNavOpen)}
              className="md:hidden p-2 rounded text-walnut hover:bg-parchment transition-colors"
              aria-label="Toggle Navigation Menu"
              aria-expanded={isMobileNavOpen}
            >
              {isMobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {isMobileNavOpen && (
          <div className="md:hidden px-4 pt-3 pb-5 bg-[#FFFFFF] border-b border-[#E3D9C6] animate-fadeIn">
            <nav className="flex flex-col gap-3 text-sm font-medium text-mahogany">
              <a
                href="#showcase"
                onClick={() => setIsMobileNavOpen(false)}
                className="py-1.5 hover:text-walnut transition-colors"
              >
                The Showcase
              </a>
              <a
                href="#capture"
                onClick={() => setIsMobileNavOpen(false)}
                className="py-1.5 hover:text-walnut transition-colors"
              >
                Quick Capture Simulator
              </a>
              <a
                href="#memories"
                onClick={() => setIsMobileNavOpen(false)}
                className="py-1.5 hover:text-walnut transition-colors"
              >
                Memories & Scrapbook
              </a>
              <a
                href="#tower"
                onClick={() => setIsMobileNavOpen(false)}
                className="py-1.5 hover:text-walnut transition-colors"
              >
                Progress Tower
              </a>
              <a
                href="#philosophy"
                onClick={() => setIsMobileNavOpen(false)}
                className="py-1.5 hover:text-walnut transition-colors"
              >
                Philosophy & Privacy
              </a>
              <div className="pt-2 border-t border-[#E3D9C6] flex flex-col gap-2">
                <Link
                  href="/app"
                  onClick={() => setIsMobileNavOpen(false)}
                  className="w-full text-center py-2.5 bg-walnut text-parchment font-medium text-xs uppercase tracking-wider rounded"
                >
                  Enter Cabinet Overview
                </Link>
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* SECTION 2 — Hero */}
      <section className="relative pt-16 pb-20 md:pt-24 md:pb-28 text-center border-b border-[#E3D9C6] overflow-hidden bg-[radial-gradient(ellipse_at_top,_rgba(241,231,211,0.7)_0%,_transparent_75%)]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-brass/30 bg-[#FFFFFF]/80 shadow-xs mb-6 text-xs uppercase tracking-[0.25em] font-semibold text-brass">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Antique Digital Sanctuary &middot; Pure Local-First</span>
          </div>

          <h1 className="font-serif text-4xl sm:text-6xl md:text-7xl font-bold text-walnut tracking-tight leading-[1.1] mb-6">
            Every story has a place.
            <span className="block text-xl sm:text-2xl md:text-3xl font-normal text-mahogany mt-3 font-serif">
              A personal digital cabinet for your books, films, and memories.
            </span>
          </h1>

          <p className="text-base sm:text-lg md:text-xl text-mahogany max-w-2xl mx-auto mb-10 leading-relaxed font-sans font-normal">
            CURIO is a private home for books, cinema classics, personal photograph scrapbooks, life reflections, and reading tower progress—preserved locally in your browser.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 mb-14">
            <Link
              href="/app"
              className="inline-flex items-center gap-2.5 px-8 py-3.5 rounded bg-walnut text-parchment font-medium text-sm tracking-widest uppercase hover:bg-[#3E3023] transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5"
            >
              <span>Enter CURIO</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <a
              href="#showcase"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded bg-[#FFFFFF] border border-[#D7C5A6] text-walnut font-medium text-sm tracking-wider uppercase hover:bg-parchment hover:border-brass transition-all shadow-xs"
            >
              <span>Explore Interactive Demo</span>
            </a>

            <Link
              href="/capture"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded bg-brass/10 border border-brass/40 text-walnut font-medium text-sm tracking-wider uppercase hover:bg-brass hover:text-white transition-all shadow-xs"
            >
              <LinkIcon className="w-4 h-4" />
              <span>Quick Capture Link</span>
            </Link>
          </div>

          {/* Value Badges */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-4xl mx-auto text-xs text-mahogany/90 font-medium uppercase tracking-wider">
            <div className="flex items-center justify-center gap-2 p-3 bg-[#FFFFFF]/60 border border-[#E3D9C6] rounded">
              <Lock className="w-4 h-4 text-brass" />
              <span>100% Local-First</span>
            </div>
            <div className="flex items-center justify-center gap-2 p-3 bg-[#FFFFFF]/60 border border-[#E3D9C6] rounded">
              <Database className="w-4 h-4 text-brass" />
              <span>Sovereign JSON</span>
            </div>
            <div className="flex items-center justify-center gap-2 p-3 bg-[#FFFFFF]/60 border border-[#E3D9C6] rounded">
              <ShieldCheck className="w-4 h-4 text-brass" />
              <span>Hardened SSRF</span>
            </div>
            <div className="flex items-center justify-center gap-2 p-3 bg-[#FFFFFF]/60 border border-[#E3D9C6] rounded">
              <Camera className="w-4 h-4 text-brass" />
              <span>Memory Scrapbook</span>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3 — Interactive Product Showcase (5 Distinct Experiences) */}
      <section id="showcase" className="py-20 bg-[#FFFFFF] border-b border-[#E3D9C6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-xs uppercase tracking-[0.25em] font-bold text-brass block mb-2">
              Five Architectural Experiences
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold text-walnut mb-4">
              Step Inside the Living Cabinet
            </h2>
            <p className="text-mahogany text-sm sm:text-base leading-relaxed">
              Explore how CURIO preserves your literary bookshelf, cinematic journeys, personal reflections, preserved memories, and vertical progress with tactile antique craftsmanship.
            </p>
          </div>

          {/* Showcase Sandbox Frame */}
          <div className="bg-[#F8F5EF] border-2 border-[#D7C5A6] rounded-lg shadow-xl overflow-hidden">
            {/* Tab Navigation */}
            <div className="flex border-b border-[#E3D9C6] bg-parchment/40 overflow-x-auto scrollbar-none">
              <button
                onClick={() => setActiveTab("library")}
                className={`flex items-center gap-2.5 px-6 py-4 text-sm font-semibold whitespace-nowrap transition-all border-b-2 ${
                  activeTab === "library"
                    ? "bg-[#FFFFFF] text-walnut border-brass shadow-xs"
                    : "text-mahogany border-transparent hover:text-walnut"
                }`}
              >
                <BookOpen className="w-4 h-4 text-brass" />
                <span>The Library</span>
              </button>

              <button
                onClick={() => setActiveTab("cinema")}
                className={`flex items-center gap-2.5 px-6 py-4 text-sm font-semibold whitespace-nowrap transition-all border-b-2 ${
                  activeTab === "cinema"
                    ? "bg-[#FFFFFF] text-walnut border-brass shadow-xs"
                    : "text-mahogany border-transparent hover:text-walnut"
                }`}
              >
                <Film className="w-4 h-4 text-burgundy" />
                <span>The Cinema</span>
              </button>

              <button
                onClick={() => setActiveTab("journal")}
                className={`flex items-center gap-2.5 px-6 py-4 text-sm font-semibold whitespace-nowrap transition-all border-b-2 ${
                  activeTab === "journal"
                    ? "bg-[#FFFFFF] text-walnut border-brass shadow-xs"
                    : "text-mahogany border-transparent hover:text-walnut"
                }`}
              >
                <Bookmark className="w-4 h-4 text-[#79513B]" />
                <span>The Journal</span>
              </button>

              <button
                onClick={() => setActiveTab("memories")}
                className={`flex items-center gap-2.5 px-6 py-4 text-sm font-semibold whitespace-nowrap transition-all border-b-2 ${
                  activeTab === "memories"
                    ? "bg-[#FFFFFF] text-walnut border-brass shadow-xs"
                    : "text-mahogany border-transparent hover:text-walnut"
                }`}
              >
                <Camera className="w-4 h-4 text-mahogany" />
                <span>Memories & Scrapbook</span>
              </button>

              <button
                onClick={() => setActiveTab("tower")}
                className={`flex items-center gap-2.5 px-6 py-4 text-sm font-semibold whitespace-nowrap transition-all border-b-2 ${
                  activeTab === "tower"
                    ? "bg-[#FFFFFF] text-walnut border-brass shadow-xs"
                    : "text-mahogany border-transparent hover:text-walnut"
                }`}
              >
                <TowerControl className="w-4 h-4 text-walnut" />
                <span>The Progress Tower</span>
              </button>
            </div>

            {/* Sandbox Content Panels */}
            <div className="p-6 sm:p-10">
              {/* 1. Library Experience */}
              {activeTab === "library" && (
                <div className="space-y-6 animate-fadeIn">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-[#E3D9C6]">
                    <div>
                      <h3 className="font-serif text-2xl font-bold text-walnut">The Private Antique Bookshelf</h3>
                      <p className="text-xs text-mahogany">Personal reading log with embossed cloth bindings, page tracking, and preserved quotes.</p>
                    </div>
                    <Link
                      href="/library"
                      className="inline-flex items-center gap-1.5 text-xs uppercase font-bold tracking-wider text-brass hover:text-walnut transition-colors"
                    >
                      <span>Open Library in App</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Book 1 */}
                    <div className="bg-[#FFFFFF] border border-[#D7C5A6] rounded p-5 shadow-xs hover:shadow-md hover:border-brass transition-all flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-[0.65rem] font-bold tracking-wider uppercase px-2 py-0.5 bg-parchment text-walnut border border-[#D7C5A6] rounded">
                            Reading
                          </span>
                          <div className="flex text-brass">
                            {"★".repeat(5)}
                          </div>
                        </div>
                        <h4 className="font-serif text-xl font-bold text-walnut mb-1">Frankenstein</h4>
                        <p className="text-xs italic text-mahogany mb-3">Mary Wollstonecraft Shelley (1818)</p>
                        <blockquote className="font-serif italic text-xs text-walnut border-l-2 border-brass pl-3 py-1 mb-4 leading-relaxed bg-parchment/20">
                          &ldquo;Beware; for I am fearless, and therefore powerful.&rdquo;
                        </blockquote>
                      </div>
                      <div>
                        <div className="flex justify-between text-xs text-mahogany font-medium mb-1">
                          <span>Page 210 of 280</span>
                          <span>75%</span>
                        </div>
                        <div className="w-full h-1.5 bg-parchment rounded-full overflow-hidden">
                          <div className="h-full bg-brass w-3/4 rounded-full" />
                        </div>
                      </div>
                    </div>

                    {/* Book 2 */}
                    <div className="bg-[#FFFFFF] border border-[#D7C5A6] rounded p-5 shadow-xs hover:shadow-md hover:border-brass transition-all flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-[0.65rem] font-bold tracking-wider uppercase px-2 py-0.5 bg-[#E8F0EA] text-[#2E5540] border border-[#C5D8C9] rounded">
                            Completed
                          </span>
                          <div className="flex text-brass">
                            {"★".repeat(5)}
                          </div>
                        </div>
                        <h4 className="font-serif text-xl font-bold text-walnut mb-1">Walden</h4>
                        <p className="text-xs italic text-mahogany mb-3">Henry David Thoreau (1854)</p>
                        <blockquote className="font-serif italic text-xs text-walnut border-l-2 border-[#2E5540] pl-3 py-1 mb-4 leading-relaxed bg-parchment/20">
                          &ldquo;I went to the woods because I wished to live deliberately.&rdquo;
                        </blockquote>
                      </div>
                      <div>
                        <div className="flex justify-between text-xs text-mahogany font-medium mb-1">
                          <span>352 pages completed</span>
                          <span>100%</span>
                        </div>
                        <div className="w-full h-1.5 bg-parchment rounded-full overflow-hidden">
                          <div className="h-full bg-[#2E5540] w-full rounded-full" />
                        </div>
                      </div>
                    </div>

                    {/* Book 3 */}
                    <div className="bg-[#FFFFFF] border border-[#D7C5A6] rounded p-5 shadow-xs hover:shadow-md hover:border-brass transition-all flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-[0.65rem] font-bold tracking-wider uppercase px-2 py-0.5 bg-parchment text-walnut border border-[#D7C5A6] rounded">
                            Queued
                          </span>
                          <div className="flex text-mahogany/40">
                            {"★".repeat(5)}
                          </div>
                        </div>
                        <h4 className="font-serif text-xl font-bold text-walnut mb-1">Dracula</h4>
                        <p className="text-xs italic text-mahogany mb-3">Bram Stoker (1897)</p>
                        <blockquote className="font-serif italic text-xs text-walnut border-l-2 border-burgundy pl-3 py-1 mb-4 leading-relaxed bg-parchment/20">
                          &ldquo;We learn from failure, not from success!&rdquo;
                        </blockquote>
                      </div>
                      <div>
                        <div className="flex justify-between text-xs text-mahogany font-medium mb-1">
                          <span>Unread</span>
                          <span>0%</span>
                        </div>
                        <div className="w-full h-1.5 bg-parchment rounded-full overflow-hidden">
                          <div className="h-full bg-brass w-0 rounded-full" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* 2. Cinema Experience */}
              {activeTab === "cinema" && (
                <div className="space-y-6 animate-fadeIn">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-[#E3D9C6]">
                    <div>
                      <h3 className="font-serif text-2xl font-bold text-walnut">The Theatrical Cinema Archive</h3>
                      <p className="text-xs text-mahogany">Preserve cinema classics, director notes, dialogue quotes, and format records.</p>
                    </div>
                    <Link
                      href="/cinema"
                      className="inline-flex items-center gap-1.5 text-xs uppercase font-bold tracking-wider text-burgundy hover:text-walnut transition-colors"
                    >
                      <span>Open Cinema in App</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Movie 1 */}
                    <div className="bg-[#FFFFFF] border border-[#D7C5A6] rounded p-5 shadow-xs hover:shadow-md hover:border-burgundy transition-all flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-[0.65rem] font-bold tracking-wider uppercase px-2 py-0.5 bg-[#E8F0EA] text-[#2E5540] border border-[#C5D8C9] rounded">
                            Watched
                          </span>
                          <span className="text-xs text-mahogany font-serif">169 min</span>
                        </div>
                        <h4 className="font-serif text-xl font-bold text-walnut mb-1">Interstellar</h4>
                        <p className="text-xs italic text-mahogany mb-3">Dir. Christopher Nolan (2014)</p>
                        <blockquote className="font-serif italic text-xs text-walnut border-l-2 border-burgundy pl-3 py-1 mb-4 leading-relaxed bg-parchment/20">
                          &ldquo;Mankind was born on Earth. It was never meant to die here.&rdquo;
                        </blockquote>
                      </div>
                      <div className="pt-3 border-t border-[#E3D9C6] flex justify-between items-center text-xs text-brass">
                        <span>70mm IMAX Screening</span>
                        <span>★★★★★</span>
                      </div>
                    </div>

                    {/* Movie 2 */}
                    <div className="bg-[#FFFFFF] border border-[#D7C5A6] rounded p-5 shadow-xs hover:shadow-md hover:border-burgundy transition-all flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-[0.65rem] font-bold tracking-wider uppercase px-2 py-0.5 bg-[#E8F0EA] text-[#2E5540] border border-[#C5D8C9] rounded">
                            Watched
                          </span>
                          <span className="text-xs text-mahogany font-serif">94 min</span>
                        </div>
                        <h4 className="font-serif text-xl font-bold text-walnut mb-1">Nosferatu</h4>
                        <p className="text-xs italic text-mahogany mb-3">Dir. F.W. Murnau (1922)</p>
                        <blockquote className="font-serif italic text-xs text-walnut border-l-2 border-walnut pl-3 py-1 mb-4 leading-relaxed bg-parchment/20">
                          German Expressionist landmark with haunting shadow play and organ score.
                        </blockquote>
                      </div>
                      <div className="pt-3 border-t border-[#E3D9C6] flex justify-between items-center text-xs text-brass">
                        <span>Restored 35mm Master</span>
                        <span>★★★★★</span>
                      </div>
                    </div>

                    {/* Movie 3 */}
                    <div className="bg-[#FFFFFF] border border-[#D7C5A6] rounded p-5 shadow-xs hover:shadow-md hover:border-burgundy transition-all flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-[0.65rem] font-bold tracking-wider uppercase px-2 py-0.5 bg-parchment text-walnut border border-[#D7C5A6] rounded">
                            Queued
                          </span>
                          <span className="text-xs text-mahogany font-serif">117 min</span>
                        </div>
                        <h4 className="font-serif text-xl font-bold text-walnut mb-1">Blade Runner</h4>
                        <p className="text-xs italic text-mahogany mb-3">Dir. Ridley Scott (1982)</p>
                        <blockquote className="font-serif italic text-xs text-walnut border-l-2 border-brass pl-3 py-1 mb-4 leading-relaxed bg-parchment/20">
                          &ldquo;All those moments will be lost in time, like tears in rain.&rdquo;
                        </blockquote>
                      </div>
                      <div className="pt-3 border-t border-[#E3D9C6] flex justify-between items-center text-xs text-brass">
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
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-[#E3D9C6]">
                    <div>
                      <h3 className="font-serif text-2xl font-bold text-walnut">The Philosophical Journal</h3>
                      <p className="text-xs text-mahogany">Personal reflections, reading diaries, and contemplative thoughts connected to your media.</p>
                    </div>
                    <Link
                      href="/journal"
                      className="inline-flex items-center gap-1.5 text-xs uppercase font-bold tracking-wider text-[#79513B] hover:text-walnut transition-colors"
                    >
                      <span>Open Journal in App</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Journal Entry 1 */}
                    <div className="bg-[#FFFFFF] border border-[#D7C5A6] rounded p-6 shadow-xs hover:border-[#79513B] transition-all flex flex-col justify-between relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-16 h-16 bg-parchment/40 -rotate-45 translate-x-8 -translate-y-8" />
                      <div>
                        <div className="flex items-center gap-2 text-[0.65rem] text-mahogany uppercase tracking-widest font-semibold mb-2">
                          <Clock className="w-3.5 h-3.5 text-brass" />
                          <span>Autumn &middot; Evening Reflection</span>
                        </div>
                        <h4 className="font-serif text-xl font-bold text-walnut mb-2">
                          On Silence and Deliberate Living
                        </h4>
                        <p className="text-xs italic text-brass font-medium mb-3">Linked Work: Walden (1854)</p>
                        <p className="text-xs text-walnut/90 leading-relaxed font-sans mb-4">
                          Reading chapter three by the window while rain tapped against the glass. Thoreau asks what we truly need to live well. The answer is simpler than the modern world would have us believe: time, clean thought, and quiet attention.
                        </p>
                      </div>
                      <div className="pt-3 border-t border-[#E3D9C6] flex justify-between items-center text-[0.7rem] text-mahogany">
                        <span className="font-mono">Oct 24, 2026</span>
                        <span className="px-2 py-0.5 bg-parchment rounded text-[0.65rem] font-medium">Solitude</span>
                      </div>
                    </div>

                    {/* Journal Entry 2 */}
                    <div className="bg-[#FFFFFF] border border-[#D7C5A6] rounded p-6 shadow-xs hover:border-[#79513B] transition-all flex flex-col justify-between relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-16 h-16 bg-parchment/40 -rotate-45 translate-x-8 -translate-y-8" />
                      <div>
                        <div className="flex items-center gap-2 text-[0.65rem] text-mahogany uppercase tracking-widest font-semibold mb-2">
                          <Clock className="w-3.5 h-3.5 text-brass" />
                          <span>Late Night &middot; Cinema Memory</span>
                        </div>
                        <h4 className="font-serif text-xl font-bold text-walnut mb-2">
                          The Projection Booth and Nostalgia
                        </h4>
                        <p className="text-xs italic text-brass font-medium mb-3">Linked Work: Cinema Paradiso (1988)</p>
                        <p className="text-xs text-walnut/90 leading-relaxed font-sans mb-4">
                          Morricone&apos;s love theme at the finale. The reel of censored kisses preserved for decades. A reminder that art is not consumed—it is lived alongside our own growing up.
                        </p>
                      </div>
                      <div className="pt-3 border-t border-[#E3D9C6] flex justify-between items-center text-[0.7rem] text-mahogany">
                        <span className="font-mono">Nov 12, 2026</span>
                        <span className="px-2 py-0.5 bg-parchment rounded text-[0.65rem] font-medium">Film History</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* 4. Memories & Scrapbook Experience */}
              {activeTab === "memories" && (
                <div className="space-y-6 animate-fadeIn">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-[#E3D9C6]">
                    <div>
                      <h3 className="font-serif text-2xl font-bold text-walnut">Memories & Photograph Scrapbook</h3>
                      <p className="text-xs text-mahogany">Attach photos, theater ticket stubs, and scene memories preserved losslessly in local storage.</p>
                    </div>
                    <Link
                      href="/memories"
                      className="inline-flex items-center gap-1.5 text-xs uppercase font-bold tracking-wider text-brass hover:text-walnut transition-colors"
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
                        })
                      }
                      className="cursor-pointer bg-[#FFFFFF] border border-[#D7C5A6] p-4 pb-5 rounded shadow-sm hover:shadow-lg hover:-translate-y-1 hover:border-brass transition-all rotate-[-0.5deg] hover:rotate-0"
                    >
                      <div className="w-full aspect-4/3 bg-gradient-to-br from-[#1A1412] to-[#292017] rounded-sm mb-3 flex items-center justify-center text-4xl shadow-inner">
                        🚀
                      </div>
                      <h4 className="font-serif text-lg font-bold text-walnut mb-0.5">The Docking Scene</h4>
                      <p className="text-xs italic text-mahogany mb-2">From Interstellar (2014)</p>
                      <p className="text-xs text-walnut/90 line-clamp-2 mb-3">
                        &ldquo;It&apos;s not possible. No, it&apos;s necessary.&rdquo; Tense theater moment with Zimmer&apos;s roaring organs.
                      </p>
                      <div className="pt-2 border-t border-dashed border-[#E3D9C6] flex justify-between text-[0.65rem] text-brass uppercase font-bold tracking-wider">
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
                        })
                      }
                      className="cursor-pointer bg-[#FFFFFF] border border-[#D7C5A6] p-4 pb-5 rounded shadow-sm hover:shadow-lg hover:-translate-y-1 hover:border-brass transition-all rotate-[0.8deg] hover:rotate-0"
                    >
                      <div className="w-full aspect-4/3 bg-gradient-to-br from-[#2E5540] to-[#1E3A2B] rounded-sm mb-3 flex items-center justify-center text-4xl shadow-inner">
                        🌲
                      </div>
                      <h4 className="font-serif text-lg font-bold text-walnut mb-0.5">Reading by the Lake</h4>
                      <p className="text-xs italic text-mahogany mb-2">From Walden (1854)</p>
                      <p className="text-xs text-walnut/90 line-clamp-2 mb-3">
                        Early autumn sunrise with black tea. Page 112 marked with dried maple leaf.
                      </p>
                      <div className="pt-2 border-t border-dashed border-[#E3D9C6] flex justify-between text-[0.65rem] text-brass uppercase font-bold tracking-wider">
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
                        })
                      }
                      className="cursor-pointer bg-[#FFFFFF] border border-[#D7C5A6] p-4 pb-5 rounded shadow-sm hover:shadow-lg hover:-translate-y-1 hover:border-brass transition-all rotate-[-0.7deg] hover:rotate-0"
                    >
                      <div className="w-full aspect-4/3 bg-gradient-to-br from-[#783D3D] to-[#4A1A1A] rounded-sm mb-3 flex items-center justify-center text-4xl shadow-inner">
                        🎟️
                      </div>
                      <h4 className="font-serif text-lg font-bold text-walnut mb-0.5">Preserved Ticket Stub</h4>
                      <p className="text-xs italic text-mahogany mb-2">From Nosferatu (1922)</p>
                      <p className="text-xs text-walnut/90 line-clamp-2 mb-3">
                        Original 1922 retrospective screening at the Heritage Film Guild.
                      </p>
                      <div className="pt-2 border-t border-dashed border-[#E3D9C6] flex justify-between text-[0.65rem] text-brass uppercase font-bold tracking-wider">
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
                    <h3 className="font-serif text-2xl font-bold text-walnut mb-1">The Architectural Progress Tower</h3>
                    <p className="text-xs text-mahogany">
                      Every finished book and movie stacks into your visual progress spire. Complete another curiosity below to watch it rise!
                    </p>
                  </div>

                  <div className="max-w-md mx-auto bg-[#FFFFFF] border border-[#D7C5A6] rounded p-6 shadow-sm">
                    {/* Vertical Tower Stack */}
                    <div className="flex flex-col-reverse gap-1.5 min-h-[260px] p-4 bg-[#F8F5EF] border border-[#E3D9C6] rounded mb-5 justify-start">
                      {towerStack.map((item, idx) => (
                        <div
                          key={idx}
                          className={`p-2.5 px-3.5 rounded text-xs font-semibold flex items-center justify-between text-parchment animate-slideUp ${
                            item.type === "book"
                              ? "bg-[#1D2A44] border-l-4 border-brass"
                              : "bg-burgundy border-l-4 border-[#C5A059]"
                          }`}
                        >
                          <span className="truncate pr-2">{item.title}</span>
                          <span className="text-[0.65rem] opacity-90 whitespace-nowrap">{item.meta}</span>
                        </div>
                      ))}
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <button
                        onClick={handleAddTowerBlock}
                        className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-brass text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#8C663C] transition-colors shadow-xs"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Complete Another Curiosity</span>
                      </button>

                      <Link
                        href="/tower"
                        className="px-4 py-2.5 rounded bg-[#FFFFFF] border border-[#D7C5A6] text-walnut text-xs font-semibold uppercase tracking-wider hover:bg-parchment transition-colors"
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
      <section id="capture" className="py-20 bg-[#F8F5EF] border-b border-[#E3D9C6]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs uppercase tracking-[0.25em] font-bold text-brass block mb-2">
              Instant Ingestion & Provenance
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-walnut mb-3">
              Universal Quick Capture
            </h2>
            <p className="text-xs sm:text-sm text-mahogany leading-relaxed">
              Demonstrating URL capture from YouTube, Google Books, Google Search queries, and shortener redirects with server-side SSRF validation.
            </p>
          </div>

          <div className="bg-[#FFFFFF] border-2 border-[#D7C5A6] rounded-lg p-6 sm:p-8 shadow-md">
            {/* URL Input Form */}
            <div className="flex flex-col sm:flex-row gap-2 mb-3">
              <div className="relative flex-1">
                <LinkIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-mahogany/60" />
                <input
                  type="url"
                  value={simUrl}
                  onChange={(e) => setSimUrl(e.target.value)}
                  placeholder="Paste a URL here..."
                  className="w-full pl-9 pr-3 py-2.5 text-xs font-mono bg-[#F8F5EF] border border-[#D7C5A6] rounded text-walnut focus:outline-none focus:border-brass"
                />
              </div>
              <button
                onClick={() => handleSimulateUrl(simUrl)}
                className="px-6 py-2.5 bg-walnut text-parchment text-xs font-semibold uppercase tracking-wider rounded hover:bg-[#3E3023] transition-colors"
              >
                Resolve
              </button>
            </div>

            {/* Interactive Sample Pills */}
            <div className="mb-6">
              <span className="text-[0.65rem] uppercase tracking-wider text-mahogany/80 font-bold block mb-2">
                Click a sample link to simulate:
              </span>
              <div className="flex flex-wrap gap-1.5">
                <button
                  onClick={() => handleSimulateUrl("https://www.youtube.com/watch?v=aqz-KE-bpKQ")}
                  className="text-[0.7rem] px-2.5 py-1 bg-parchment border border-[#D7C5A6] rounded-full text-walnut hover:bg-brass hover:text-white transition-colors"
                >
                  🎬 YouTube
                </button>
                <button
                  onClick={() => handleSimulateUrl("https://books.google.com/books?id=Frankenstein")}
                  className="text-[0.7rem] px-2.5 py-1 bg-parchment border border-[#D7C5A6] rounded-full text-walnut hover:bg-brass hover:text-white transition-colors"
                >
                  📖 Google Books
                </button>
                <button
                  onClick={() => handleSimulateUrl("https://share.google/ed1Ow7IQ4Z5PwkEtX")}
                  className="text-[0.7rem] px-2.5 py-1 bg-parchment border border-[#D7C5A6] rounded-full text-walnut hover:bg-brass hover:text-white transition-colors"
                >
                  🔗 share.google Redirect
                </button>
                <button
                  onClick={() => handleSimulateUrl("https://www.google.com/search?q=saaho")}
                  className="text-[0.7rem] px-2.5 py-1 bg-parchment border border-[#D7C5A6] rounded-full text-walnut hover:bg-brass hover:text-white transition-colors"
                >
                  🔍 Search (q=saaho)
                </button>
                <button
                  onClick={() => handleSimulateUrl("https://www.imdb.com/title/tt0083658/")}
                  className="text-[0.7rem] px-2.5 py-1 bg-parchment border border-[#D7C5A6] rounded-full text-walnut hover:bg-brass hover:text-white transition-colors"
                >
                  ⭐ IMDb
                </button>
              </div>
            </div>

            {/* Result Preview Box */}
            {simResult && (
              <div className="p-4 bg-[#F8F5EF] border border-brass/50 rounded animate-fadeIn">
                <div className="flex items-center justify-between mb-2">
                  <span className={`text-[0.65rem] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${simResult.badgeColor}`}>
                    {simResult.badge}
                  </span>
                  <span className="text-[0.65rem] text-[#2E5540] font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    SSRF Checked
                  </span>
                </div>
                <h4 className="font-serif text-lg font-bold text-walnut mb-0.5">{simResult.title}</h4>
                <p className="text-xs text-mahogany font-medium mb-2">{simResult.creator}</p>
                {simResult.provenance && (
                  <div className="p-2 mb-2 bg-[#FFFFFF] border border-[#D7C5A6] rounded text-[0.65rem] font-mono text-mahogany break-all">
                    {simResult.provenance}
                  </div>
                )}
                <p className="text-[0.7rem] text-mahogany/90 italic">{simResult.note}</p>
              </div>
            )}

            <div className="mt-5 pt-4 border-t border-[#E3D9C6] flex items-center justify-between text-xs">
              <span className="text-mahogany">Demonstration mode &middot; No external network requests made to animate UI</span>
              <Link
                href="/capture"
                className="font-semibold text-brass hover:text-walnut inline-flex items-center gap-1 uppercase tracking-wider text-[0.7rem]"
              >
                <span>Launch Quick Capture</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5 — Memories & Moments Showcase */}
      <section id="memories" className="py-20 bg-[#FFFFFF] border-b border-[#E3D9C6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <span className="text-xs uppercase tracking-[0.25em] font-bold text-brass block mb-2">
              Emotional Resonance & Visual Keepsakes
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold text-walnut mb-4">
              Preserve the Moments You Never Want to Lose
            </h2>
            <p className="text-mahogany text-sm sm:text-base leading-relaxed">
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
                })
              }
              className="cursor-pointer bg-[#FFFFFF] border border-[#D7C5A6] p-4 pb-5 rounded shadow-sm hover:shadow-lg hover:-translate-y-1 hover:border-brass transition-all rotate-[-0.8deg] hover:rotate-0"
            >
              <div className="w-full aspect-4/3 bg-gradient-to-br from-[#1A1412] to-[#292017] rounded-sm mb-3 flex items-center justify-center text-4xl shadow-inner">
                🚀
              </div>
              <h4 className="font-serif text-lg font-bold text-walnut mb-0.5">The Docking Scene</h4>
              <p className="text-xs italic text-mahogany mb-2">Interstellar (2014)</p>
              <p className="text-xs text-walnut/90 line-clamp-2 mb-3">
                &ldquo;It&apos;s not possible. No, it&apos;s necessary.&rdquo; Tense theater moment with Zimmer&apos;s roaring organs.
              </p>
              <div className="pt-2 border-t border-dashed border-[#E3D9C6] flex justify-between text-[0.65rem] text-brass uppercase font-bold tracking-wider">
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
                })
              }
              className="cursor-pointer bg-[#FFFFFF] border border-[#D7C5A6] p-4 pb-5 rounded shadow-sm hover:shadow-lg hover:-translate-y-1 hover:border-brass transition-all rotate-[0.9deg] hover:rotate-0"
            >
              <div className="w-full aspect-4/3 bg-gradient-to-br from-[#2E5540] to-[#1E3A2B] rounded-sm mb-3 flex items-center justify-center text-4xl shadow-inner">
                🌲
              </div>
              <h4 className="font-serif text-lg font-bold text-walnut mb-0.5">Reading by the Lake</h4>
              <p className="text-xs italic text-mahogany mb-2">Walden (1854)</p>
              <p className="text-xs text-walnut/90 line-clamp-2 mb-3">
                Early autumn sunrise with black tea. Page 112 marked with dried maple leaf.
              </p>
              <div className="pt-2 border-t border-dashed border-[#E3D9C6] flex justify-between text-[0.65rem] text-brass uppercase font-bold tracking-wider">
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
                })
              }
              className="cursor-pointer bg-[#FFFFFF] border border-[#D7C5A6] p-4 pb-5 rounded shadow-sm hover:shadow-lg hover:-translate-y-1 hover:border-brass transition-all rotate-[-0.6deg] hover:rotate-0"
            >
              <div className="w-full aspect-4/3 bg-gradient-to-br from-[#783D3D] to-[#4A1A1A] rounded-sm mb-3 flex items-center justify-center text-4xl shadow-inner">
                🎟️
              </div>
              <h4 className="font-serif text-lg font-bold text-walnut mb-0.5">Preserved Ticket Stub</h4>
              <p className="text-xs italic text-mahogany mb-2">Nosferatu (1922)</p>
              <p className="text-xs text-walnut/90 line-clamp-2 mb-3">
                Original 1922 retrospective screening at the Heritage Film Guild.
              </p>
              <div className="pt-2 border-t border-dashed border-[#E3D9C6] flex justify-between text-[0.65rem] text-brass uppercase font-bold tracking-wider">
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
                })
              }
              className="cursor-pointer bg-[#FFFFFF] border border-[#D7C5A6] p-4 pb-5 rounded shadow-sm hover:shadow-lg hover:-translate-y-1 hover:border-brass transition-all rotate-[0.7deg] hover:rotate-0"
            >
              <div className="w-full aspect-4/3 bg-gradient-to-br from-[#1D2A44] to-[#121A2B] rounded-sm mb-3 flex items-center justify-center text-4xl shadow-inner">
                🕊️
              </div>
              <h4 className="font-serif text-lg font-bold text-walnut mb-0.5">The Rooftop Soliloquy</h4>
              <p className="text-xs italic text-mahogany mb-2">Blade Runner (1982)</p>
              <p className="text-xs text-walnut/90 line-clamp-2 mb-3">
                &ldquo;All those moments will be lost in time, like tears in rain.&rdquo; Rain, dove, and neon tears.
              </p>
              <div className="pt-2 border-t border-dashed border-[#E3D9C6] flex justify-between text-[0.65rem] text-brass uppercase font-bold tracking-wider">
                <span>01:47:12</span>
                <span>Final Cut</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 6 — Progress Tower Architectural Records */}
      <section id="tower" className="py-20 bg-[#F8F5EF] border-b border-[#E3D9C6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <span className="text-xs uppercase tracking-[0.25em] font-bold text-brass block mb-2">
              Visual Accumulation
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold text-walnut mb-4">
              Watch Your Intellectual Spire Grow
            </h2>
            <p className="text-mahogany text-sm sm:text-base leading-relaxed">
              Every book finished and film experienced becomes a structural brick in your architectural Progress Tower. A physical visual metaphor for a lifetime of stories.
            </p>
          </div>

          <div className="max-w-2xl mx-auto bg-[#FFFFFF] border-2 border-[#D7C5A6] rounded-lg p-8 shadow-md">
            <div className="flex flex-col-reverse gap-2 min-h-[300px] p-6 bg-[#F8F5EF] border border-[#E3D9C6] rounded-md mb-6 justify-start">
              {towerStack.map((item, idx) => (
                <div
                  key={idx}
                  className={`p-3 px-4 rounded text-xs font-semibold flex items-center justify-between text-parchment animate-slideUp shadow-xs ${
                    item.type === "book"
                      ? "bg-[#1D2A44] border-l-4 border-brass"
                      : "bg-burgundy border-l-4 border-[#C5A059]"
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
                className="w-full sm:w-auto flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-brass text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#8C663C] transition-colors shadow-xs"
              >
                <Plus className="w-4 h-4" />
                <span>Complete Another Curiosity</span>
              </button>

              <Link
                href="/tower"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-[#FFFFFF] border border-[#D7C5A6] text-walnut text-xs font-semibold uppercase tracking-wider hover:bg-parchment transition-colors"
              >
                <span>View Full Tower in App</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 7 — Privacy & Local-First Philosophy */}
      <section id="philosophy" className="py-20 bg-[#FFFFFF] border-b border-[#E3D9C6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <span className="text-xs uppercase tracking-[0.25em] font-bold text-brass block mb-2">
              Sovereignty & Transparency
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold text-walnut mb-4">
              Designed for Ownership and Longevity
            </h2>
            <p className="text-mahogany text-sm sm:text-base leading-relaxed">
              CURIO is not a social network or surveillance tracking platform. Your curiosities, thoughts, and memories belong exclusively to you.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-[#F8F5EF] border border-[#D7C5A6] rounded p-8 shadow-xs hover:border-brass transition-colors">
              <div className="w-12 h-12 rounded bg-parchment flex items-center justify-center text-brass mb-6">
                <Lock className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl font-bold text-walnut mb-3">Pure Local-First Storage</h3>
              <p className="text-xs text-mahogany leading-relaxed">
                All records, journal notes, reading progress events, and photograph attachments reside strictly in your browser&apos;s IndexedDB. No external database, no hidden sync servers, no accounts required.
              </p>
            </div>

            <div className="bg-[#F8F5EF] border border-[#D7C5A6] rounded p-8 shadow-xs hover:border-brass transition-colors">
              <div className="w-12 h-12 rounded bg-parchment flex items-center justify-center text-brass mb-6">
                <Database className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl font-bold text-walnut mb-3">Sovereign JSON Portability</h3>
              <p className="text-xs text-mahogany leading-relaxed">
                Export a validated, tamper-resistant archive of your entire cabinet at any moment. Restore atomically in any modern browser with rollback protection and foreign-key integrity guarantees.
              </p>
            </div>

            <div className="bg-[#F8F5EF] border border-[#D7C5A6] rounded p-8 shadow-xs hover:border-brass transition-colors">
              <div className="w-12 h-12 rounded bg-parchment flex items-center justify-center text-brass mb-6">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl font-bold text-walnut mb-3">Hardened SSRF Protection</h3>
              <p className="text-xs text-mahogany leading-relaxed">
                When capturing links or following shortener redirects, CURIO verifies DNS records server-side, strictly preventing request forgery against private, cloud metadata, or loopback networks.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 8 — Final Call to Action */}
      <section className="py-24 bg-gradient-to-b from-[#FFFFFF] to-parchment/60 text-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-[#FFFFFF] border-2 border-brass rounded-lg p-10 sm:p-14 shadow-xl">
            <span className="text-xs uppercase tracking-[0.25em] font-bold text-brass block mb-3">
              Begin Your Collection
            </span>
            <h2 className="font-serif text-3xl sm:text-5xl font-bold text-walnut mb-4">
              Every story has a place.
            </h2>
            <p className="text-mahogany text-sm sm:text-base max-w-xl mx-auto mb-8 leading-relaxed">
              Enter CURIO to catalog your first book, record a cinema classic, capture an online link, or preserve a personal photograph memory.
            </p>
            <Link
              href="/app"
              className="inline-flex items-center gap-2.5 px-10 py-4 rounded bg-walnut text-parchment font-medium text-sm tracking-widest uppercase hover:bg-[#3E3023] transition-all shadow-md hover:shadow-xl hover:-translate-y-0.5"
            >
              <span>Enter CURIO</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION 9 — Editorial Footer */}
      <footer className="bg-walnut text-parchment py-12 border-t border-[#3E3023]">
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
                <span className="font-serif text-lg font-bold tracking-[0.25em] uppercase text-parchment">
                  CURIO
                </span>
                <span className="text-[0.625rem] tracking-[0.2em] uppercase text-[#D7C5A6] font-medium">
                  Every story has a place
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-[#D7C5A6] font-medium tracking-wide">
              <Link href="/app" className="hover:text-parchment transition-colors">The Cabinet</Link>
              <Link href="/library" className="hover:text-parchment transition-colors">The Library</Link>
              <Link href="/cinema" className="hover:text-parchment transition-colors">The Cinema</Link>
              <Link href="/journal" className="hover:text-parchment transition-colors">The Journal</Link>
              <Link href="/memories" className="hover:text-parchment transition-colors">Memories</Link>
              <Link href="/tower" className="hover:text-parchment transition-colors">The Tower</Link>
              <Link href="/collections" className="hover:text-parchment transition-colors">Collections</Link>
              <Link href="/settings" className="hover:text-parchment transition-colors">Backup & Restore</Link>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-[#D7C5A6]/70 gap-2">
            <span>&copy; {new Date().getFullYear()} CURIO &middot; A Vintage-Inspired Local-First Personal Cabinet</span>
            <span>Zero Tracking &middot; Sovereign IndexedDB &middot; Open Portability</span>
          </div>
        </div>
      </footer>

      {/* Lightbox Modal for Memories */}
      {selectedPhoto && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn"
          onClick={() => setSelectedPhoto(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="bg-[#FFFFFF] border-2 border-[#D7C5A6] p-6 max-w-lg w-full rounded shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelectedPhoto(null)}
              className="absolute top-4 right-4 p-1.5 text-mahogany hover:text-walnut bg-parchment rounded-full"
              aria-label="Close photo preview"
            >
              <X className="w-4 h-4" />
            </button>
            <div className={`w-full aspect-4/3 bg-gradient-to-br ${selectedPhoto.gradient} rounded mb-4 flex items-center justify-center text-6xl shadow-inner`}>
              {selectedPhoto.emoji}
            </div>
            <h3 className="font-serif text-2xl font-bold text-walnut mb-1">{selectedPhoto.title}</h3>
            <p className="text-xs italic text-mahogany mb-3">{selectedPhoto.caption}</p>
            <blockquote className="font-serif italic text-sm text-walnut border-l-2 border-brass pl-3 py-1 mb-4 leading-relaxed bg-parchment/20">
              {selectedPhoto.quote}
            </blockquote>
            <div className="pt-3 border-t border-[#E3D9C6] flex justify-between text-xs text-brass font-bold uppercase tracking-wider">
              <span dangerouslySetInnerHTML={{ __html: selectedPhoto.meta }} />
              <span>Full Archive Memory</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
