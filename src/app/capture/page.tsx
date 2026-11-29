import { Suspense } from "react";
import { QuickCaptureView } from "@/features/capture/components/QuickCaptureView";

export default function CapturePage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-2xl mx-auto p-12 text-center text-walnut/60 font-serif">
          Opening Archive Vault...
        </div>
      }
    >
      <QuickCaptureView />
    </Suspense>
  );
}
