// Gợi ý cải tiến cho auto-features

import type { AISiteConfig, AISiteSettings } from "@/constants/ai-sites";
import type { Message } from "./ai-site-handler";
import { submitPromptWithText, extractConversation } from "./ai-site-handler";

/**
 * AUTO-SYNC STRATEGY
 * Tự động sync mỗi khi có new assistant message
 */
export async function setupAutoSyncObserver(
  config: AISiteConfig,
  settings: AISiteSettings,
  onNewMessage: (message: Message) => void,
) {
  // Wait for chat container to load
  const chatContainer = await waitForElement(
    '[data-message-author-role="assistant"]',
    10000,
  );
  if (!chatContainer) return;

  // Observe new messages
  const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      if (mutation.type === "childList") {
        mutation.addedNodes.forEach((node) => {
          if (node instanceof HTMLElement) {
            const role = node.getAttribute("data-message-author-role");
            if (role === "assistant") {
              const content = extractMessageContent(node);
              onNewMessage({ role: "assistant", content });
            }
          }
        });
      }
    }
  });

  // Start observing
  if (chatContainer) {
    observer.observe(chatContainer, {
      childList: true,
      subtree: true,
    });
  }

  // Cleanup on invalidate
  return () => observer.disconnect();
}

/**
 * AUTO-CONTINUE STRATEGY
 * Tự động gửi follow-up prompt khi AI trả lời xong
 */
export async function setupAutoContinue(
  config: AISiteConfig,
  followUpPrompts: string[],
) {
  const chatContainer = await waitForElement(
    '[data-message-author-role="assistant"]',
    10000,
  );

  const observer = new MutationObserver(async (mutations) => {
    for (const mutation of mutations) {
      if (mutation.type === "childList") {
        const lastNode = mutation.addedNodes[0] as HTMLElement;
        if (
          lastNode?.getAttribute("data-message-author-role") === "assistant"
        ) {
          // Wait for response to complete
          await new Promise((resolve) => setTimeout(resolve, 1000));

          // Auto-send follow-up
          if (followUpPrompts.length > 0) {
            const nextPrompt = followUpPrompts.shift();
            if (nextPrompt) {
              await submitPromptWithText(config, nextPrompt, 500);
            }
          }
        }
      }
    }
  });

  if (chatContainer) {
    observer.observe(chatContainer, {
      childList: true,
      subtree: true,
    });
  }

  return () => observer.disconnect();
}

/**
 * AUTO-SUMMARIZE STRATEGY
 * Tự động tóm tắt hội thoại khi đạt threshold
 */
export async function setupAutoSummarize(
  config: AISiteConfig,
  settings: { messageCountThreshold: number },
) {
  const chatContainer = await waitForElement(
    "[data-message-author-role]",
    10000,
  );

  const observer = new MutationObserver(() => {
    const messages = extractConversation(config);
    if (messages.length >= settings.messageCountThreshold) {
      // Auto-generate summary
      generateSummaryAndSave(messages);
      // Stop auto-summarize after first time
      observer.disconnect();
    }
  });

  if (chatContainer) {
    observer.observe(chatContainer, {
      childList: true,
      subtree: true,
    });
  }

  return () => observer.disconnect();
}

/**
 * CONTEXTUAL AUTO-SUBMIT
 * Tự động gợi ý prompts dựa trên page context
 */
export async function setupContextualPrompts() {
  const currentUrl = window.location.href;

  // Define page-specific auto-prompts
  const contextMap: Record<string, { prompt: string; delay: number }> = {
    "better-auth.com": {
      prompt: "Explain the authentication flow shown in this documentation",
      delay: 3000,
    },
    "react.dev": {
      prompt: "Summarize this React concept for me",
      delay: 2000,
    },
    // Add more contexts...
  };

  for (const [domain, context] of Object.entries(contextMap)) {
    if (currentUrl.includes(domain)) {
      await new Promise((resolve) => setTimeout(resolve, context.delay));
      // Auto-fill prompt (but NOT submit - user must click)
      fillPromptWithText(context.prompt);
      // Show notification: "Auto-prompt ready"
      showNotification(
        `Auto-prompt ready: ${context.prompt.substring(0, 50)}...`,
      );
    }
  }
}

// Helper functions
function waitForElement(
  selector: string,
  timeout: number,
): Promise<HTMLElement | null> {
  return new Promise((resolve) => {
    const element = document.querySelector(selector) as HTMLElement | null;
    if (element) return resolve(element);

    const observer = new MutationObserver(() => {
      const el = document.querySelector(selector) as HTMLElement | null;
      if (el) {
        observer.disconnect();
        resolve(el);
      }
    });

    observer.observe(document.body, { childList: true, subtree: true });

    setTimeout(() => {
      observer.disconnect();
      resolve(null);
    }, timeout);
  });
}

function extractMessageContent(element: HTMLElement): string {
  const clone = element.cloneNode(true) as HTMLElement;
  clone.querySelectorAll('button, [data-testid*="action"]').forEach((el) => {
    el.remove();
  });
  return clone.innerText?.trim() || "";
}

function fillPromptWithText(text: string) {
  const textarea = document.querySelector(
    "#prompt-textarea",
  ) as HTMLElement | null;
  if (textarea?.isContentEditable) {
    textarea.innerText = text;
    textarea.dispatchEvent(new Event("input", { bubbles: true }));
  }
}

function showNotification(message: string) {
  // Use browser notification API
  if ("Notification" in window && Notification.permission === "granted") {
    new Notification("Eragear Copilot", { body: message });
  }
}

async function generateSummaryAndSave(messages: Message[]) {
  // Send to Eragear for summary generation
  // Auto-save after summary
  console.log(
    "[Auto-Summarize] Generating summary for",
    messages.length,
    "messages",
  );
}
