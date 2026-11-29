# CURIO — Product Requirements Document (PRD)

## 1. Overview
- **Product Name:** CURIO
- **Tagline:** Every story has a place.
- **Type:** Single-user personal web application
- **Platform:** Responsive web application (Desktop, Tablet, Mobile)
- **Deployment:** GitHub + Vercel
- **Persistence:** Local-first IndexedDB via Dexie.js
- **Primary Objective:** Make personal media collections (books, movies, stories, and reflections) enjoyable to explore, aesthetically satisfying to collect, and effortless to maintain.

---

## 2. Core Modules & Concept
CURIO reimagines personal media tracking as a digital cabinet of curiosities combining:
1. **The Library:** Private collection of books, spines, shelves, reading progress, and publication details.
2. **The Cinema:** Vintage cinema-styled movie experience with theatrical posters and ticket stubs.
3. **The Journal:** Reflections, takeaways, memorable quotes, and personal timestamped memories.
4. **The Tower:** Visual architectural representation of completed experiences.
5. **The Curator:** Intelligent mood-based exploration and natural-language recommendations (optional Claude integration).

---

## 3. Functional Requirements (P0 Baseline)

| ID | Requirement | Priority | Status |
|---|---|---|---|
| FR-01 | Add, edit, and delete books manually | P0 | Implemented (v0.1) |
| FR-02 | Add, edit, and delete movies manually | P0 | Implemented (v0.1) |
| FR-03 | Search and filter personal media collection | P0 | Implemented (v0.1) |
| FR-04 | Track media status (Want to Read/Watch, Currently In-Progress, Completed, On Hold, Abandoned) | P0 | Implemented (v0.1) |
| FR-05 | Track numerical progress (pages, percentage, runtime minutes) | P0 | Implemented (v0.1) |
| FR-06 | Add personal reflections, notes, and quotes | P0 | Implemented (v0.3 / M2) |
| FR-07 | Display bookshelf view with vintage aesthetics | P0 | Implemented (v0.2 / M1) |
| FR-08 | Display cinema view with poster grid and tickets | P0 | Implemented (v0.2 / M1) |
| FR-09 | Local JSON backup and restore with schema validation | P0 | Implemented (v0.6 / M5) |
| FR-10 | Visual Progress Tower for completed works | P1 | Implemented (v0.4 / M3) |
| FR-11 | Curated Collections & Anthologies | P1 | Implemented (v0.5 / M4) |
| FR-12 | CSV/Goodreads/Letterboxd import | P1 | Planned (v0.6 / M5) |
| FR-13 | AI mood recommendations (server-gated Claude) | P1 | Planned (v1.0 / M6) |
| FR-14 | Natural-language semantic search | P1 | Planned (v1.0 / M6) |
| FR-15 | Reading and viewing analytics | P2 | Planned |
| FR-16 | Television show & episodic series support | P2 | Planned |
| FR-17 | Cross-media connections (book-to-film adaptations) | P2 | Planned |
| FR-18 | Quick Capture via Link & Web Share Target (YouTube, Google Books, Generic URL fallback) | P0 | Implemented (v1.1 / M7) |
| FR-19 | Memories & Moments (Binary Blob photo storage, favorite scenes, quotes, scrapbook & journal timeline) | P0 | Implemented (v1.2 / M8) |
| FR-20 | Standalone Single-File Landing Page (index.html at root, interactive demo, routed to /app) | P0 | Implemented (v1.3 / M9) |

---

## 4. Non-Functional Requirements
1. **Local-First Storage Architecture:** Full collection browsing, adding, editing, progress tracking, and reflections operate directly against client-side browser IndexedDB (Dexie.js). Initial application shell and asset loading require network access, as CURIO does not currently implement PWA service worker precaching.
2. **Zero Managed Database Dependency:** No Supabase, Firebase, Postgres, or server-side DB required for core operations.
3. **Responsive Performance:** Fast, sub-50ms query responses on typical client collections (< 10,000 items) using IndexedDB indexes.
4. **Data Portability:** User owns all data in structured JSON format with complete export/import fidelity.
5. **Aesthetic Integrity:** Modern engineering underpinning a tactile vintage editorial identity (parchment, walnut, antique brass).
