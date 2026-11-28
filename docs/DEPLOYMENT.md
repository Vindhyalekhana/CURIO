# CURIO — Deployment Specification

## 1. Hosting Architecture
- **Hosting Platform:** Vercel (Edge & Node.js Serverless Functions)
- **Source Control:** GitHub (`Vindhyalekhana/CURIO`)
- **Domain:** Configurable via Vercel Custom Domains

---

## 2. Environment Variables (.env.example)
```bash
# Server-side API Keys (Optional - only required for AI & metadata enrichment)
ANTHROPIC_API_KEY=
TMDB_API_KEY=
CURIO_ACCESS_TOKEN=
```

---

## 3. Deployment Checklist
- [ ] Type check passes cleanly (`npm run build`).
- [ ] No client bundle includes sensitive environment variables.
- [ ] Client-side local persistence in IndexedDB confirmed across browser restarts.
