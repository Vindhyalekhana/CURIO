# CURIO — Experience & Design Specification

## 1. Visual Identity & Brand Philosophy
CURIO treats cultural media as cherished physical artifacts. The design embodies:
- **Private Antique Library:** Warm ivory parchment, dark walnut casework, antique brass fittings.
- **Vintage Cinema:** Burgundy velvet curtains, gold leaf typography, classic ticket stock.
- **Personal Literary Journal:** Deckled edges, restrained serif typography, tactile paper textures.

### Color Palette

| Name | Hex Value | Semantic Role |
|---|---|---|
| **White** | `#FFFFFF` | Primary pure page background |
| **Warm Canvas** | `#F8F5EF` | Primary app backdrop & surface fill |
| **Parchment** | `#F1E7D3` | Card backgrounds, badge fills, paper accents |
| **Aged Paper** | `#D7C5A6` | Borders, subtle dividers, book edges |
| **Antique Brass** | `#A47C4E` | Accent highlights, active states, key icons |
| **Walnut** | `#292017` | Primary typography, deep framing, header bar |
| **Mahogany** | `#79513B` | Secondary headers, subtle warm dark tones |
| **Burgundy** | `#783D3D` | Cinema mode accent, theatrical highlights |

---

## 2. Typography Hierarchy
- **Primary Serif (Headings & Titles):** `Cormorant Garamond` (weights: 400, 600, 700)
- **Decorative & Subtitles:** `Cormorant Garamond Italic`
- **Body & Interface (UI & Form Elements):** `DM Sans` (weights: 400, 500, 700)
- **Monospace (Timestamps, Index Numbers):** `ui-monospace, SFMono-Regular, monospace`

---

## 3. UI Component Treatment
- **Buttons:** Tactile, subtly bordered (`border-brass/30`), gentle hover warmth, no harsh shadows.
- **Cards:** Layered paper feel (`bg-[#FDFBF7]`), fine 1px border (`border-[#E3D9C6]`), soft diffused shadow.
- **Borders:** Thin, elegant lines echoing vintage bookbinding and copperplate etchings.
- **Icons:** Thin-stroke line icons (Lucide icons with 1.5px stroke width).
- **Transitions:** Deliberate, smooth page transitions (150-250ms ease-out).

---

## 4. Visual Environments
1. **Library Mode (`/library`):** White/parchment background, walnut accents, literary spine layouts with deterministic vintage cloth colours, book cover card grid. Toggle between bookshelf spines view and cover grid view.
2. **Cinema Mode (`/cinema`):** Deep charcoal header (`#2B1515`/`#1A0B0B`) with burgundy accents, theatrical poster gallery, vintage ticket-stub card footers, tabbed watchlist navigation.
3. **Dashboard (`/app`):** Warm editorial overview with linked navigation cards to all environments.
4. **Public Landing Page (`/`):** Dedicated single-file editorial showcase with interactive demonstration, simulated link capture, and direct entrance to the cabinet.
5. **Memories Archive (`/memories`):** Dual-mode scrapbook and timeline gallery preserving photographs, scene timestamps, quotes, and reading moments.
6. **Environments Status:**
   - Public Landing Page (`/`): LIVE (M9)
   - Overview Dashboard (`/app`): LIVE
   - Library Mode (`/library`): LIVE
   - Cinema Mode (`/cinema`): LIVE
   - The Journal (`/journal`): LIVE (M2)
   - Progress Tower (`/tower`): LIVE (M3)
   - Curated Collections (`/collections`): LIVE (M4)
   - Quick Capture (`/capture` and Modal): LIVE (M7)
   - Memories & Moments (`/memories` and Modal section): LIVE (M8)

## 5. CSS-Based Artwork Fallbacks (Phase 2 Addition)
When no cover image URL is supplied:
- **Books:** `BookCoverFallback` — deterministic vintage cloth cover with debossed spine crease, gilt ornamental border, vertical title/author typography, and colophon year. 6 distinct colour themes derived from title hash.
- **Films:** `MoviePosterFallback` — dark theatrical poster with radial vignette, brass rule ornaments, classical billing typography, and watermark film reel motif.

## 6. Book Spine Visual (Phase 2 Addition)
`BookSpine` renders an individual book spine in the Library shelf view:
- Variable height (250–310 px) derived from title + year hash for realistic shelf appearance.
- Vertical title/author text in gilt serif on dark cloth background.
- Brass bookmark ribbon overlay for in-progress books.
- Gold star seal for completed books.
- 6 deterministic colour themes from title hash.

## 7. The Personal Journal (M2 Addition)
`JournalView` renders personal reflections and timestamped notes:
- Vertical parchment timeline with brass indicator nodes.
- Prominent pull-quote styling with classical quotation marks for excerpted passages.
- Linked book/film media indicators (title, author/director, media type badge).
- Filterable by type (All, Books, Films, Standalone) and searchable.
- Embedded mini-panel inside `MediaDetailModal` allowing inline reflection logging.

## 8. Progress Tower Architectural Strata (M3 Addition)
`TowerVisualizer` renders completed intellectual journeys as an architectural monument:
- **Bottom-Up Stacking:** Physical stratum blocks stacked from the cornerstone plinth upward to the brass weather-vane pinnacle.
- **Book Strata:** Horizontally laid antique leather/buckram volumes with gilt title, author, and page count.
- **Film Strata:** 35mm metallic celluloid canisters with dark charcoal body, burgundy rule lines, and dual sprocket perforations.
- **Architectural Milestone Plaques:** Gilt award plaques inserted at milestone levels (Level 1 Cornerstone, Level 5 Plinth, Level 10 Scriptorium Arcade, Level 25 Colonnade, Level 50 High Dome, Level 100 Spire).
- **Accessible Ledger Fallback:** View mode toggle allowing users to switch between the 2D architectural tower and an accessible tabular list view.
- **Motion Reduction:** Fully respects `@media (prefers-reduced-motion)` via `motion-reduce:transition-none`.
