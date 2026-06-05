import { browser } from "wxt/browser";
import {
  getAISiteForUrl,
  getQueryFromUrl,
} from "@/constants/ai-sites";
import {
  detectAndSubmitPrompt,
  injectActionButtons,
  injectTextAndWaitForHumanApprove,
  setupStreamingObserver,
} from "@/utils/ai-site-handler";
import { aiSiteSettings } from "@/utils/ai-site-storage";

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
  main(ctx) {
    console.log("[AI Sites Content Script] Loaded for:", window.location.href);

    let streamCleanup: (() => void) | null = null;
    const site = getAISiteForUrl(window.location.href);

    const handleSaveToEragear = (text: string) => {
      browser.runtime.sendMessage({
        type: "ERAGEAR_RECEIVE_READ",
        data: {
          title: "AI Response Capture",
          source: window.location.hostname,
          content: text,
          tags: ["ai", "captured"],
        },
      });
    };

    // Listen for messages from background (when user triggers AI from another page)
    browser.runtime.onMessage.addListener((message, _sender, sendResponse) => {
      if (message.action === "ASK_AI") {
        const originTabId: number | null =
          typeof message.originTabId === "number" ? message.originTabId : null;
        handleAIRequest(message.provider, message.prompt, originTabId)
          .then((result) => sendResponse(result))
          .catch((error) =>
            sendResponse({ success: false, error: error.message }),
          );
        return true;
      }
      return false;
    });

    // Initial injection and observer for action buttons
    if (site) {
      injectActionButtons(site, handleSaveToEragear);
      const uiObserver = new MutationObserver(() => {
        injectActionButtons(site, handleSaveToEragear);
      });
      uiObserver.observe(document.body, { childList: true, subtree: true });

      ctx.onInvalidated(() => uiObserver.disconnect());
    }

    const handleAIRequest = async (
      provider: string,
      prompt: string,
      originTabId: number | null,
    ): Promise<{ success: boolean; error?: string }> => {
      const site = getAISiteForUrl(window.location.href);
      if (!site) {
        return { success: false, error: "No site detected" };
      }

      // Cleanup previous observer if any
      if (streamCleanup) streamCleanup();

      // Setup streaming bridge — include originTabId in each chunk for request-scoped routing
      streamCleanup = setupStreamingObserver(
        site,
        (text, isDone) => {
          browser.runtime.sendMessage({
            type: "AI_STREAM_CHUNK",
            provider: provider.toLowerCase(),
            text,
            done: isDone,
            originTabId,
            timestamp: new Date().toISOString(),
          });

          if (isDone && streamCleanup) {
            streamCleanup();
            streamCleanup = null;
          }
        },
      );

      const settings = await aiSiteSettings.getValue();
      const siteSettings = settings.sites[site.name.toLowerCase()] || {};

      // Check if Human Approve mode is enabled
      const useHumanApprove =
        settings.humanApprove || siteSettings.humanApprove;

      if (useHumanApprove) {
        console.log("[AI Sites Content Script] Using Human Approve mode");
        const result = await injectTextAndWaitForHumanApprove(
          site,
          prompt,
          originTabId,
        );
        return { success: result };
      }

      // Fall back to auto-submit
      if (!settings.enableAutoSubmit && !siteSettings.enableAutoSubmit) {
        console.log("[AI Sites Content Script] Auto-submit disabled");
        return { success: false, error: "Auto-submit disabled" };
      }

      const delay = settings.autoSubmitDelay || 1500;
      console.log(
        "[AI Sites Content Script] Using Auto-submit in",
        delay,
        "ms",
      );
      const result = await detectAndSubmitPrompt(site, delay);
      return { success: result };
    };

    const handleAutoSubmit = async () => {
      const site = getAISiteForUrl(window.location.href);
      if (!site) {
        console.log("[AI Sites Content Script] No site detected for URL");
        return;
      }

      console.log("[AI Sites Content Script] Site detected:", site.name);

      const settings = await aiSiteSettings.getValue();
      const siteSettings = settings.sites[site.name.toLowerCase()] || {};

      // Skip if Human Approve is enabled (we only handle URL-based queries in auto mode)
      const useHumanApprove =
        settings.humanApprove || siteSettings.humanApprove;
      if (useHumanApprove) {
        console.log(
          "[AI Sites Content Script] Human Approve enabled, skipping auto-submit",
        );
        return;
      }

      if (!settings.enableAutoSubmit && !siteSettings.enableAutoSubmit) {
        console.log("[AI Sites Content Script] Auto-submit disabled");
        return;
      }

      const query = getQueryFromUrl(window.location.href, site.urlParam);
      if (!query) {
        console.log("[AI Sites Content Script] No query parameter found");
        return;
      }

      console.log("[AI Sites Content Script] Query found:", query);
      const delay = settings.autoSubmitDelay || 1500;
      console.log(
        "[AI Sites Content Script] Will submit in",
        delay,
        "ms",
      );
      await detectAndSubmitPrompt(site, delay);
    };

    const handleStorageChange = (
      changes: Record<string, { oldValue?: unknown; newValue?: unknown }>,
    ) => {
      if (changes.aiSiteSettings) {
        console.log("[AI Sites Content Script] Settings updated");
      }
    };

    handleAutoSubmit().catch(console.error);

    browser.storage.onChanged.addListener(handleStorageChange);

    ctx.onInvalidated(() => {
      console.log("[AI Sites Content Script] Invalidated");
      browser.storage.onChanged.removeListener(handleStorageChange);
      if (streamCleanup) streamCleanup();
    });
  },
});
