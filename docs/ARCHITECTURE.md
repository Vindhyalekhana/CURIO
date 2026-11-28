# CURIO — System Architecture Specification

## 1. Architectural Blueprint
CURIO implements a **Local-First Architecture** with optional server-side integration proxies.

```
+-------------------------------------------------------------------------+
|                              CLIENT LAYER                               |
|                                                                         |
|  +-----------------------+   +---------------------------------------+  |
|  |     Presentation      |   |            Application Core           |  |
|  |  - Vintage Navigation |   |  - Media Repository                   |  |
|  |  - Bookshelf & Cinema |   |  - Library Repository                 |  |
|  |  - Journal & Tower    |   |  - Journal & Reflection Services      |  |
|  |  - Dashboard Overview |   |  - Backup & Export Engine             |  |
|  +-----------+-----------+   +-------------------+-------------------+  |
|              |                                   |                      |
|              v                                   v                      |
|  +-------------------------------------------------------------------+  |
|  |             Dexie.js IndexedDB Engine (Persistent Browser DB)     |  |
|  |             - MediaItems     - LibraryEntries   - Reflections     |  |
|  |             - ProgressEvents - Collections      - CollectionItems |  |
|  +-------------------------------------------------------------------+  |
+------------------------------------+------------------------------------+
                                     | Optional Network Calls
                                     v
+-------------------------------------------------------------------------+
|                        VERCEL SERVERLESS LAYER                          |
|                                                                         |
|  +----------------------+  +---------------------+  +----------------+  |
|  |  /api/ai/curator     |  | /api/metadata/books |  | /api/metadata/ |  |
|  |  (Claude Proxy)      |  | (Google Books)      |  | movies (TMDB)  |  |
|  +----------+-----------+  +----------+----------+  +-------+--------+  |
+-------------|-------------------------|---------------------|-----------+
              v                         v                     v
      Anthropic API             Google Books API           TMDB API
```

---

## 1b. Route Structure & Components (Implemented)

```
src/app/
├── page.tsx               → DashboardView (overview of all media)
├── library/page.tsx       → LibraryView (bookshelf + grid)
├── cinema/page.tsx        → CinemaView (poster gallery + tabs)
├── journal/page.tsx       → JournalView (M2 — LIVE)
├── tower/page.tsx         → TowerView (M3 — LIVE)
├── collections/page.tsx   → CollectionsView (M4 — LIVE)
└── settings/page.tsx      → Local storage controls

src/features/
├── library/components/    → MediaCard, AddMediaModal, LibraryView
├── cinema/components/     → CinemaView
├── journal/components/    → JournalView (editorial timeline, inline editor)
├── progress/components/   → TowerView (architectural header, stats), TowerVisualizer (2D strata stack)
├── collections/components/→ CollectionsView, CollectionCard, CollectionDetailView, CreateCollectionModal, AddMediaToCollectionModal
├── settings/components/   → BackupRestoreSection (JSON export, validation, restore preview)
├── backup/                → backupService.ts, schema.ts (Zod validation & referential integrity)
├── media/components/      → MediaDetailModal (with Journal Reflections & Collections panels), BookCoverFallback, BookSpine, MoviePosterFallback
└── dashboard/components/  → DashboardView

src/db/
├── database.ts            → Dexie schema (MediaItems, LibraryEntries, Reflections, ProgressEvents, Collections, CollectionItems)
└── repositories/
    ├── mediaRepository.ts       → Media CRUD + status/progress/rating/enriched queries + cascade cleanup
    ├── reflectionRepository.ts  → Reflection CRUD: create, getAll, getByEntryId, getById, update, delete
    ├── progressRepository.ts    → Completed media strata, cumulative stats, milestone unlock engine
    └── collectionRepository.ts  → Collection CRUD, membership management, duplicate prevention, enriched queries
    └── progressRepository.ts    → Tower completed media, stats aggregation, milestone thresholds
```

---

## 2. Architectural Principles & Boundaries
1. **Local-First Independence:** Every CRUD operation (books, movies, progress, journal, collections) executes completely against IndexedDB. The app remains fully functional without server connectivity.
2. **Stateless Edge Endpoints:** Serverless functions are purely stateless proxies that authenticate external services and sanitize payloads.
3. **No Persistent Disk on Serverless:** The application never writes or assumes database persistence on Vercel's ephemeral filesystem.
4. **Data Privacy:** Personal reflections and reading logs stay securely on the user's client device. Only specific search queries or mood intents are transmitted to external services upon explicit user command.
