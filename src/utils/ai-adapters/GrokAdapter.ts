/**
 * Grok Adapter
 * Strengths: Real-time info, Witty responses, xAI integration
 */

import type { AIAdapter, AIResponse, AIProviderType } from "./BaseAdapter";

export class GrokAdapter implements AIAdapter {
  providerId = "grok" as AIProviderType;
  name = "Grok";
  color = "#000000"; // xAI black
  matches = ["https://grok.x.ai/*"];
  strengths = [
    "Real-time information",
    "Witty personality",
    "xAI integration",
    "Fast responses",
  ];

  async isReady(): Promise<boolean> {
    const input = document.querySelector(
      '[contenteditable="true"]',
    ) as HTMLElement;
    if (!input) return false;

    const submitBtn = document.querySelector(
      "button[type='submit']",
    ) as HTMLButtonElement;
    return submitBtn !== null && !submitBtn.disabled;
  }

  async submitPrompt(prompt: string): Promise<boolean> {
    const input = document.querySelector(
      '[contenteditable="true"]',
    ) as HTMLDivElement;

    if (!input) {
      // Try textarea
      const textarea = document.querySelector("textarea") as HTMLTextAreaElement;
      if (textarea) {
        textarea.value = prompt;
        textarea.dispatchEvent(new Event("input", { bubbles: true }));
        textarea.dispatchEvent(new Event("change", { bubbles: true }));
        await new Promise((r) => setTimeout(r, 200));

        const submitBtn = document.querySelector(
          'button[type="submit"]',
        ) as HTMLButtonElement;
        if (submitBtn && !submitBtn.disabled) {
          submitBtn.click();
          return true;
        }
      }

      console.error("[Grok Adapter] Input not found");
      return false;
    }

    input.focus();
    input.innerText = prompt;
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));

    await new Promise((r) => setTimeout(r, 200));

    const submitBtn = document.querySelector(
      'button[type="submit"]',
    ) as HTMLButtonElement;

    if (submitBtn && !submitBtn.disabled) {
      submitBtn.click();
      return true;
    }

    // Try aria-label
    const ariaSubmit = document.querySelector(
      'button[aria-label="Submit"]',
    ) as HTMLButtonElement;
    if (ariaSubmit && !ariaSubmit.disabled) {
      ariaSubmit.click();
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
        const messageElements = document.querySelectorAll("[data-testid='message']");

        messageElements.forEach((el) => {
          const isUser = el.classList.contains("user-message");
          const role = isUser ? "user" : "assistant";

          const contentEl = el.querySelector(".message-content") as HTMLElement;
          const content = contentEl?.innerText?.trim() || "";

          if (content && content.length > 0) {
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
        // Grok specific: check for loading indicator
        const loading = document.querySelector('[data-testid="loading"]');
        return loading === null;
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
    return document.querySelector('[data-testid="loading"]') !== null;
  }

  getLastAssistantMessage(): string | null {
    const messageElements = document.querySelectorAll("[data-testid='message']");

    for (let i = messageElements.length - 1; i >= 0; i--) {
      const el = messageElements[i];
      const isUser = el.classList.contains("user-message");

      if (!isUser) {
        const contentEl = el.querySelector(".message-content") as HTMLElement;
        return contentEl?.innerText?.trim() || null;
      }
    }
    return null;
  }
}
