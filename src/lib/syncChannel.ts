/**
 * Cross-tab synchronization channel using the browser BroadcastChannel API.
 * Propagates archive restoration and mutation events across all open CURIO tabs.
 */

const CHANNEL_NAME = "curio_sync_channel";

export type CurioSyncMessage =
  | { type: "DATABASE_RESTORED" }
  | { type: "MEDIA_MUTATED" }
  | { type: "COLLECTION_MUTATED" };

class SyncChannel {
  private channel: BroadcastChannel | null = null;
  private listeners: Set<(msg: CurioSyncMessage) => void> = new Set();

  constructor() {
    if (typeof window !== "undefined" && "BroadcastChannel" in window) {
      try {
        this.channel = new BroadcastChannel(CHANNEL_NAME);
        this.channel.onmessage = (event: MessageEvent<CurioSyncMessage>) => {
          this.notifyListeners(event.data);
          // Dispatch window-level events in this tab so existing event listeners pick it up
          if (event.data?.type === "DATABASE_RESTORED") {
            window.dispatchEvent(new CustomEvent("curio:database-restored"));
          } else if (event.data?.type === "MEDIA_MUTATED") {
            window.dispatchEvent(new CustomEvent("curio:media-added"));
          }
        };
      } catch (e) {
        console.warn("BroadcastChannel initialization skipped", e);
      }
    }
  }

  broadcast(message: CurioSyncMessage) {
    // 1. Dispatch locally in the current window
    if (typeof window !== "undefined") {
      if (message.type === "DATABASE_RESTORED") {
        window.dispatchEvent(new CustomEvent("curio:database-restored"));
      } else if (message.type === "MEDIA_MUTATED") {
        window.dispatchEvent(new CustomEvent("curio:media-added"));
      }
    }

    // 2. Broadcast across separate browser tabs
    if (this.channel) {
      try {
        this.channel.postMessage(message);
      } catch (e) {
        console.warn("Failed to broadcast message to other tabs", e);
      }
    }
  }

  subscribe(listener: (msg: CurioSyncMessage) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notifyListeners(msg: CurioSyncMessage) {
    for (const listener of this.listeners) {
      try {
        listener(msg);
      } catch (e) {
        console.error("Error in sync channel listener", e);
      }
    }
  }
}

export const syncChannel = new SyncChannel();
