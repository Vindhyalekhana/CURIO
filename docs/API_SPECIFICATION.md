# CURIO — API Specification

## 1. Local Repository Interface (Primary Data Layer)
Local data access uses TypeScript repository functions rather than HTTP calls:

- `mediaRepository.create(item: CreateMediaDTO): Promise<MediaItem>`
- `mediaRepository.getById(id: string): Promise<MediaItem | undefined>`
- `mediaRepository.list(filter?: MediaFilter): Promise<MediaItem[]>`
- `mediaRepository.update(id: string, updates: Partial<MediaItem>): Promise<void>`
- `mediaRepository.delete(id: string): Promise<void>`
- `libraryRepository.createEntry(entry: CreateEntryDTO): Promise<LibraryEntry>`
- `libraryRepository.getAllWithMedia(): Promise<EnrichedLibraryItem[]>`

---

## 2. Planned Next.js Serverless Routes (Phase 4 & 5)

| Route | Method | Description | Auth / Security |
|---|---|---|---|
| `/api/ai/curator` | POST | Interprets mood prompts and suggests literary & cinematic works | Protected application token, rate limited |
| `/api/metadata/books` | GET | Queries Google Books API by ISBN/title | Origin validated, rate limited |
| `/api/metadata/movies` | GET | Queries TMDB API by title/IMDb ID | Origin validated, rate limited |
