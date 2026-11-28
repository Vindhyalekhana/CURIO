"use client";

import { useState, useRef } from "react";
import {
  Download,
  Upload,
  AlertTriangle,
  CheckCircle2,
  FileText,
  RefreshCw,
  FolderOpen,
  BookOpen,
  Film,
  Bookmark,
  TowerControl as Tower,
  X,
} from "lucide-react";
import { backupService } from "@/features/backup/backupService";
import {
  MAX_BACKUP_FILE_SIZE_BYTES,
  type BackupEnvelope,
  type BackupPreview,
} from "@/types/backup";

export function BackupRestoreSection() {
  // Export states
  const [isExporting, setIsExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState<string | null>(null);

  // Import / Restore states
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [validationErrors, setValidationErrors] = useState<string[] | null>(null);
  const [preview, setPreview] = useState<BackupPreview | null>(null);
  const [pendingEnvelope, setPendingEnvelope] = useState<BackupEnvelope | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const [restoreSuccess, setRestoreSuccess] = useState<string | null>(null);
  const [restoreError, setRestoreError] = useState<string | null>(null);

  // 1. Handle Export
  const handleExport = async () => {
    try {
      setIsExporting(true);
      setExportSuccess(null);
      const { filename, sizeBytes } = await backupService.downloadBackup();
      const kb = (sizeBytes / 1024).toFixed(1);
      setExportSuccess(`Archive exported as ${filename} (${kb} KB).`);
    } catch (err) {
      console.error("Export failed", err);
    } finally {
      setIsExporting(false);
    }
  };

  // 2. Handle File Selection & Validation
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSelectedFile(file);
    setValidationErrors(null);
    setPreview(null);
    setPendingEnvelope(null);
    setConfirmed(false);
    setRestoreSuccess(null);
    setRestoreError(null);

    // Guard file size before reading into memory
    if (file.size > MAX_BACKUP_FILE_SIZE_BYTES) {
      const mb = (file.size / (1024 * 1024)).toFixed(1);
      const maxMb = (MAX_BACKUP_FILE_SIZE_BYTES / (1024 * 1024)).toFixed(0);
      setValidationErrors([
        `File size exceeds maximum permitted limit (${mb} MB selected; maximum allowed is ${maxMb} MB). Please select a valid CURIO archive.`,
      ]);
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const result = backupService.parseAndValidateBackupFile(content, file.name);

      if (result.valid && result.envelope && result.preview) {
        setPreview(result.preview);
        setPendingEnvelope(result.envelope);
        setValidationErrors(null);
      } else {
        setValidationErrors(result.errors || ["Failed to validate backup archive."]);
        setPreview(null);
        setPendingEnvelope(null);
      }
    };

    reader.onerror = () => {
      setValidationErrors(["Failed to read file from disk."]);
    };

    reader.readAsText(file);
  };

  // 3. Clear selected file / preview
  const handleClearFile = () => {
    setSelectedFile(null);
    setPreview(null);
    setPendingEnvelope(null);
    setValidationErrors(null);
    setConfirmed(false);
    setRestoreError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // 4. Handle Restore Execution
  const handleRestore = async () => {
    if (!pendingEnvelope || !confirmed) return;

    try {
      setIsRestoring(true);
      setRestoreError(null);
      await backupService.restoreBackup(pendingEnvelope);

      setRestoreSuccess(
        `Archive restored successfully! ${pendingEnvelope.data.mediaItems.length} works, ${pendingEnvelope.data.collections.length} collections, and ${pendingEnvelope.data.reflections.length} reflections are now active.`
      );
      handleClearFile();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Restoration transaction failed and was rolled back.";
      setRestoreError(msg);
    } finally {
      setIsRestoring(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* ── EXPORT ARCHIVE SECTION ───────────────────────────────────── */}
      <div className="p-5 rounded border border-[#E3D9C6] bg-[#FDFBF7]">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded bg-[#F1E7D3] border border-[#D7C5A6] flex items-center justify-center text-brass shrink-0 mt-0.5">
              <Download className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-base text-walnut">
                Export Complete Archive
              </h3>
              <p className="text-xs font-sans text-mahogany mt-1 leading-relaxed">
                Download a complete, portable JSON backup of your cabinet. Includes all books, films, tracking progress, ratings, reflections, progress milestones, and curated collections.
              </p>
              {exportSuccess && (
                <div className="mt-3 flex items-center gap-1.5 text-xs font-sans text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>{exportSuccess}</span>
                </div>
              )}
            </div>
          </div>

          <button
            onClick={handleExport}
            disabled={isExporting}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-walnut text-[#F1E7D3] hover:bg-[#3D2F22] rounded text-xs font-sans font-medium transition-colors shadow-sm shrink-0 disabled:opacity-50"
          >
            {isExporting ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-brass" />
            ) : (
              <Download className="w-3.5 h-3.5 text-brass" />
            )}
            <span>{isExporting ? "Generating..." : "Download Backup"}</span>
          </button>
        </div>
      </div>

      {/* ── RESTORE ARCHIVE SECTION ─────────────────────────────────── */}
      <div className="p-5 rounded border border-[#E3D9C6] bg-[#FDFBF7]">
        <div className="flex items-start gap-3 mb-4">
          <div className="w-9 h-9 rounded bg-[#F1E7D3] border border-[#D7C5A6] flex items-center justify-center text-brass shrink-0 mt-0.5">
            <Upload className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-serif font-bold text-base text-walnut">
              Restore Archive from Backup
            </h3>
            <p className="text-xs font-sans text-mahogany mt-1 leading-relaxed">
              Import a previously exported CURIO JSON backup. The archive will be strictly validated before any local changes are applied.
            </p>
          </div>
        </div>

        {/* Global Restore Success Notification */}
        {restoreSuccess && (
          <div className="mb-4 flex items-start gap-2 text-xs font-sans text-emerald-900 bg-emerald-50 border border-emerald-300 p-3 rounded">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Restoration Complete</p>
              <p className="mt-0.5 text-emerald-800">{restoreSuccess}</p>
            </div>
          </div>
        )}

        {/* Global Restore Transaction Failure Error */}
        {restoreError && (
          <div className="mb-4 flex items-start gap-2 text-xs font-sans text-red-900 bg-red-50 border border-red-300 p-3 rounded">
            <AlertTriangle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Restore Failed (Transaction Rolled Back)</p>
              <p className="mt-0.5 text-red-800">{restoreError}</p>
            </div>
          </div>
        )}

        {/* File Selector Input */}
        <div className="flex items-center gap-3">
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            id="curio-backup-file-input"
            className="hidden"
          />
          <label
            htmlFor="curio-backup-file-input"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#F1E7D3] text-walnut border border-[#D7C5A6] hover:bg-[#E8DFCF] rounded text-xs font-sans font-medium transition-colors cursor-pointer shadow-sm"
          >
            <Upload className="w-3.5 h-3.5 text-brass" />
            <span>Select JSON Backup File</span>
          </label>

          {selectedFile && (
            <div className="flex items-center gap-2 text-xs font-sans text-walnut bg-white border border-[#E3D9C6] px-2.5 py-1.5 rounded">
              <FileText className="w-3.5 h-3.5 text-brass" />
              <span className="font-medium truncate max-w-xs">{selectedFile.name}</span>
              <button
                onClick={handleClearFile}
                className="text-mahogany hover:text-red-700 ml-1 p-0.5 rounded-full"
                title="Cancel file"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          )}
        </div>

        {/* Validation Errors List */}
        {validationErrors && validationErrors.length > 0 && (
          <div className="mt-4 p-4 rounded bg-red-50 border border-red-200 text-xs font-sans text-red-900">
            <div className="flex items-center gap-1.5 font-bold mb-2 text-red-800">
              <AlertTriangle className="w-4 h-4 text-red-600" />
              <span>Backup File Rejected — Validation Errors:</span>
            </div>
            <ul className="list-disc list-inside space-y-1 text-red-800/90 pl-1">
              {validationErrors.map((err, idx) => (
                <li key={idx}>{err}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Valid Restore Preview & Confirmation Panel */}
        {preview && pendingEnvelope && (
          <div className="mt-5 p-4 rounded border border-brass/50 bg-[#FFFDF9] space-y-4">
            <div className="border-b border-[#F1E7D3] pb-3 flex items-start justify-between">
              <div>
                <span className="text-[10px] uppercase font-sans tracking-widest text-brass font-bold">
                  Backup Inspection Verified
                </span>
                <h4 className="font-serif font-bold text-lg text-walnut mt-0.5">
                  Ready to Restore Archive
                </h4>
                <p className="text-xs font-sans text-mahogany mt-0.5">
                  Exported on {new Date(preview.exportedAt).toLocaleString("en-GB", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })} &middot; Schema v{preview.schemaVersion}
                </p>
              </div>

              <span className="text-[11px] font-sans px-2 py-0.5 rounded bg-[#F1E7D3] text-walnut border border-[#D7C5A6]">
                Format v{preview.version}
              </span>
            </div>

            {/* Counts Breakdown Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              <div className="p-2.5 rounded bg-white border border-[#E3D9C6] flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-brass shrink-0" />
                <div>
                  <div className="font-serif font-bold text-sm text-walnut">
                    {preview.counts.booksCount}
                  </div>
                  <div className="text-[10px] font-sans text-mahogany">Books</div>
                </div>
              </div>

              <div className="p-2.5 rounded bg-white border border-[#E3D9C6] flex items-center gap-2">
                <Film className="w-4 h-4 text-burgundy shrink-0" />
                <div>
                  <div className="font-serif font-bold text-sm text-walnut">
                    {preview.counts.moviesCount}
                  </div>
                  <div className="text-[10px] font-sans text-mahogany">Films</div>
                </div>
              </div>

              <div className="p-2.5 rounded bg-white border border-[#E3D9C6] flex items-center gap-2">
                <Bookmark className="w-4 h-4 text-brass shrink-0" />
                <div>
                  <div className="font-serif font-bold text-sm text-walnut">
                    {preview.counts.reflectionsCount}
                  </div>
                  <div className="text-[10px] font-sans text-mahogany">Reflections</div>
                </div>
              </div>

              <div className="p-2.5 rounded bg-white border border-[#E3D9C6] flex items-center gap-2">
                <FolderOpen className="w-4 h-4 text-brass shrink-0" />
                <div>
                  <div className="font-serif font-bold text-sm text-walnut">
                    {preview.counts.collectionsCount}
                  </div>
                  <div className="text-[10px] font-sans text-mahogany">Collections</div>
                </div>
              </div>

              <div className="p-2.5 rounded bg-white border border-[#E3D9C6] flex items-center gap-2">
                <Tower className="w-4 h-4 text-brass shrink-0" />
                <div>
                  <div className="font-serif font-bold text-sm text-walnut">
                    {preview.counts.progressEventsCount}
                  </div>
                  <div className="text-[10px] font-sans text-mahogany">Progress Events</div>
                </div>
              </div>

              <div className="p-2.5 rounded bg-white border border-[#E3D9C6] flex items-center gap-2">
                <FileText className="w-4 h-4 text-brass shrink-0" />
                <div>
                  <div className="font-serif font-bold text-sm text-walnut">
                    {preview.counts.collectionItemsCount}
                  </div>
                  <div className="text-[10px] font-sans text-mahogany">Associations</div>
                </div>
              </div>
            </div>

            {/* Critical Replacement Warning Alert */}
            <div className="p-3 rounded bg-amber-50 border border-amber-300 text-xs font-sans text-amber-900 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-amber-950">
                  Full Replacement Notice
                </p>
                <p className="mt-0.5 text-amber-900 leading-relaxed">
                  Restoring will replace all current library records, collections, and reflections in this browser with the records from this backup file. Any unexported records will be permanently overwritten.
                </p>
              </div>
            </div>

            {/* Explicit Confirmation Checkbox */}
            <div className="pt-2">
              <label className="flex items-start gap-2 cursor-pointer text-xs font-sans text-walnut select-none">
                <input
                  type="checkbox"
                  aria-label="I understand that this action replaces all local data in this browser with the backup contents."
                  checked={confirmed}
                  onChange={(e) => setConfirmed(e.target.checked)}
                  className="mt-0.5 rounded border-[#D7C5A6] text-walnut focus:ring-brass"
                />
                <span>
                  I understand that this action replaces all local data in this browser with the backup contents.
                </span>
              </label>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#F1E7D3]">
              <button
                type="button"
                onClick={handleClearFile}
                disabled={isRestoring}
                className="px-3 py-1.5 border border-[#D7C5A6] text-mahogany hover:text-walnut hover:bg-[#F8F5EF] rounded text-xs font-sans font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleRestore}
                disabled={!confirmed || isRestoring}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-burgundy hover:bg-[#602E2E] text-white rounded text-xs font-sans font-medium transition-colors shadow-sm disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {isRestoring ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin text-white" />
                    <span>Restoring Database...</span>
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 text-white" />
                    <span>Restore Archive</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
