"use client";

import { useState } from "react";
import { Settings, Database, ShieldCheck, HardDrive } from "lucide-react";
import { BackupRestoreSection } from "@/features/settings/components/BackupRestoreSection";

export default function SettingsPage() {
  const [persistedStatus, setPersistedStatus] = useState<string | null>(null);

  const requestPersistentStorage = async () => {
    if (typeof window !== "undefined" && navigator.storage && navigator.storage.persist) {
      const isPersisted = await navigator.storage.persist();
      setPersistedStatus(
        isPersisted
          ? "Browser persistent storage granted! Your archive is protected from eviction."
          : "Persistent storage could not be granted by the browser."
      );
    } else {
      setPersistedStatus("Storage persistence API is not supported by this browser.");
    }
  };

  return (
    <div className="space-y-8 max-w-3xl mx-auto animate-in fade-in duration-300">
      <section className="rounded-sm border border-[#E3D9C6] bg-white p-8 shadow-sm">
        <div className="flex items-center gap-3 pb-4 mb-6 border-b border-[#E8DFCF]">
          <div className="w-10 h-10 rounded bg-[#F1E7D3] flex items-center justify-center text-brass">
            <Settings className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-serif text-2xl font-bold text-walnut">
              Archive Settings &amp; Data Control
            </h1>
            <p className="text-xs font-sans text-mahogany">
              Local-first single-user application configuration &amp; data portability
            </p>
          </div>
        </div>

        <div className="space-y-6">
          {/* Data Portability (Backup & Restore) */}
          <div>
            <h2 className="text-xs uppercase font-sans tracking-widest text-brass font-bold mb-3">
              Data Portability &amp; Backups
            </h2>
            <BackupRestoreSection />
          </div>

          <hr className="border-[#E8DFCF]" />

          {/* Storage Information */}
          <div className="p-4 rounded border border-[#E3D9C6] bg-[#FDFBF7]">
            <div className="flex items-start gap-3">
              <Database className="w-5 h-5 text-brass mt-0.5" />
              <div>
                <h3 className="font-serif font-bold text-base text-walnut">
                  Local-First IndexedDB Engine
                </h3>
                <p className="text-xs font-sans text-mahogany mt-1 leading-relaxed">
                  Your personal library is stored strictly within this browser using IndexedDB. No cloud servers, external databases, or third-party accounts are used.
                </p>
                <div className="mt-3">
                  <button
                    onClick={requestPersistentStorage}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-walnut text-[#F1E7D3] rounded text-xs font-sans hover:bg-[#3D2F22] transition-colors"
                  >
                    <HardDrive className="w-3.5 h-3.5 text-brass" />
                    <span>Request Browser Storage Persistence</span>
                  </button>
                  {persistedStatus && (
                    <p className="text-xs font-sans text-brass mt-2 font-medium">
                      {persistedStatus}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Privacy & Security */}
          <div className="p-4 rounded border border-[#E3D9C6] bg-[#FDFBF7]">
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-brass mt-0.5" />
              <div>
                <h3 className="font-serif font-bold text-base text-walnut">
                  Data Sovereignty &amp; Privacy
                </h3>
                <p className="text-xs font-sans text-mahogany mt-1 leading-relaxed">
                  CURIO does not track user behavior or share your reading and movie habits. Complete JSON export and restoration is available above to ensure your records can be transferred or preserved anytime.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
