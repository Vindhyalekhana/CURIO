# CURIO — Project Milestones

- **M0 — Foundation & Baseline Architecture (v0.1.0) [COMPLETE ✓]**
  - Project setup, complete documentation baseline, design system, SVG logos, Dexie database layer, application shell, dashboard, manual book/movie CRUD, tests, and build verification.

- **M1 — The Library & The Cinema Views (v0.2.0) [COMPLETE ✓]**
  - Bookshelf visualizer, deterministic CSS spine/cover/poster fallbacks, cinema poster gallery + ticket stubs, `MediaDetailModal`, full status/progress/rating editing, search + filter + sort on both views, responsive navigation with mobile drawer, placeholder pages for M2–M4, 9/9 tests passing, production build ✓.

- **M1.1 — Hardening (v0.2.1) [COMPLETE ✓]**
  - Next.js upgraded from 15.2.1 → 15.5.9 (patches CVE-2025-66478, CVE-2025-55184, CVE-2025-67779).
  - Vitest configured to exclude `tests/e2e/**`.
  - Playwright `@playwright/test` installed; `playwright.config.ts` created.
  - E2E persistence spec (`tests/e2e/persistence.spec.ts`) written covering book, movie, and journal reflection persistence across browser refresh.
  - TypeScript: 0 errors. ESLint: 0 warnings. 16/16 unit tests passing.

- **M2 — The Journal (v0.3.0) [COMPLETE ✓]**
  - `reflectionRepository.ts` — full CRUD: create, getAll, getByEntryId, getById, update, delete.
  - `JournalView.tsx` — editorial timeline, inline editor modal, search, filter (All / Books / Films / Standalone), link-to-media dropdown.
  - `src/app/journal/page.tsx` — replaced placeholder with live `<JournalView />`.
  - `MediaDetailModal.tsx` — Journal Reflections mini-panel: inline create form, scrollable reflection list, "Open Journal" link.
  - Header.tsx — removed "M2" upcoming badge from The Journal nav link.
  - `tests/unit/reflectionRepository.test.ts` — 7 tests: standalone create, linked create, getAll sorted newest-first, getByEntryId isolation, update content+updatedAt, delete, persistence simulation.
  - 16/16 unit tests passing (7 media + 7 reflection + 2 visual).
  - TypeScript: 0 errors. ESLint: 0 warnings. Production build: ✓.

- **M3 — The Progress Tower (v0.4.0) [COMPLETE ✓]**
  - `progressRepository.ts` — `getCompletedMedia("asc" | "desc")`, `getTowerStats()`, `getMilestones(total)`.
  - `TowerVisualizer.tsx` — 2D architectural strata monument, bottom-up stacking from cornerstone to spire, book leather/cloth styling, 35mm metallic celluloid canisters with filmstrip perforations, milestone plaques, accessible keyboard interaction.
  - `TowerView.tsx` — architectural header, cumulative stats ticker (strata, pages read, screening runtime, unlocked tiers), filter tabs (All / Books / Films), view mode switcher (2D Architectural Tower ↔ Accessible Ledger View), empty state with navigation links, dynamic `MediaDetailModal` integration with real-time recalculation upon status changes.
  - `src/app/tower/page.tsx` — replaced placeholder with live `<TowerView />`.
  - `Header.tsx` — removed "M3" badge from The Tower nav link.
  - `tests/unit/progressRepository.test.ts` — 5 unit tests covering empty state, chronological ordering, cumulative page/minute stats, dynamic removal on reopen, milestone unlocking logic.
  - `tests/e2e/progressTower.spec.ts` — 3 Playwright E2E tests: empty state, multi-media stack & persistence after reload, responsive screenshots at 390px, 768px, 1440px.
  - Quality gates: TypeScript 0 errors, ESLint 0 warnings, 21/21 Vitest tests pass, 6/6 Playwright E2E tests pass, production build passes with 10 static routes.

- **M4 — Curated Collections (v0.5.0) [COMPLETE ✓]**
  - `collectionRepository.ts` — full CRUD & membership queries (`createCollection`, `getAll`, `getById`, `updateCollection`, `deleteCollection`, `addMediaToCollection`, `removeMediaFromCollection`, `getItemsInCollection`, `getCollectionsForMedia`, `getAllEnriched`).
  - Referential integrity & cascading cleanup: `mediaRepository.deleteMedia()` cleans up associated `collectionItems` entries in a single atomic Dexie transaction.
  - UI components in `src/features/collections/components/`:
    - `CollectionsView.tsx`: main curated cabinet with stat counters, search, sort (updated/created/name/count), and vintage empty state.
    - `CollectionCard.tsx`: leather-bound visual styling, item counter, media preview badges, quick delete/edit triggers.
    - `CollectionDetailView.tsx`: curated collection workspace with media grid, remove action, inline detail modal opener, and "Add Works" modal trigger.
    - `CreateCollectionModal.tsx`: vintage modal for creating and updating named collections with custom descriptions.
    - `AddMediaToCollectionModal.tsx`: searchable browser allowing books and films to be added with instantaneous feedback.
  - `MediaDetailModal.tsx` — integrated "Curated Collections" mini-panel for direct assignment and tagging.
  - `src/app/collections/page.tsx` — replaced placeholder with live `<CollectionsView />`.
  - `Header.tsx` — removed "M4" badge from Collections navigation link.
  - Quality verification:
    - `tests/unit/collectionRepository.test.ts` — 7 Vitest tests.
    - `tests/e2e/collections.spec.ts` — 3 Playwright tests.

- **M5 — Portability & Backup/Restore (v0.6.0) [COMPLETE ✓]**
  - Full client-side JSON export envelope (`CURIO` format v1.0.0, schema v1) containing all 6 persistent IndexedDB tables.
  - Robust Zod validation schema rejecting malformed structures, unsupported envelope versions, duplicate IDs, and broken foreign key references.
  - Atomic Dexie transaction restoration with automatic rollback upon failure.
  - Settings page integration with export download action, JSON file picker, backup inspection preview, replacement warning, explicit confirmation checkbox, and feedback notifications.
  - Quality verification:
    - `tests/unit/backupService.test.ts` — 10 Vitest tests covering export fidelity, non-mutation, schema validation, malformed input rejection, duplicate ID detection, broken relation prevention, atomic restore, and transaction rollback.
    - `tests/e2e/backupRestore.spec.ts` — 4 Playwright tests covering export download, validation error display on corrupt files, and full restoration with cross-view verification.

- **M6 — Release Hardening & Deployment Assessment (v1.0.0) [COMPLETE ✓]**
  - Dependency vulnerability remediation: Upgraded `zod` from `3.25.76` to patched `zod@4.6.7` (eliminating GHSA-mrhx-c7xc-m3w5).
  - Schema hardening: Added `MAX_RECORDS_PER_TABLE = 10_000` array constraints across all 6 tables in `backupEnvelopeSchema.data` plus 15MB file-size guard.
  - Cross-tab state synchronization: Implemented `src/lib/syncChannel.ts` utilizing browser `BroadcastChannel` (`curio_sync_channel`) for `DATABASE_RESTORED` events.
  - Offline capability correction: Clarified architecture as local-first IndexedDB storage requiring network access for initial application asset loading (no PWA service worker precaching).
  - Repository security: Hardened `.gitignore` to strictly exclude all environment files (`.env`, `.env.*.local`) while preserving `.env.example`; performed automated secret scan confirming 0 secrets.
  - Quality verification: Full test battery (41 Vitest unit tests, 14 Playwright E2E tests, clean TypeScript compilation, clean ESLint, 10/10 static build pages).
