/**
 * Gemini Adapter
 * Strengths: Large Context Window, Google Workspace, YouTube Integration
 */

import type { AIAdapter, AIResponse, AIProviderType } from "./BaseAdapter";

export class GeminiAdapter implements AIAdapter {
  providerId = "gemini" as AIProviderType;
  name = "Gemini";
  color = "#4285f4"; // Google blue
  matches = ["https://gemini.google.com/*"];
  strengths = [
    "2M Token Context",
    "Google Workspace",
    "YouTube Summarization",
    "Fast Processing",
    "Multi-modal input",
  ];

  async isReady(): Promise<boolean> {
    // Gemini uses rich-textarea or contenteditable
    const input = document.querySelector(
      "rich-textarea",
    ) as HTMLElement;
    if (!input) {
      const altInput = document.querySelector(
        'div[contenteditable="true"][role="textbox"]',
      ) as HTMLElement;
      return altInput !== null;
    }
    return true;
  }

  async submitPrompt(prompt: string): Promise<boolean> {
    // Try rich-textarea first
    let input = document.querySelector("rich-textarea") as HTMLElement;

    if (!input) {
      // Try contenteditable
      input = document.querySelector(
        'div[contenteditable="true"][role="textbox"]',
      ) as HTMLElement;
    }

    if (!input) {
      console.error("[Gemini Adapter] Input not found");
      return false;
    }

    input.focus();

    // For rich-textarea, we might need to find the inner textarea
    const innerTextarea = input.querySelector("textarea");
    if (innerTextarea) {
      innerTextarea.value = prompt;
      innerTextarea.dispatchEvent(new Event("input", { bubbles: true }));
      innerTextarea.dispatchEvent(new Event("change", { bubbles: true }));
    } else {
      input.innerText = prompt;
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new Event("change", { bubbles: true }));
    }

    await new Promise((r) => setTimeout(r, 300));

    // Find send button
    const sendBtn = document.querySelector(
      'button[aria-label="Send message"]',
    ) as HTMLButtonElement;

    if (sendBtn && !sendBtn.disabled) {
      sendBtn.click();
      return true;
    }

    // Try alternative
    const altSend = document.querySelector(
      'button[data-test-id="send-button"]',
    ) as HTMLButtonElement;
    if (altSend && !altSend.disabled) {
      altSend.click();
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

        // Gemini uses conversation-turn elements
        const turnElements = document.querySelectorAll(
          "[data-test-id^='conversation-turn-']",
        );

        turnElements.forEach((el) => {
          const isUserEl = el.querySelector("[data-test-id*='user']");
          const role = isUserEl ? "user" : "assistant";

          const contentEl = el.querySelector(".markdown") as HTMLElement;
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
        // Check for loading/generating indicators
        const stopButton = document.querySelector(
          'button[aria-label="Stop generating"]',
        );
        const generating = document.querySelector(".generating");
        return stopButton === null && generating === null;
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
      document.querySelector('button[aria-label="Stop generating"]') !== null ||
      document.querySelector(".generating") !== null
    );
  }

  getLastAssistantMessage(): string | null {
    const turnElements = document.querySelectorAll(
      "[data-test-id^='conversation-turn-']",
    );

    for (let i = turnElements.length - 1; i >= 0; i--) {
      const el = turnElements[i];
      const isUserEl = el.querySelector("[data-test-id*='user']");

      if (!isUserEl) {
        const contentEl = el.querySelector(".markdown") as HTMLElement;
        return contentEl?.innerText?.trim() || null;
      }
    }
    return null;
  }
}
