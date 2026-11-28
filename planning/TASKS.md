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

## Phase 7: Release Hardening & Deployment (M6)
- [ ] Comprehensive security and dependency audit.
- [ ] Responsive UI review and visual regression verification.
- [ ] Production Vercel deployment readiness check.
