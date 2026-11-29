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

## 2. Serverless Routes

| Route | Method | Description | Auth / Security |
|---|---|---|---|
| `/api/metadata/resolve` | POST | Resolves metadata from URL (YouTube, Google Books, Generic URL fallback) | SSRF protected, URL scheme validation, DNS resolution checks, 5s timeout, 1MB size limit |
| `/api/ai/curator` | POST | Interprets mood prompts and suggests literary & cinematic works | Protected application token, rate limited |
| `/api/metadata/books` | GET | Queries Google Books API by ISBN/title | Origin validated, rate limited |
| `/api/metadata/movies` | GET | Queries TMDB API by title/IMDb ID | Origin validated, rate limited |

---

## 3. Metadata Resolution Endpoint (`/api/metadata/resolve`)

### Request Payload (JSON)
```json
{
  "url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
}
```

### Response Payload (JSON)
```json
{
  "success": true,
  "provider": "youtube",
  "detectedType": "movie",
  "metadata": {
    "title": "Rick Astley - Never Gonna Give You Up (Official Music Video)",
    "creator": "Rick Astley",
    "description": "The official video for Never Gonna Give You Up...",
    "coverUrl": "https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg",
    "releaseYear": 1987,
    "genres": ["Video", "Music"],
    "sourceUrl": "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    "externalId": "dQw4w9WgXcQ",
    "domain": "youtube.com"
  },
  "isGenericFallback": false
}
```

### Security & SSRF Defense Rules:
1. Scheme check: only `http:` and `https:`.
2. Hostname blocklist: rejection of `localhost`, `127.0.0.1`, `::1`, `0.0.0.0`, link-local (`169.254.x.x`), private IP subnets (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`), and `.local`/`.internal` domains.
3. Pre-fetch DNS resolution validation: verify resolved IP addresses do not map to private/reserved ranges before initiating outbound HTTP connections.
4. Response bounding: 5000ms timeout signal and maximum 1MB payload enforcement.
5. Zero blind scraping: Generic websites extract domain and normalized URL safely on the server without issuing arbitrary unvetted HTTP requests.
