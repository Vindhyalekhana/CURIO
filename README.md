# CURIO

> *Every story has a place.*

CURIO is a personal digital cabinet of curiosities for books, films, stories, and memories. Designed with a vintage editorial aesthetic inspired by private antique libraries and classic cinemas, CURIO operates as a privacy-focused, local-first application.

---

## Brand Essence
- **Aesthetic:** Antique private library & vintage cinema
- **Palette:** Walnut (`#292017`), Parchment (`#F1E7D3`), Antique Brass (`#A47C4E`), Burgundy (`#783D3D`), Aged Paper (`#D7C5A6`)
- **Typography:** Cormorant Garamond (Headings), DM Sans (Body)

---

## Core Features
- **The Library:** Curated bookshelf for books, reading progress, and publication history.
- **The Cinema:** Theatrical poster gallery and vintage ticket stubs for films.
- **Memories & Moments:** Attach photographs, tickets, scene timestamps, and reading moments into an editorial scrapbook and chronological timeline.
- **Universal Link Capture:** Quick capture from YouTube, Google Books, or any web link with SSRF-protected metadata resolution and duplicate detection.
- **The Journal:** Reflections, takeaways, and memorable quotations.
- **The Progress Tower:** A visual monument celebrating completed works.
- **Curated Collections:** Thematic anthologies grouping books and movies together.
- **Standalone Landing Page:** Single-file public presentation with interactive isolated demonstration.
- **Local-First Resilience:** Powered by IndexedDB via Dexie.js with atomic JSON backup/restore. No cloud database dependencies.

---

## Getting Started

### 1. Installation
```bash
npm install
```

### 2. Run the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 3. Running Tests
```bash
npm run test
```

### 4. Build for Production
```bash
npm run build
```

---

## Architecture & Documentation
Detailed architectural blueprints and engineering specifications can be reviewed in:
- [PRD.md](docs/PRD.md) — Product Requirements
- [DESIGN.md](docs/DESIGN.md) — Experience & Design Tokens
- [TECH_STACK.md](docs/TECH_STACK.md) — Technology Decisions
- [ARCHITECTURE.md](docs/ARCHITECTURE.md) — System Architecture
- [DATABASE_SCHEMA.md](docs/DATABASE_SCHEMA.md) — Data Model
- [SECURITY.md](docs/SECURITY.md) — Security Architecture
