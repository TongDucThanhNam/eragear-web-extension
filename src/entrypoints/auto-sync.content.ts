import {
  getAISiteForUrl,
  type AISiteSettings,
} from "@/constants/ai-sites";
import {
  formatConversationToMarkdown,
  type Message,
} from "@/utils/ai-site-handler";
import {
  setupAutoSync,
  shouldAutoSync,
} from "@/utils/auto-sync-observer";
import { aiSiteSettings } from "@/utils/ai-site-storage";
import { browser } from "wxt/browser";
import { ERAGEAR_APP_HOST_MATCHES } from "@/constants/hosts";

export default defineContentScript({
  matches: [
    "*://chatgpt.com/*",
    "*://chat.openai.com/*",
    "*://claude.ai/*",
    "*://gemini.google.com/*",
    "*://grok.x.ai/*",
    "*://chat.deepseek.com/*",
  ],
  runAt: "document_idle",
  cssInjectionMode: "ui",

  main(ctx) {
    console.log("[Auto-Sync Content Script] Loaded for:", window.location.href);

    let cleanup: (() => void) | null = null;

    /**
     * Sync conversation to Eragear tab
     */
    const syncToEragear = async (messages: Message[]) => {
      if (messages.length === 0) return;

      console.log("[Auto-Sync] Syncing to Eragear...");

      try {
        // Format as markdown
        const markdown = formatConversationToMarkdown(messages);

        // Find Eragear tab
        const tabs = await browser.tabs.query({
          url: ERAGEAR_APP_HOST_MATCHES,
        });

        if (tabs.length === 0) {
          console.log("[Auto-Sync] No Eragear tab found, skipping");
          return;
        }

        // Send to Eragear via bridge
        const message = {
          type: "ERAGEAR_RECEIVE_READ",
          data: {
            content: markdown,
            metadata: {
              title: `Auto-synced conversation`,
              url: window.location.href,
              created: new Date().toISOString(),
            },
          },
        };

        await browser.tabs.sendMessage(tabs[0].id as number, message);
        console.log("[Auto-Sync] Successfully sent to Eragear");
      } catch (error) {
        console.error("[Auto-Sync] Failed to sync:", error);
      }
    };

    /**
     * Initialize auto-sync
     */
    const initAutoSync = async () => {
      const site = getAISiteForUrl(window.location.href);
      if (!site) {
        console.log("[Auto-Sync] No site detected");
        return;
      }

      console.log("[Auto-Sync] Initializing for:", site.name);

      const settings = (await aiSiteSettings.getValue()) as AISiteSettings;

      if (!shouldAutoSync(site, settings)) {
        console.log("[Auto-Sync] Auto-sync disabled for this site");
        return;
      }

      // Get site-specific settings
      const siteSettings = settings.sites[site.name.toLowerCase()] || {};

      // Setup observer
      cleanup = await setupAutoSync(
        site,
        { enableAutoSync: siteSettings.enableAutoSync },
        () => aiSiteSettings.getValue(),
        syncToEragear,
      );

      console.log("[Auto-Sync] Auto-sync started");
    };

    /**
     * Handle storage changes
     */
    const handleStorageChange = (
      changes: Record<string, { oldValue?: unknown; newValue?: unknown }>,
    ) => {
      if (changes.aiSiteSettings) {
        console.log("[Auto-Sync] Settings changed, reinitializing...");

        // Stop existing auto-sync
        if (cleanup) {
          cleanup();
          cleanup = null;
        }

        // Re-initialize with new settings
        initAutoSync().catch(console.error);
      }
    };

    /**
     * Handle user stop command
     */
    const handleStopCommand = () => {
      if (cleanup) {
        console.log("[Auto-Sync] Stopped by user command");
        cleanup();
        cleanup = null;
      }
    };

    // Initialize
    initAutoSync().catch(console.error);

    // Listen for changes
    browser.storage.onChanged.addListener(handleStorageChange);

    // Listen for stop command (could be from popup or keyboard)
    browser.commands.onCommand.addListener((command) => {
      if (command === "stop-auto-sync") {
        handleStopCommand();
      }
    });

    // Cleanup on invalidate
    ctx.onInvalidated(() => {
      console.log("[Auto-Sync] Content script invalidated");

      if (cleanup) {
        cleanup();
        cleanup = null;
      }

      browser.storage.onChanged.removeListener(handleStorageChange);
    });
  },
});
