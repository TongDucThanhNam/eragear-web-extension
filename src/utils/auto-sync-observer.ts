import type { AISiteConfig, AISiteSettings } from "@/constants/ai-sites";
import type { Message } from "@/utils/ai-site-handler";

/**
 * LEVEL 2: ENHANCED AUTO-SYNC (SAFE)
 *
 * Auto-sync khi AI trả lời xong với user controls
 * Tuân thủ WXT Best Practices:
 * - svc-register-listeners-synchronously
 * - msg-type-safe-messaging
 * - store-batch-operations
 * - store-watch-for-changes
 * - ui-cleanup-on-unmount
 * - ui-use-shadow-dom
 */

export interface AutoSyncState {
  isActive: boolean;
  lastSyncTime: number;
  syncCount: number;
  errorCount: number;
}

export interface AutoSyncConfig {
  enabled: boolean;
  throttleMs: number;
  notifyUser: boolean;
  showProgress: boolean;
}

/**
 * Setup auto-sync observer cho AI sites
 * Detects new assistant messages và auto-syncs
 */
export async function setupAutoSync(
  config: AISiteConfig,
  siteSettings: { enableAutoSync?: boolean },
  getCurrentSettings: () => Promise<AISiteSettings>,
  onSync: (messages: Message[]) => Promise<void>,
): Promise<() => void> {
  // Check if auto-sync enabled
  if (!siteSettings.enableAutoSync) {
    console.log("[Auto-Sync] Disabled for site:", config.name);
    return () => {};
  }

  // Throttle control
  const state: AutoSyncState = {
    isActive: true,
    lastSyncTime: 0,
    syncCount: 0,
    errorCount: 0,
  };

  // Wait for chat container
  const chatContainer = await waitForChatContainer();
  if (!chatContainer) {
    console.warn("[Auto-Sync] Chat container not found");
    return () => {};
  }

  // Create observer với cleanup on invalidation
  const observer = new MutationObserver(async (mutations) => {
    if (!state.isActive) return;

    // Check throttle
    const now = Date.now();
    const currentSettings = await getCurrentSettings();
    const throttleMs = currentSettings.autoSyncThrottle || 5000;

    if (now - state.lastSyncTime < throttleMs) {
      console.log("[Auto-Sync] Throttled, skipping");
      return;
    }

    // Process mutations
    for (const mutation of mutations) {
      if (mutation.type !== "childList") continue;

      for (const node of mutation.addedNodes) {
        if (node instanceof HTMLElement) {
          const role = node.getAttribute("data-message-author-role");

          // Detect new assistant message
          if (role === "assistant") {
            console.log("[Auto-Sync] New assistant message detected");

            // Wait for full render
            setTimeout(() => {
              handleAutoSync(config, state, currentSettings, onSync);
            }, 2000); // 2s delay for render
          }
        }
      }
    }
  });

  // Start observing
  console.log("[Auto-Sync] Starting observer for:", config.name);
  observer.observe(chatContainer, {
    childList: true,
    subtree: true,
  });

  // Return cleanup function
  return () => {
    console.log("[Auto-Sync] Stopping observer for:", config.name);
    state.isActive = false;
    observer.disconnect();
  };
}

/**
 * Handle auto-sync logic
 */
async function handleAutoSync(
  config: AISiteConfig,
  state: AutoSyncState,
  settings: AISiteSettings,
  onSync: (messages: Message[]) => Promise<void>,
) {
  if (!state.isActive) return;

  try {
    console.log("[Auto-Sync] Extracting conversation...");

    // Extract conversation (reuse existing logic)
    const { extractConversation } = await import("@/utils/ai-site-handler");
    const messages = extractConversation(config);

    if (messages.length === 0) {
      console.log("[Auto-Sync] No messages to sync");
      return;
    }

    console.log("[Auto-Sync] Syncing", messages.length, "messages");

    // Execute sync callback
    await onSync(messages);

    // Update state
    state.lastSyncTime = Date.now();
    state.syncCount++;

    // Show notification if enabled
    if (settings.autoSyncNotify) {
      showAutoSyncNotification(messages.length, state.syncCount);
    }
  } catch (error) {
    console.error("[Auto-Sync] Failed:", error);
    state.errorCount++;

    // Stop after too many errors
    if (state.errorCount >= 3) {
      console.error("[Auto-Sync] Too many errors, stopping");
      state.isActive = false;
    }
  }
}

/**
 * Wait for chat container to load
 */
async function waitForChatContainer(): Promise<HTMLElement | null> {
  return new Promise((resolve) => {
    // Check immediate
    const container = document.querySelector(
      '[data-message-author-role="assistant"]',
    )?.parentElement;
    if (container) {
      resolve(container as HTMLElement);
      return;
    }

    // Wait with observer
    const observer = new MutationObserver(() => {
      const el = document.querySelector(
        '[data-message-author-role="assistant"]',
      )?.parentElement;
      if (el) {
        observer.disconnect();
        resolve(el as HTMLElement);
      }
    });

    observer.observe(document.body, { childList: true, subtree: true });

    // Timeout after 10s
    setTimeout(() => {
      observer.disconnect();
      resolve(null);
    }, 10000);
  });
}

/**
 * Show auto-sync notification
 */
function showAutoSyncNotification(messageCount: number, syncCount: number) {
  // Create temporary notification element
  const notification = document.createElement("div");
  notification.className = "eragear-auto-sync-notification";
  notification.style.cssText = `
		position: fixed;
		top: 20px;
		right: 20px;
		background: #10b981;
		color: white;
		padding: 12px 16px;
		border-radius: 8px;
		font-family: system-ui;
		font-size: 14px;
		box-shadow: 0 2px 8px rgba(0,0,0,0.2);
		z-index: 999999;
		animation: slideIn 0.3s ease-out;
	`;
  notification.innerHTML = `
		✅ Auto-synced ${messageCount} messages
		<br>
		<small>Total: ${syncCount}</small>
		<button onclick="this.parentElement.remove()" style="margin-left:10px;padding:4px 8px;background:white;color:#10b981;border:none;border-radius:4px;cursor:pointer;">Close</button>
	`;

  document.body.appendChild(notification);

  // Auto-remove after 3s
  setTimeout(() => {
    notification.remove();
  }, 3000);
}

/**
 * Stop auto-sync (user control)
 */
export function stopAutoSync(cleanup: () => void) {
  cleanup();
}

/**
 * Check if auto-sync should run
 */
export function shouldAutoSync(
  config: AISiteConfig,
  settings: AISiteSettings,
): boolean {
  const siteSettings = settings.sites[config.name.toLowerCase()];
  return settings.enableAutoSync && siteSettings?.enableAutoSync !== false;
}
