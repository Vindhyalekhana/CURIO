# CURIO — Testing Strategy

## 1. Testing Tiers
1. **Unit Tests (Vitest):**
   - Media validation rules & DTO transformations.
   - Status transitions and progress percentage calculators.
   - Schema and JSON export/import serialization.
2. **Integration Tests (Vitest + fake-indexeddb):**
   - Dexie.js database operations using `fake-indexeddb`.
   - `mediaRepository` CRUD operations and cascading deletions.
   - `reflectionRepository` CRUD: create, getAll (sorted newest-first), getByEntryId, update, delete, persistence simulation.
3. **End-to-End (E2E) Tests (Playwright + Chromium):**
   - Adding a book through the modal → reload → assert still visible → update status → reload → assert status persists.
   - Adding a movie through the modal → reload → assert still visible → update status → reload → assert status persists.
   - Writing a journal reflection → reload → assert reflection text still visible.

---

## 2. Test Files
| File | Runner | Coverage |
|------|--------|----------|
| `tests/unit/memoryRepository.test.ts` | Vitest | 9 tests — memory CRUD, binary Blobs, thumbnail generation, cascading deletion, backup export/restore |
| `tests/unit/quickCapture.test.ts` | Vitest | 21 tests — URL parsing, YouTube/Google Books adapters, SSRF defense, duplicate checking, generic fallback |
| `tests/unit/backupService.test.ts` | Vitest | 14 tests — export envelope, schema validation, malformed input rejection, duplicate ID detection, broken relations, atomic restore, transaction rollback |
| `tests/unit/mediaRepository.test.ts` | Vitest | 7 tests — media CRUD |
| `tests/unit/reflectionRepository.test.ts` | Vitest | 7 tests — reflection CRUD |
| `tests/unit/progressRepository.test.ts` | Vitest | 5 tests — tower stats, completion queries, milestone unlocking |
| `tests/unit/collectionRepository.test.ts` | Vitest | 7 tests — collection CRUD, membership, duplicate prevention, cascading deletion cleanup |
| `tests/unit/visualExperience.test.ts` | Vitest | 2 tests — format utilities |
| `tests/e2e/memoriesAndLanding.spec.ts` | Playwright | 4 tests — root landing page single-file delivery, interactive demo, /app dashboard shell, global /memories view & modal workflow |
| `tests/e2e/quickCapture.spec.ts` | Playwright | 3 tests — YouTube capture, unsupported link fallback, duplicate warning & /capture responsive view |
| `tests/e2e/backupRestore.spec.ts` | Playwright | 5 tests — export download, invalid JSON validation rejection, restore preview, confirmation & full database restore |
| `tests/e2e/collections.spec.ts` | Playwright | 3 tests — collections empty state, curation workflow, reload persistence, removal & responsive screenshots |
| `tests/e2e/progressTower.spec.ts` | Playwright | 3 tests — tower empty state, multi-media stacking, view toggle, detail modal & screenshots |
| `tests/e2e/persistence.spec.ts` | Playwright | 3 tests — book/movie/journal persistence across reload |

---

## 3. Test Execution Commands
```bash
npm run test        # Vitest unit + integration (72 tests)
npm run test:e2e    # Playwright E2E (21 tests, requires dev server)
npm run build       # Next.js production build verification
```

---

## 4. Playwright Setup
- Config: `playwright.config.ts`
- Browser: Chromium (via `npx playwright install chromium`)
- Base URL: `http://localhost:3000`
- Web server: `npm run dev` auto-started by Playwright
- E2E tests: `tests/e2e/*.spec.ts`
- Run with: `npm run test:e2e`

---

## 5. Vitest Scope
Vitest is scoped to `tests/unit/**/*.test.ts` and explicitly excludes `tests/e2e/**` to prevent Playwright spec files being picked up as Vitest tests.
