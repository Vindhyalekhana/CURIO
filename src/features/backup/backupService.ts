import { db } from "@/db/database";
import {
  BACKUP_APP_IDENTIFIER,
  BACKUP_FORMAT_VERSION,
  MAX_BACKUP_FILE_SIZE_BYTES,
  type BackupAttachmentItem,
  type BackupEnvelope,
  type BackupValidationResult,
} from "@/types/backup";
import { validateBackupEnvelope } from "./schema";
import { syncChannel } from "@/lib/syncChannel";
import { blobToBase64, base64ToBlob } from "@/features/memories/services/imageProcessor";

export const backupService = {
  /**
   * Generates a complete JSON backup envelope without mutating the database
   */
  async createExportEnvelope(): Promise<BackupEnvelope> {
    const [
      mediaItems,
      libraryEntries,
      reflections,
      progressEvents,
      collections,
      collectionItems,
      memories,
      attachments,
    ] = await Promise.all([
      db.mediaItems.toArray(),
      db.libraryEntries.toArray(),
      db.reflections.toArray(),
      db.progressEvents.toArray(),
      db.collections.toArray(),
      db.collectionItems.toArray(),
      db.memories.toArray(),
      db.memoryAttachments.toArray(),
    ]);

    // Encode attachments with Base64 payloads for the export envelope
    const exportedAttachments: BackupAttachmentItem[] = [];
    for (const att of attachments) {
      const base64 = await blobToBase64(att.blob);
      exportedAttachments.push({
        id: att.id,
        memoryId: att.memoryId,
        mediaItemId: att.mediaItemId,
        fileName: att.fileName,
        fileType: att.fileType,
        fileSize: att.fileSize,
        width: att.width,
        height: att.height,
        caption: att.caption,
        createdAt: att.createdAt,
        dataBase64: base64,
      });
    }

    const envelope: BackupEnvelope = {
      app: BACKUP_APP_IDENTIFIER,
      version: BACKUP_FORMAT_VERSION,
      appVersion: "1.0.0",
      schemaVersion: 3,
      exportedAt: new Date().toISOString(),
      data: {
        mediaItems,
        libraryEntries,
        reflections,
        progressEvents,
        collections,
        collectionItems,
        memories,
        attachments: exportedAttachments,
      },
    };

    return envelope;
  },

  /**
   * Triggers a browser-side file download of the backup envelope
   */
  async downloadBackup(envelope?: BackupEnvelope): Promise<{ filename: string; sizeBytes: number }> {
    const data = envelope || (await this.createExportEnvelope());
    const jsonString = JSON.stringify(data, null, 2);

    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, "0");
    const dateStr = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}`;
    const filename = `curio-backup-${dateStr}.json`;

    if (typeof window !== "undefined") {
      const blob = new Blob([jsonString], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      URL.revokeObjectURL(url);
    }

    return { filename, sizeBytes: new Blob([jsonString]).size };
  },

  /**
   * Parses and validates raw JSON backup file content
   */
  parseAndValidateBackupFile(jsonString: string, filename?: string): BackupValidationResult {
    // 1. Guard against oversized payloads before parsing
    const sizeBytes = new Blob([jsonString]).size;
    if (sizeBytes > MAX_BACKUP_FILE_SIZE_BYTES) {
      const mb = (sizeBytes / (1024 * 1024)).toFixed(1);
      const maxMb = (MAX_BACKUP_FILE_SIZE_BYTES / (1024 * 1024)).toFixed(0);
      return {
        valid: false,
        errors: [
          `File size exceeds maximum permitted limit (${mb} MB; maximum allowed is ${maxMb} MB).`,
        ],
      };
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(jsonString);
    } catch {
      return {
        valid: false,
        errors: ["Invalid JSON format: The selected file could not be parsed as valid JSON."],
      };
    }

    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
      return {
        valid: false,
        errors: ["Invalid backup structure: Expected a root JSON object."],
      };
    }

    return validateBackupEnvelope(parsed, filename);
  },

  /**
   * Restores an entire archive inside an atomic Dexie transaction.
   * If any step fails, the entire transaction rolls back automatically.
   */
  async restoreBackup(envelope: BackupEnvelope): Promise<void> {
    await db.transaction(
      "rw",
      [
        db.mediaItems,
        db.libraryEntries,
        db.reflections,
        db.progressEvents,
        db.collections,
        db.collectionItems,
        db.memories,
        db.memoryAttachments,
      ],
      async () => {
        // Clear all existing data
        await Promise.all([
          db.memoryAttachments.clear(),
          db.memories.clear(),
          db.collectionItems.clear(),
          db.collections.clear(),
          db.progressEvents.clear(),
          db.reflections.clear(),
          db.libraryEntries.clear(),
          db.mediaItems.clear(),
        ]);

        // Bulk-insert all backup records
        if (envelope.data.mediaItems.length > 0) {
          await db.mediaItems.bulkAdd(envelope.data.mediaItems);
        }
        if (envelope.data.libraryEntries.length > 0) {
          await db.libraryEntries.bulkAdd(envelope.data.libraryEntries);
        }
        if (envelope.data.reflections.length > 0) {
          await db.reflections.bulkAdd(envelope.data.reflections);
        }
        if (envelope.data.progressEvents.length > 0) {
          await db.progressEvents.bulkAdd(envelope.data.progressEvents);
        }
        if (envelope.data.collections.length > 0) {
          await db.collections.bulkAdd(envelope.data.collections);
        }
        if (envelope.data.collectionItems.length > 0) {
          await db.collectionItems.bulkAdd(envelope.data.collectionItems);
        }

        // Restore memories
        if (envelope.data.memories && envelope.data.memories.length > 0) {
          await db.memories.bulkAdd(envelope.data.memories);
        }

        // Restore binary attachments
        if (envelope.data.attachments && envelope.data.attachments.length > 0) {
          for (const att of envelope.data.attachments) {
            const blob = base64ToBlob(att.dataBase64, att.fileType);
            await db.memoryAttachments.add({
              id: att.id,
              memoryId: att.memoryId,
              mediaItemId: att.mediaItemId,
              blob,
              thumbnailBlob: blob,
              fileName: att.fileName,
              fileType: att.fileType,
              fileSize: att.fileSize,
              width: att.width,
              height: att.height,
              caption: att.caption,
              createdAt: att.createdAt,
            });
          }
        }
      }
    );

    // Notify current tab and all other open tabs across the browser AFTER transaction commits
    syncChannel.broadcast({ type: "DATABASE_RESTORED" });
  },
};
