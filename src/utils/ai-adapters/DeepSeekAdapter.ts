/**
 * DeepSeek Adapter
 * Strengths: Reasoning, Math/Code, Cost-effective, R1 Model
 */

import type { AIAdapter, AIResponse, AIProviderType } from "./BaseAdapter";

export class DeepSeekAdapter implements AIAdapter {
  providerId = "deepseek" as AIProviderType;
  name = "DeepSeek";
  color = "#3b82f6"; // DeepSeek blue
  matches = ["https://chat.deepseek.com/*"];
  strengths = [
    "DeepSeek-R1 Reasoning",
    "Math & Code",
    "Step-by-step thinking",
    "Cost-effective",
    "Excellent at algorithms",
  ];

  async isReady(): Promise<boolean> {
    const input = document.querySelector(
      '[contenteditable="true"]',
    ) as HTMLElement;
    if (!input) {
      const textarea = document.querySelector("textarea");
      return textarea !== null;
    }
    return true;
  }

  async submitPrompt(prompt: string): Promise<boolean> {
    // Try contenteditable first
    const input = document.querySelector(
      '[contenteditable="true"]',
    ) as HTMLElement;

    if (!input) {
      // Try textarea
      const textarea = document.querySelector("textarea") as HTMLTextAreaElement | null;
      if (textarea) {
        textarea.value = prompt;
        textarea.dispatchEvent(new Event("input", { bubbles: true }));
        textarea.dispatchEvent(new Event("change", { bubbles: true }));
      }
    } else {
      input.focus();
      (input as HTMLElement).innerText = prompt;
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new Event("change", { bubbles: true }));
    }

    await new Promise((r) => setTimeout(r, 300));

    // Find submit button
    const submitBtn = document.querySelector(
      "button[type='submit']",
    ) as HTMLButtonElement;

    if (submitBtn && !submitBtn.disabled) {
      submitBtn.click();
      return true;
    }

    // Try class-based selector
    const classSubmit = document.querySelector(
      ".send-btn",
    ) as HTMLButtonElement;
    if (classSubmit && !classSubmit.disabled) {
      classSubmit.click();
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

        // DeepSeek uses markdown-body class
        const messageElements = document.querySelectorAll(".markdown-body");

        messageElements.forEach((el, index) => {
          const role = index % 2 === 0 ? "user" : "assistant";
          const content = (el as HTMLElement).innerText?.trim() || "";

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
        // Check for generating indicator
        const generating = document.querySelector(".generating");
        const stopBtn = document.querySelector('button[aria-label="Stop"]');
        return generating === null && stopBtn === null;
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
    return (
      document.querySelector(".generating") !== null ||
      document.querySelector('button[aria-label="Stop"]') !== null
    );
  }

  getLastAssistantMessage(): string | null {
    const messageElements = document.querySelectorAll(".markdown-body");

    // Last message is typically the assistant
    if (messageElements.length > 0) {
      const lastEl = messageElements[messageElements.length - 1] as HTMLElement;
      return lastEl.innerText?.trim() || null;
    }
    return null;
  }
}
