# CURIO — Security Specification

## 1. Threat Model & Mitigations
- **Client Storage Isolation:** IndexedDB is scoped strictly to the origin (`Same-Origin Policy`). No cross-origin access is permitted by the browser.
- **Serverless Secrets:** Anthropic and TMDB API keys are stored exclusively as server-side environment variables on Vercel (`ANTHROPIC_API_KEY`, `TMDB_API_KEY`). They are never prefixed with `NEXT_PUBLIC_`.
- **Content Security & XSS:** All user input (notes, titles, reviews) is rendered via React's automated escaping. External image URLs for posters/covers are validated against allowed image patterns before rendering.
- **JSON Import Validation:** Every imported backup file must strictly pass Zod schema validation before touching IndexedDB. Corrupt or malicious payloads are rejected immediately.
- **Server-Side Request Forgery (SSRF) Defense:**
  - The link resolution endpoint (`/api/metadata/resolve`) strictly enforces scheme validation (`http:`, `https:`). Non-HTTP schemes (`file:`, `javascript:`, `data:`, `ftp:`) are rejected immediately.
  - DNS resolution check (`dns.promises.lookup`) guarantees resolved IP addresses do not map to loopback (`127.0.0.0/8`), private RFC 1918 networks (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`), link-local (`169.254.0.0/16`), carrier-grade NAT (`100.64.0.0/10`), or IPv6 equivalents (`::1`, `fc00::/7`, `fe80::/10`).
  - Network requests are strictly bounded by a 5-second timeout and a 1 MB body response cap.
  - No blind scraping of arbitrary user-supplied URLs: external requests are restricted to official public API endpoints (YouTube oEmbed, Google Books Volumes API). Unsupported providers yield an in-memory generic metadata fallback with domain extraction without server-side HTTP fetching.
- **Binary Image Attachment Security (M8):**
  - Strict MIME validation allows only safe raster formats (`image/jpeg`, `image/png`, `image/webp`, `image/gif`). Executable formats, SVG with active scripts, and arbitrary file uploads are rejected.
  - Hard file size limit of 10MB per image enforced before memory ingestion.
  - Client-side `<canvas>` image processing scales oversized photos (max 1920px) and generates separate thumbnails (max 400px), automatically stripping malicious embedded metadata and normalizing pixel buffers.
  - Photographs are stored as native binary `Blob` objects in IndexedDB; no arbitrary code execution or unescaped HTML injection vectors.
  - Object URLs generated via `URL.createObjectURL` are strictly tracked and revoked upon unmount/close to eliminate memory exhaustion.
- **Landing Page Demonstration Isolation (M9):**
  - The single-file landing page at `/` operates with 100% simulated, in-memory sample state.
  - Visitors cannot write, mutate, or inspect real user IndexedDB records from the landing page demo.
  - Zero third-party analytics trackers, cookies, or external surveillance scripts.
- **Rate Limiting:** Server routes apply token-bucket / fixed-window rate limiting to prevent key quota exhaustion.
