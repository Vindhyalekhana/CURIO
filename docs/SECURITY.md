# CURIO — Security Specification

## 1. Threat Model & Mitigations
- **Client Storage Isolation:** IndexedDB is scoped strictly to the origin (`Same-Origin Policy`). No cross-origin access is permitted by the browser.
- **Serverless Secrets:** Anthropic and TMDB API keys are stored exclusively as server-side environment variables on Vercel (`ANTHROPIC_API_KEY`, `TMDB_API_KEY`). They are never prefixed with `NEXT_PUBLIC_`.
- **Content Security & XSS:** All user input (notes, titles, reviews) is rendered via React's automated escaping. External image URLs for posters/covers are validated against allowed image patterns before rendering.
- **JSON Import Validation:** Every imported backup file must strictly pass Zod schema validation before touching IndexedDB. Corrupt or malicious payloads are rejected immediately.
- **Rate Limiting:** Server routes apply token-bucket / fixed-window rate limiting to prevent key quota exhaustion.
