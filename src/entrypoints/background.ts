import { browser } from "wxt/browser";
import { ERAGEAR_APP_HOST_MATCHES } from "@/constants/hosts";
import { buildGoogleSearchUrl } from "@/constants/eragear";
import { AI_SITES } from "@/constants/ai-sites";
import {
  type EragearReceiveSearchMessage,
  type ExtractContentRequest,
  isNonEmptyString,
  isSearchResults,
} from "@/utils/extension-protocol";
import { isNoReceiverError } from "@/utils/extension-errors";

export default defineBackground(() => {
  browser.commands.onCommand.addListener((command) => {
    if (command !== "quick-clip-page") {
      return;
    }
    handleQuickClip().catch((error) => {
      console.error("Failed to execute quick clip:", error);
    });
  });

  browser.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (!message || typeof message !== "object") {
      return false;
    }

    switch (message.type) {
      case "CMD_SEARCH": {
        if (!isNonEmptyString(message.query)) {
          sendResponse({ success: false, error: "Invalid query" });
          return false;
        }
        const url = buildGoogleSearchUrl(message.query);
        browser.tabs
          .create({ url, active: true })
          .then(() => sendResponse({ success: true }))
          .catch((error) =>
            sendResponse({
              success: false,
              error: (error as Error).message,
            }),
          );
        return true;
      }
      case "CMD_FORWARD_SEARCH_RESULTS": {
        if (!isSearchResults(message.data)) {
          sendResponse({ success: false, error: "Invalid results payload" });
          return false;
        }
        forwardSearchResults(message.data)
          .then(() => sendResponse({ success: true }))
          .catch((error) =>
            sendResponse({
              success: false,
              error: (error as Error).message,
            }),
          );
        return true;
      }
      case "CMD_REQUEST_AI": {
        // Extract originTabId per-request — no shared mutable state
        const originTabId: number | null =
          typeof message.originTabId === "number" ? message.originTabId : null;
        handleAIRequest(
          message.provider,
          message.prompt,
          originTabId,
          sendResponse,
        );
        return true;
      }
      case "AI_STREAM_CHUNK": {
        // Route using originTabId carried by the chunk, not a singleton
        const targetTabId: number | null =
          typeof message.originTabId === "number" ? message.originTabId : null;
        if (targetTabId != null) {
          browser.tabs
            .sendMessage(targetTabId, {
              action: "AI_RESPONSE",
              provider: message.provider,
              text: message.text,
              streaming: !message.done,
              done: message.done,
            })
            .catch((err) => {
              if (!isNoReceiverError(err)) {
                console.warn(
                  "[Background] Failed to forward stream chunk:",
                  err,
                );
              }
            });
        } else {
          console.warn(
            "[Background] AI_STREAM_CHUNK received without originTabId — cannot route to origin tab",
          );
        }
        return false;
      }
      case "RETURN_TO_ORIGIN_TAB": {
        // Route using originTabId carried by the message
        const targetTabId: number | null =
          typeof message.originTabId === "number" ? message.originTabId : null;
        if (targetTabId != null) {
          browser.tabs.update(targetTabId, { active: true }).then(() => {
            console.log(
              "[Background] Returned to origin tab:",
              targetTabId,
            );
          });
        } else {
          console.warn(
            "[Background] RETURN_TO_ORIGIN_TAB received without originTabId — cannot navigate",
          );
        }
        return false;
      }
      default:
        return false;
    }
  });
});

async function handleQuickClip() {
  const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) {
    return;
  }

  const message: ExtractContentRequest = { type: "CMD_EXTRACT_CONTENT" };

  try {
    await browser.tabs.sendMessage(tab.id, message);
  } catch (error) {
    if (isNoReceiverError(error)) {
      console.warn("Quick clip skipped: no content script on this page.");
      return;
    }
    throw error;
  }
}

async function forwardSearchResults(
  results: EragearReceiveSearchMessage["data"],
) {
  const tabs = await browser.tabs.query({ url: ERAGEAR_APP_HOST_MATCHES });
  const payload: EragearReceiveSearchMessage = {
    type: "ERAGEAR_RECEIVE_SEARCH",
    data: results,
  };

  await Promise.all(
    tabs
      .filter((tab) => tab.id)
      .map((tab) =>
        browser.tabs.sendMessage(tab.id as number, payload).catch((error) => {
          if (!isNoReceiverError(error)) {
            console.warn("Failed to send to tab", tab.id, error);
          }
        }),
      ),
  );
}

async function handleAIRequest(
  provider: string,
  prompt: string,
  originTabId: number | null,
  sendResponse: (response: {
    success: boolean;
    error?: string;
    tabId?: number;
  }) => void,
) {
  try {
    const siteConfig = AI_SITES[provider.toLowerCase()];
    if (!siteConfig) {
      sendResponse({
        success: false,
        error: `Unsupported AI provider: ${provider}`,
      });
      return;
    }

    const urlMatch = siteConfig.matches[0].replace(/\*/g, "");
    const tabs = await browser.tabs.query({ url: siteConfig.matches });

    let targetTabId: number;

    if (tabs.length > 0) {
      targetTabId = tabs[0].id!;
    } else {
      const newTab = await browser.tabs.create({
        url: urlMatch,
        active: false,
      });
      targetTabId = newTab.id!;

      await new Promise<void>((resolve) => {
        const timeout = setTimeout(() => resolve(), 3000);

        const listener = (tabId: number, changeInfo: { status?: string }) => {
          if (tabId === targetTabId && changeInfo.status === "complete") {
            clearTimeout(timeout);
            browser.tabs.onUpdated.removeListener(listener);
            resolve();
          }
        };

        browser.tabs.onUpdated.addListener(listener);
      });
    }

    // Forward the request to the AI site tab, carrying originTabId for response routing
    const response = await browser.tabs.sendMessage(targetTabId, {
      action: "ASK_AI",
      provider,
      prompt,
      originTabId,
    });

    if (response?.success) {
      sendResponse({ success: true, tabId: targetTabId });
    } else {
      sendResponse({
        success: false,
        error: response?.error || "Failed to send AI request",
      });
    }
  } catch (error) {
    sendResponse({ success: false, error: (error as Error).message });
  }
}
