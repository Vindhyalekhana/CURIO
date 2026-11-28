# CURIO — Architecture Decisions Register (ADR)

## ADR-001: Next.js with TypeScript and App Router
- **Status:** Approved
- **Context:** CURIO requires an elegant client UI combined with lightweight serverless functions for external API key protection.
- **Decision:** Use Next.js with TypeScript.

## ADR-002: Local-First IndexedDB via Dexie.js
- **Status:** Approved
- **Context:** As a personal single-user application, hosted databases introduce cost, latency, privacy risks, and maintenance friction.
- **Decision:** Use browser IndexedDB with Dexie.js and `dexie-react-hooks`.

## ADR-003: Exclusion of Supabase and Firebase
- **Status:** Approved
- **Context:** The prompt strictly forbids managed database backends.
- **Decision:** No cloud database dependency. All data belongs to the user on their device.

## ADR-004: Unified Media Data Model
- **Status:** Approved
- **Context:** Books and movies share common tracking attributes (status, rating, progress, dates, reflections).
- **Decision:** Split into `MediaItem` (descriptive metadata) and `LibraryEntry` (personal tracking record).

## ADR-005: Vintage Editorial Design Language
- **Status:** Approved
- **Context:** The user wants an antique private library / vintage cinema aesthetic, not a generic SaaS dark mode.
- **Decision:** Cream/parchment background (`#F8F5EF`, `#FFFFFF`), walnut (`#292017`), antique brass (`#A47C4E`), burgundy (`#783D3D`), Cormorant Garamond serif headings, and DM Sans body typography.
