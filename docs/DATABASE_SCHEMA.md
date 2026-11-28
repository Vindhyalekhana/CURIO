# CURIO — Database Schema Specification

## 1. Entity-Relationship Overview
All entities use client-generated cryptographically secure UUIDs (`crypto.randomUUID()`) and ISO-8601 UTC date strings.

```
+-------------------+             +----------------------+
|     MediaItem     | 1         1 |     LibraryEntry     |
|-------------------|-------------|----------------------|
| id (PK)           |             | id (PK)              |
| type (book/movie) |             | mediaId (FK)         |
| title             |             | status               |
| creator           |             | progress             |
| releaseYear       |             | rating               |
| coverUrl          |             | addedAt              |
| genres            |             | startedAt            |
| externalProvider  |             | completedAt          |
| externalId        |             +-----------+----------+
| description       |                         |
| createdAt         |                         | 1
| updatedAt         |                         |
+-------------------+                         |
                                              | *
                                  +-----------+----------+
                                  |      Reflection      |
                                  |----------------------|
                                  | id (PK)              |
                                  | libraryEntryId (FK)  |
                                  | content              |
                                  | quote                |
                                  | pageOrTimestamp      |
                                  | createdAt            |
                                  +----------------------+

                                  +-----------+----------+
                                  |   CollectionItem     |
                                  |----------------------|
                                  | id (PK)              |
                                  | collectionId (FK)    |
                                  | libraryEntryId (FK)  |
                                  +-----------+----------+
                                              | *
                                              |
                                              | 1
                                  +-----------+----------+
                                  |      Collection      |
                                  |----------------------|
                                  | id (PK)              |
                                  | name                 |
                                  | description          |
                                  | createdAt            |
                                  | updatedAt            |
                                  +----------------------+
```

---

## 2. Table Definitions (Dexie.js Schema v1)

```typescript
// Dexie Stores Definition
db.version(1).stores({
  mediaItems: 'id, type, title, creator, releaseYear, *genres, createdAt',
  libraryEntries: 'id, mediaId, status, rating, addedAt, completedAt',
  reflections: 'id, libraryEntryId, createdAt',
  progressEvents: 'id, libraryEntryId, recordedAt',
  collections: 'id, name, createdAt',
  collectionItems: 'id, collectionId, libraryEntryId'
});
```

### Supported Status Enums
- `want_to_read` / `want_to_watch`
- `in_progress`
- `completed`
- `on_hold`
- `abandoned`

---

## 3. Backup Envelope & Serialization Specification (v1.0.0)

All persistent tables are serialized into a versioned JSON envelope for complete client-side data portability.

```typescript
export interface BackupEnvelope {
  app: "CURIO";
  version: "1.0.0";
  appVersion?: string;
  schemaVersion: number;
  exportedAt: string; // ISO-8601 UTC
  data: {
    mediaItems: MediaItem[];
    libraryEntries: LibraryEntry[];
    reflections: Reflection[];
    progressEvents: ProgressEvent[];
    collections: Collection[];
    collectionItems: CollectionItem[];
  };
}
```

### Validation & Integrity Rules
1. **Schema Validation:** Enforced via strict Zod schema matching database types.
2. **Duplicate PK Prevention:** Primary keys (`id`) must be strictly unique within each table array.
3. **Foreign Key Integrity:**
   - Every `libraryEntry.mediaId` must exist in `mediaItems`.
   - Every `reflection.libraryEntryId` (if non-empty) must exist in `libraryEntries`.
   - Every `progressEvent.libraryEntryId` must exist in `libraryEntries`.
   - Every `collectionItem.collectionId` must exist in `collections`.
   - Every `collectionItem.libraryEntryId` must exist in `libraryEntries`.
4. **Atomic Restoration:** Restoration executes in a multi-table Dexie read-write transaction (`rw`). If any constraint or insert fails, the transaction is completely rolled back to the pre-restore state.
- `in_progress`
- `completed`
- `on_hold`
- `abandoned`

---

## 3. Reflection `libraryEntryId` Convention

Dexie requires indexed fields to have concrete values (not `null` or `undefined`) for the index to function correctly. For this reason:

- **Linked reflections** store `libraryEntryId` as the string UUID of the associated `LibraryEntry`.
- **Standalone journal entries** (not linked to any book or film) store `libraryEntryId` as an empty string `""`.

`reflectionRepository.getByEntryId(id)` queries `where("libraryEntryId").equals(id)` — standalone entries are excluded because `""` does not match any real entry UUID.

To fetch only standalone entries, filter the result of `getAll()` where `libraryEntryId === ""`.

This convention is intentional and must be preserved when migrating the schema.
