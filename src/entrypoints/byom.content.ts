import { browser } from "wxt/browser";
import { getAISiteForUrl, type AISiteConfig } from "@/constants/ai-sites";
import {
  submitPromptWithText,
  extractConversation,
} from "@/utils/ai-site-handler";

interface AskAIRequest {
  action: "ASK_AI";
  provider: string;
  prompt: string;
}

interface AskAIResponse {
  success: boolean;
  text?: string;
  error?: string;
  streaming?: boolean;
  chunk?: string;
}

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
  main() {
    console.log("[BYOM Content Script] Loaded for:", window.location.href);

    browser.runtime.onMessage.addListener(
      (request: AskAIRequest, _sender, sendResponse) => {
        if (request.action === "ASK_AI") {
          handleAIRequest(request.provider, request.prompt, sendResponse);
          return true;
        }
        return false;
      },
    );
  },
});

async function handleAIRequest(
  provider: string,
  prompt: string,
  sendResponse: (response: AskAIResponse) => void,
) {
  try {
    const site = getAISiteForUrl(window.location.href);
    if (!site) {
      sendResponse({
        success: false,
        error: `Unsupported AI site: ${provider}`,
      });
      return;
    }

    console.log("[BYOM] Submitting prompt to", provider);

    const submitted = await submitPromptWithText(site, prompt, 500);
    if (!submitted) {
      sendResponse({
        success: false,
        error: "Failed to submit prompt to AI",
      });
      return;
    }

    sendResponse({ success: true, streaming: true });

    await waitForResponse(site, (text, isChunk) => {
      browser.runtime
        .sendMessage({
          action: "AI_RESPONSE",
          provider,
          text,
          streaming: isChunk,
        } as AIResponseMessage)
        .catch(console.error);
    });

    browser.runtime
      .sendMessage({
        action: "AI_RESPONSE",
        provider,
        streaming: false,
        done: true,
      } as AIResponseMessage)
      .catch(console.error);
  } catch (error) {
    sendResponse({
      success: false,
      error: (error as Error).message,
    });
  }
}

async function waitForResponse(
  config: AISiteConfig,
  onUpdate: (text: string, isChunk: boolean) => void,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const targetNode = document.querySelector("main") || document.body;
    if (!targetNode) {
      reject(new Error("No target node found for mutation observer"));
      return;
    }

    let lastLength = 0;
    let isGenerating = true;

    const checkCompletion = () => {
      switch (config.extractStrategy) {
        case "chatgpt":
          return (
            document.querySelector('button[aria-label="Stop generating"]') ===
            null
          );
        case "claude":
          return document.querySelector('[data-is-streaming="true"]') === null;
        case "gemini":
          return document.querySelector(".generating") === null;
        default:
          return true;
      }
    };

    const updateResponse = () => {
      try {
        const messages = extractConversation(config);
        if (messages.length === 0) return;

        const lastAssistantMessage = messages
          .filter((m) => m.role === "assistant")
          .pop();
        if (!lastAssistantMessage) return;

        const currentText = lastAssistantMessage.content;

        if (currentText.length > lastLength) {
          const newChunk = currentText.slice(lastLength);
          onUpdate(newChunk, true);
          lastLength = currentText.length;
        }

        if (!isGenerating) {
          onUpdate(currentText, false);
          observer.disconnect();
          clearTimeout(observerTimeout);
          resolve();
        }
      } catch (error) {
        console.error("[BYOM] Error extracting response:", error);
      }
    };

    const observer = new MutationObserver(() => {
      if (!isGenerating) {
        isGenerating = checkCompletion();
        if (!isGenerating) {
          updateResponse();
        }
        return;
      }

      if (checkCompletion()) {
        isGenerating = false;
        updateResponse();
      } else {
        updateResponse();
      }
    });

    observer.observe(targetNode, {
      childList: true,
      subtree: true,
      characterData: true,
    });

    const observerTimeout = setTimeout(() => {
      observer.disconnect();
      updateResponse();
      resolve();
    }, 60000);
  });
}

interface AIResponseMessage {
  action: "AI_RESPONSE";
  provider: string;
  text?: string;
  streaming?: boolean;
  done?: boolean;
}
