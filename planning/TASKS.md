# CURIO — Implementation Task Backlog

## Phase 1: Foundation (Current Milestone)
- [x] Inspect repository and verify environment.
- [x] Create comprehensive documentation suite (`docs/*` and `planning/*`).
- [x] Design brand identity assets (Wordmark, Emblem, Icon, Favicon in SVG).
- [x] Initialize Next.js 15+ / React 19 application with TypeScript & Tailwind CSS.
- [x] Set up typography (Cormorant Garamond, DM Sans) and vintage color tokens.
- [x] Initialize Dexie.js database schema and repository interfaces.
- [x] Build vintage responsive application shell and navigation.
- [x] Build functional dashboard with summary counters and quick-add actions.
- [x] Implement manual media creation (book/movie) with IndexedDB persistence.
- [x] Implement collection listing with status filtering and deletions.
- [x] Add automated unit tests.
- [x] Validate production build.

## Phase 2: Personal Library & Cinema Experience (Complete ✓)
- [x] Implement bookshelf view with book spine rendering and variable heights.
- [x] Implement cinema mode with theatrical poster grid and vintage ticket stubs.
- [x] Build reusable `MediaDetailModal` with inline edit, status, progress, and rating controls.
- [x] CSS-based `BookCoverFallback` and `MoviePosterFallback` for items without cover images.
- [x] `BookSpine` visual component with deterministic cloth colours.
- [x] Library view mode toggle: spines ↔ cover grid.
- [x] Full-text search, genre filter, and sort by title/added/progress (Library).
- [x] Tabbed cinema navigation: All / Now Showing / Watchlist / Archive.
- [x] Search, genre filter, and sort by rating/year/title (Cinema).
- [x] Responsive desktop + mobile navigation with active-link highlighting.
- [x] Placeholder pages for Journal (M2), Tower (M3), Collections (M4) with milestone badges.
- [x] Settings page with `navigator.storage.persist()` integration.
- [x] Extend repository: `updateMedia`, `updateStatus`, `updateProgress`, `updateRating`, `getEnrichedById`, `getByType`.
- [x] Broaden test suite: 9/9 tests passing (7 repository + 2 visual utilities).

## Phase 3: Personal Tracking & Journal (Complete ✓)
- [x] Implement The Journal for reflections, memorable quotes, and linked media entries.
- [x] `reflectionRepository` — create, getAll, getByEntryId, getById, update, delete.
- [x] `JournalView` — editorial timeline, inline editor, search, filter, link-to-media.
- [x] Journal page (`/journal`) — replaced M2 placeholder with live feature.
- [x] `MediaDetailModal` — Journal Reflections mini-panel (inline create + list + "Open Journal" link).
- [x] Header — removed "M2" upcoming badge from The Journal nav link.
- [x] `tests/unit/reflectionRepository.test.ts` — 7 reflection CRUD tests.
- [x] Playwright E2E spec (`tests/e2e/persistence.spec.ts`) — book, movie, and journal persistence.
- [x] 16/16 Vitest unit tests passing. TypeScript 0 errors. ESLint 0 warnings.

## Phase 4: Progress Tower (Complete ✓)
- [x] Create `progressRepository.ts` (`getCompletedMedia`, `getTowerStats`, `getMilestones`).
- [x] Build `TowerVisualizer.tsx` (2D CSS architectural strata, milestone plaques, bottom-up stacking).
- [x] Build `TowerView.tsx` (architectural header, cumulative stats, view switcher, ledger fallback, detail modal integration).
- [x] Update `/tower` route to render `<TowerView />`.
- [x] Remove "M3" badge from `Header.tsx`.
- [x] Unit test suite: `tests/unit/progressRepository.test.ts` (5 tests passing).
- [x] E2E test suite: `tests/e2e/progressTower.spec.ts` (3 tests passing).
- [x] Capture responsive screenshots at 390px, 768px, and 1440px.
- [x] Verify all quality gates: 21/21 Vitest tests passing, 6/6 Playwright E2E passing, build exit 0.

## Phase 5: Collections (Complete ✓)
- [x] Create `collectionRepository.ts` with complete CRUD and membership operations.
- [x] Implement duplicate prevention and enriched queries (`getAllEnriched`).
- [x] Implement cascading deletion cleanup in `mediaRepository.deleteMedia()` for `collectionItems`.
- [x] Build `CollectionsView.tsx` with search, sort, and summary statistics.
- [x] Build `CollectionCard.tsx` and `CollectionDetailView.tsx`.
- [x] Build `CreateCollectionModal.tsx` and `AddMediaToCollectionModal.tsx`.
- [x] Integrate "Curated Collections" selector into `MediaDetailModal.tsx`.
- [x] Replace placeholder in `src/app/collections/page.tsx` with live `<CollectionsView />`.
- [x] Remove "M4" badge from `Header.tsx`.
- [x] Unit test suite: `tests/unit/collectionRepository.test.ts` (7 tests passing).
- [x] E2E test suite: `tests/e2e/collections.spec.ts` (3 tests passing).
- [x] Capture responsive screenshots at 390px, 768px, and 1440px.
- [x] Verify full quality gate battery (TypeScript, ESLint, Vitest, Playwright, Next.js build).

## Phase 6: Data Portability & Backup/Restore (Complete ✓)
- [x] Create `src/types/backup.ts` with `BackupEnvelope` and validation types.
- [x] Create `src/features/backup/schema.ts` with strict Zod validation and referential integrity checks.
- [x] Create `src/features/backup/backupService.ts` for export, download, validation, and atomic transaction restore.
- [x] Build `src/features/settings/components/BackupRestoreSection.tsx` with export action, restore file picker, inspection preview, and confirmation flow.
- [x] Update `src/app/settings/page.tsx` with live data portability section.
- [x] Unit test suite: `tests/unit/backupService.test.ts` (10 tests).
- [x] E2E test suite: `tests/e2e/backupRestore.spec.ts` (4 tests).
- [x] Verify full quality gate battery.

## Phase 7: Release Hardening & Deployment Assessment (Complete ✓)
- [x] Comprehensive security and dependency audit.
- [x] Remediate Zod vulnerability (GHSA-mrhx-c7xc-m3w5) with Zod 4.6.7 upgrade and bounded input arrays.
- [x] Remediate nested PostCSS vulnerabilities with npm override.
- [x] Correct offline claims across documentation to accurately reflect local-first IndexedDB architecture.
- [x] Clean Git repository baseline and push initial commit to GitHub origin/main.

## Phase 8: M7 — Universal Link Capture (Complete ✓)
- [x] Extend Dexie schema to version 2 (add `sourceUrl`, `externalId` indexes).
- [x] Update backup schema to maintain 100% backward compatibility for Dexie v1 and v2 records.
- [x] Build metadata resolution API (`/api/metadata/resolve`) with strict SSRF guard.
- [x] Implement YouTube oEmbed provider adapter.
- [x] Implement Google Books Volumes provider adapter.
- [x] Implement generic URL fallback provider.
- [x] Build `QuickCaptureModal.tsx` with paste action, loading state, duplicate warning, and editable metadata preview.
- [x] Build dedicated `/capture` route and Web Share Target integration in `public/manifest.json`.
- [x] Add entry points in Header, Dashboard, Library, and Cinema.
- [x] Write unit & integration tests (`tests/unit/quickCapture.test.ts` — 21 tests passing).
- [x] Write Playwright E2E browser tests (`tests/e2e/quickCapture.spec.ts` — 3 tests passing).

## Phase 9: M8 — Memories & Moments (Complete ✓)
- [x] Extend Dexie schema to version 3 (`memories` and `memoryAttachments` stores).
- [x] Design durable memory model supporting photos, screenshots, scenes, passages, quotes, reflections, and moments.
- [x] Implement native binary `Blob` storage in IndexedDB (zero Base64 in database records).
- [x] Build `imageProcessor.ts` with file type validation, 10MB limit, `<canvas>` resizing to 1920px, and 400px thumbnail generation.
- [x] Build `memoryRepository.ts` with atomic transaction CRUD, multi-image attachment processing, and cascading deletion cleanup.
- [x] Build `AddMemoryModal.tsx` supporting multiple image uploads, tags, page numbers, timestamps, and quotes.
- [x] Build `MemoryCard.tsx` with dual-mode Scrapbook Polaroid cards and Chronological Journal timeline.
- [x] Build full-screen theatrical `MemoryLightbox.tsx` with keyboard navigation and curatorial notes.
- [x] Embed `MediaMemoriesSection.tsx` inside `MediaDetailModal.tsx`.
- [x] Build global `/memories` archive page (`src/app/memories/page.tsx` and `MemoriesView.tsx`) with search and multi-tag filters.
- [x] Extend Backup & Restore envelope to schema version 3 with Base64-encoded binary attachments, retaining 100% backward compatibility with legacy v1 and v2 backups.
- [x] Unit test suite: `tests/unit/memoryRepository.test.ts` (9 tests passing).

## Phase 10: M9 — CURIO Standalone Single-File Landing Page (Complete ✓)
- [x] Build self-contained `index.html` at repository root with embedded HTML, CSS, and vanilla JavaScript.
- [x] Maintain static copy at `public/landing/index.html`.
- [x] Configure Next.js URL rewrites in `next.config.ts` so `/` serves `index.html` cleanly.
- [x] Migrate application dashboard to `/app` (`src/app/app/page.tsx`) with full layout and navigation preserved.
- [x] Build interactive product demonstration: simulated bookshelf, cinema, quick link extraction, memories scrapbook, and progress tower without touching user IndexedDB.
- [x] Update navigation links in `Header.tsx` to include Overview (`/app`) and Memories (`/memories`).
- [x] Playwright E2E test suite: `tests/e2e/memoriesAndLanding.spec.ts` (4 tests passing).
