# CURIO — Risk Management & Mitigations

| Risk | Severity | Mitigation |
|---|---|---|
| **Browser Storage Eviction** | High | Request `navigator.storage.persist()`; prominent backup export alerts; regular JSON snapshot recommendations. |
| **No Cross-Device Auto-Sync** | Medium | Explicit user communication in UI; lightweight JSON import/export functionality designed from day one. |
| **Serverless Ephemeral Disk** | Medium | Never write client data to Vercel disk; all persistence remains exclusively on client IndexedDB. |
| **AI Route Abuse / Key Exhaustion** | High | Protect `/api/ai/*` behind personal secret access token, request origin checks, and rate limiting. |
| **External API Rate Limits (Google/TMDB)** | Low | Client-side caching of retrieved metadata; graceful fallback to manual entry. |
