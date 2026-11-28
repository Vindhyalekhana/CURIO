# CURIO — Technology Stack Specification

## 1. Stack Summary

| Layer | Selected Technology | Rationale |
|---|---|---|
| **Framework** | Next.js (App Router, React 19) | Modern React architecture, optimized static pages & serverless API routes |
| **Language** | TypeScript | Strict compile-time type safety across data models & UI |
| **Styling** | Tailwind CSS v4 | Utility-first styling with custom vintage theme extensions |
| **Icons** | Lucide React | Clean, scalable vector line icons with vintage-compatible thin strokes |
| **Local Database** | IndexedDB via Dexie.js (`dexie`, `dexie-react-hooks`) | Resilient client-side persistence, reactive live queries, migration engine |
| **State Management** | React Hooks + Dexie `useLiveQuery` | Natural reactive binding directly to the local store; no Redux overhead |
| **Validation** | Zod | Runtime schema validation for data models and backup imports |
| **Testing** | Vitest + React Testing Library | Fast, ESM-native unit and component test runner |
| **Hosting & CI** | GitHub + Vercel | Automatic preview deployments and serverless edge functions |

---

## 2. Planned Optional Integrations (Future Phases)
- **Book Metadata:** Google Books API (proxied via serverless route to safeguard credentials)
- **Movie Metadata:** TMDB API (The Movie Database API)
- **Curator AI:** Anthropic Claude API (serverless proxy with strict rate-limiting and authorization)

---

## 3. Explicit Technology Exclusions
- **No Supabase / Firebase:** Eliminates cloud database costs, auth flows, and connection latencies for a single-user app.
- **No Prisma / Heavy ORM:** Local IndexedDB eliminates the need for SQL database engines.
- **No Client-Exposed API Keys:** External metadata & AI keys remain protected in Vercel environment variables.
