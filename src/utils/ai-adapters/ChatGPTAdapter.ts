/**
 * ChatGPT Adapter
 * Strengths: Deep Research, Data Analysis, Canvas editing
 */

import type { AIAdapter, AIResponse, AIProviderType } from "./BaseAdapter";

export class ChatGPTAdapter implements AIAdapter {
  providerId = "chatgpt" as AIProviderType;
  name = "ChatGPT";
  color = "#10a37f"; // OpenAI green
  matches = ["https://chatgpt.com/*", "https://chat.openai.com/*"];
  strengths = [
    "Deep Research",
    "Data Analysis (Python)",
    "Canvas editing",
    "Multi-step reasoning",
  ];

  async isReady(): Promise<boolean> {
    const input = document.querySelector("#prompt-textarea") as HTMLElement;
    if (!input) return false;

    const submitBtn = document.querySelector(
      'button[type="submit"]',
    ) as HTMLButtonElement;
    return submitBtn !== null && !submitBtn.disabled;
  }

  async submitPrompt(prompt: string): Promise<boolean> {
    const input = document.querySelector("#prompt-textarea") as HTMLElement;
    if (!input) {
      console.error("[ChatGPT Adapter] Input not found");
      return false;
    }

    // Focus and type the prompt
    input.focus();
    input.innerText = prompt;

    // Trigger input events for React
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));

    // Wait a bit for React to process
    await new Promise((r) => setTimeout(r, 200));

    // Find and click submit button
    const submitBtn = document.querySelector(
      'button[type="submit"]',
    ) as HTMLButtonElement;

    if (submitBtn && !submitBtn.disabled) {
      submitBtn.click();
      return true;
    }

    // Try alternative selectors
    const altSubmit = document.querySelector(
      'button[aria-label="Send message"]',
    ) as HTMLButtonElement;
    if (altSubmit && !altSubmit.disabled) {
      altSubmit.click();
      return true;
    }

    return false;
  }

  async extractResponse(onChunk?: (text: string) => void): Promise<string> {
    return new Promise((resolve, reject) => {
      const targetNode = document.querySelector("main") || document.body;
      if (!targetNode) {
        reject(new Error("No target node found"));
        return;
      }

      let lastLength = 0;
      let isGenerating = true;

      const extractMessages = (): AIResponse[] => {
        const messages: AIResponse[] = [];
        const messageElements = document.querySelectorAll(
          "[data-message-author-role]",
        );

        messageElements.forEach((el) => {
          const role = el.getAttribute("data-message-author-role") as
            | "user"
            | "assistant"
            | "system";

          const clone = el.cloneNode(true) as HTMLElement;
          // Remove action buttons
          const actionButtons = clone.querySelectorAll(
            'button, [data-testid*="action"]',
          );
          actionButtons.forEach((btn) => btn.remove());

          const content = clone.innerText?.trim() || "";
          if (content && content !== "") {
            messages.push({ role, content, timestamp: new Date() });
          }
        });

        return messages;
      };

      const updateResponse = () => {
        const messages = extractMessages();
        if (messages.length === 0) return;

        const lastAssistant = messages
          .filter((m) => m.role === "assistant")
          .pop();
        if (!lastAssistant) return;

        const currentText = lastAssistant.content;

        if (currentText.length > lastLength) {
          const newChunk = currentText.slice(lastLength);
          onChunk?.(newChunk);
          lastLength = currentText.length;
        }

        if (!isGenerating) {
          onChunk?.(currentText);
          observer.disconnect();
          resolve(currentText);
        }
      };

      const checkCompletion = (): boolean => {
        return (
          document.querySelector('button[aria-label="Stop generating"]') === null
        );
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

      // Timeout after 60 seconds
      setTimeout(() => {
        observer.disconnect();
        const messages = extractMessages();
        const lastAssistant = messages
          .filter((m) => m.role === "assistant")
          .pop();
        resolve(lastAssistant?.content || "");
      }, 60000);
    });
  }

  isGenerating(): boolean {
    return document.querySelector('button[aria-label="Stop generating"]') !== null;
  }

  getLastAssistantMessage(): string | null {
    const messages = document.querySelectorAll("[data-message-author-role]");
    for (let i = messages.length - 1; i >= 0; i--) {
      const el = messages[i];
      const role = el.getAttribute("data-message-author-role");
      if (role === "assistant") {
        const clone = el.cloneNode(true) as HTMLElement;
        const actionButtons = clone.querySelectorAll('button, [data-testid*="action"]');
        actionButtons.forEach((btn) => btn.remove());
        return clone.innerText?.trim() || null;
      }
    }
    return null;
  }
}
