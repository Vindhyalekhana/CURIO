# CURIO — Curator AI System Specification

## 1. Role & Boundaries
"The Curator" acts as a knowledgeable, private antiquarian librarian and cinema connoisseur.
- **Opt-in Only:** AI endpoints remain completely disabled until the user configures API credentials and access secrets.
- **Data Minimization:** CURIO never transmits the user's entire library to external LLM providers.
- **Read-Only / Suggestion-Only:** The AI cannot alter or insert records into the user's library without explicit manual confirmation by the user.

---

## 2. Intent & Schema Structure
Requests to `/api/ai/curator` send:
```json
{
  "query": "A melancholic rainy afternoon mystery set in 19th century Edinburgh",
  "mediaPreference": "all" | "book" | "movie",
  "genres": ["mystery", "historical"]
}
```

The response returns a structured, strictly validated Zod schema including title, creator, rationale, aesthetic tone, and recommended pairing.
