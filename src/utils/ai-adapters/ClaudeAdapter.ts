/**
 * Claude Adapter
 * Strengths: Writing, UI Engineering, Artifacts, Reasoning
 */

import type { AIAdapter, AIResponse, AIProviderType } from "./BaseAdapter";

export class ClaudeAdapter implements AIAdapter {
  providerId = "claude" as AIProviderType;
  name = "Claude";
  color = "#d97706"; // Anthropic amber
  matches = ["https://claude.ai/*"];
  strengths = [
    "Natural Writing",
    "Artifacts (UI/Code)",
    "Mermaid Diagrams",
    "Logical Reasoning",
    "Step-by-step thinking",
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
    // Claude uses React, so we need careful event handling
    const input = document.querySelector(
      '[contenteditable="true"][data-placeholder*="message"]',
    ) as HTMLElement;

    if (!input) {
      // Try generic contenteditable
      const altInput = document.querySelector(
        '[contenteditable="true"]',
      ) as HTMLElement;
      if (!altInput) {
        console.error("[Claude Adapter] Input not found");
        return false;
      }

      altInput.focus();
      altInput.innerText = prompt;
      altInput.dispatchEvent(new Event("input", { bubbles: true }));
      altInput.dispatchEvent(new Event("change", { bubbles: true }));
      await new Promise((r) => setTimeout(r, 300));
    } else {
      input.focus();
      input.innerText = prompt;
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new Event("change", { bubbles: true }));
      await new Promise((r) => setTimeout(r, 300));
    }

    // Find submit button
    const submitBtn = document.querySelector(
      "button[type='submit']",
    ) as HTMLButtonElement;

    if (submitBtn && !submitBtn.disabled) {
      submitBtn.click();
      return true;
    }

    // Try aria-label selector
    const ariaSubmit = document.querySelector(
      'button[aria-label="Send Message"]',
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

        // Also check for message blobs
        const messageBlobs = document.querySelectorAll(
          "div[class*='Message']:not([class*='Input']",
        );

        messageBlobs.forEach((el) => {
          const isUser =
            el.getAttribute("data-is-streaming") === "false" &&
            (el.classList.contains("user") ||
              el.querySelector('[data-testid*="user"]') !== null);
          const role = isUser ? "user" : "assistant";

          const content = (el as HTMLElement).innerText?.trim() || "";
          if (content && content.length > 10) {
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
        return document.querySelector('[data-is-streaming="true"]') === null;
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
    return document.querySelector('[data-is-streaming="true"]') !== null;
  }

  getLastAssistantMessage(): string | null {
    const messageBlobs = document.querySelectorAll(
      "div[class*='Message']:not([class*='Input']",
    );

    for (let i = messageBlobs.length - 1; i >= 0; i--) {
      const el = messageBlobs[i];
      const isUser =
        el.classList.contains("user") ||
        el.querySelector('[data-testid*="user"]') !== null;

      if (!isUser) {
        return (el as HTMLElement).innerText?.trim() || null;
      }
    }
    return null;
  }
}
