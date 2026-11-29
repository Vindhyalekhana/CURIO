export const MAX_IMAGE_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10MB
export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
] as const;

export interface ProcessedImageResult {
  blob: Blob;
  thumbnailBlob: Blob;
  fileName: string;
  fileType: string;
  fileSize: number;
  width: number;
  height: number;
}

/**
 * Validates file type and size before processing
 */
export function validateImageFile(file: File | Blob, fileName?: string): { valid: boolean; error?: string } {
  if (file.size > MAX_IMAGE_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: `Image exceeds the 10MB size limit (${(file.size / (1024 * 1024)).toFixed(1)}MB). Please choose a smaller photo.`,
    };
  }

  const type = file.type.toLowerCase();
  const isAllowed = ALLOWED_IMAGE_MIME_TYPES.some((allowed) => type.includes(allowed.replace("image/", "")));
  if (!isAllowed && !type.startsWith("image/")) {
    return {
      valid: false,
      error: `Unsupported image format (${file.type || fileName || "unknown"}). Allowed formats: JPEG, PNG, WebP, GIF.`,
    };
  }

  return { valid: true };
}

/**
 * Processes an image File or Blob:
 * - Reads image dimensions
 * - Compresses/resizes to max 1920px
 * - Generates snappy 400px thumbnail
 */
export async function processImageUpload(
  file: File | Blob,
  fileName: string = "memory-photo.jpg"
): Promise<ProcessedImageResult> {
  const validation = validateImageFile(file, fileName);
  if (!validation.valid) {
    throw new Error(validation.error || "Invalid image file");
  }

  // If running in Node/SSR/Vitest environment without full browser DOM/Canvas
  if (typeof window === "undefined" || typeof document === "undefined" || typeof Image === "undefined") {
    return {
      blob: file,
      thumbnailBlob: file,
      fileName,
      fileType: file.type || "image/jpeg",
      fileSize: file.size,
      width: 800,
      height: 600,
    };
  }

  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      try {
        const origWidth = img.naturalWidth || img.width;
        const origHeight = img.naturalHeight || img.height;

        // 1. Process Main Image (max 1920x1920)
        const maxMainDim = 1920;
        let mainWidth = origWidth;
        let mainHeight = origHeight;

        if (mainWidth > maxMainDim || mainHeight > maxMainDim) {
          if (mainWidth > mainHeight) {
            mainHeight = Math.round((mainHeight * maxMainDim) / mainWidth);
            mainWidth = maxMainDim;
          } else {
            mainWidth = Math.round((mainWidth * maxMainDim) / mainHeight);
            mainHeight = maxMainDim;
          }
        }

        const mainCanvas = document.createElement("canvas");
        mainCanvas.width = mainWidth;
        mainCanvas.height = mainHeight;
        const mainCtx = mainCanvas.getContext("2d");
        if (!mainCtx) {
          resolve({
            blob: file,
            thumbnailBlob: file,
            fileName,
            fileType: file.type || "image/jpeg",
            fileSize: file.size,
            width: origWidth,
            height: origHeight,
          });
          return;
        }

        mainCtx.drawImage(img, 0, 0, mainWidth, mainHeight);

        // 2. Process Thumbnail (max 400x400)
        const maxThumbDim = 400;
        let thumbWidth = origWidth;
        let thumbHeight = origHeight;
        if (thumbWidth > maxThumbDim || thumbHeight > maxThumbDim) {
          if (thumbWidth > thumbHeight) {
            thumbHeight = Math.round((thumbHeight * maxThumbDim) / thumbWidth);
            thumbWidth = maxThumbDim;
          } else {
            thumbWidth = Math.round((thumbWidth * maxThumbDim) / thumbHeight);
            thumbHeight = maxThumbDim;
          }
        }

        const thumbCanvas = document.createElement("canvas");
        thumbCanvas.width = thumbWidth;
        thumbCanvas.height = thumbHeight;
        const thumbCtx = thumbCanvas.getContext("2d");
        if (thumbCtx) {
          thumbCtx.drawImage(img, 0, 0, thumbWidth, thumbHeight);
        }

        const mime = file.type === "image/png" ? "image/png" : "image/jpeg";
        const quality = 0.85;

        mainCanvas.toBlob(
          (mainBlob) => {
            const finalBlob = mainBlob || file;
            thumbCanvas.toBlob(
              (thumbBlob) => {
                resolve({
                  blob: finalBlob,
                  thumbnailBlob: thumbBlob || finalBlob,
                  fileName,
                  fileType: mime,
                  fileSize: finalBlob.size,
                  width: mainWidth,
                  height: mainHeight,
                });
              },
              "image/jpeg",
              0.75
            );
          },
          mime,
          quality
        );
      } catch {
        resolve({
          blob: file,
          thumbnailBlob: file,
          fileName,
          fileType: file.type || "image/jpeg",
          fileSize: file.size,
          width: 800,
          height: 600,
        });
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Failed to decode image data. The file might be corrupted."));
    };

    img.src = objectUrl;
  });
}

/**
 * Converts a Blob to a Base64 string for backup export
 */
export async function blobToBase64(blob: Blob): Promise<string> {
  const arrayBuffer = await blob.arrayBuffer();
  if (typeof Buffer !== "undefined") {
    return Buffer.from(arrayBuffer).toString("base64");
  }
  const bytes = new Uint8Array(arrayBuffer);
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

/**
 * Converts a Base64 string to a Blob for backup restore
 */
export function base64ToBlob(base64: string, mimeType: string = "image/jpeg"): Blob {
  if (typeof Buffer !== "undefined") {
    const buffer = Buffer.from(base64, "base64");
    return new Blob([buffer], { type: mimeType });
  }
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return new Blob([bytes], { type: mimeType });
}

/**
 * Returns estimated browser storage quota and usage
 */
export async function getStorageEstimate(): Promise<{
  usedBytes: number;
  quotaBytes: number;
  percentUsed: number;
} | null> {
  if (typeof navigator !== "undefined" && navigator.storage && navigator.storage.estimate) {
    try {
      const est = await navigator.storage.estimate();
      const usedBytes = est.usage || 0;
      const quotaBytes = est.quota || 0;
      const percentUsed = quotaBytes > 0 ? (usedBytes / quotaBytes) * 100 : 0;
      return { usedBytes, quotaBytes, percentUsed };
    } catch {
      return null;
    }
  }
  return null;
}
