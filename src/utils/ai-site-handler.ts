import type { AISiteConfig } from "@/constants/ai-sites";
import { browser } from "wxt/browser";

export interface Message {
  role: "user" | "assistant" | "system";
  content: string;
  timestamp?: string;
}

/**
 * Set text on an input or contenteditable element in a way that triggers
 * framework (React/Vue) synthetic event listeners. Replaces the deprecated
 * document.execCommand("insertText") call.
 */
function setElementText(element: HTMLElement, value: string): void {
  element.focus();

  if (element.isContentEditable) {
    // Select all existing content so the replacement overwrites it
    const selection = window.getSelection();
    if (selection) {
      const range = document.createRange();
      range.selectNodeContents(element);
      selection.removeAllRanges();
      selection.addRange(range);
    }

    // Use modern InputEvent to signal text insertion (replaces execCommand)
    const insertEvent = new InputEvent("beforeinput", {
      inputType: "insertText",
      data: value,
      bubbles: true,
      cancelable: true,
    });
    element.dispatchEvent(insertEvent);

    // Ensure the value is set (some frameworks ignore the beforeinput)
    element.innerText = value;
  } else {
    // For <input> / <textarea>, use the native setter to bypass React's
    // controlled-input override, then dispatch a synthetic input event.
    const proto =
      element instanceof HTMLTextAreaElement
        ? HTMLTextAreaElement.prototype
        : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value")?.set;
    if (setter) {
      setter.call(element, value);
    } else {
      (element as HTMLInputElement | HTMLTextAreaElement).value = value;
    }
  }

  element.dispatchEvent(new Event("input", { bubbles: true }));
  element.dispatchEvent(new Event("change", { bubbles: true }));
}

/**
 * Resolve the narrowest conversation root for a given provider config.
 * Returns null when no provider-specific root is found.
 */
function resolveConversationRoot(config: AISiteConfig): Element | null {
  const selectors = config.conversationRoot.split(",").map((s) => s.trim());
  for (const sel of selectors) {
    const el = document.querySelector(sel);
    if (el) return el;
  }
  return null;
}

/**
 * Human Approve Flow: Inject text and wait for user to press Enter or click Send
 * Then notify background to switch back to origin tab
 */
export async function injectTextAndWaitForHumanApprove(
  config: AISiteConfig,
  prompt: string,
  originTabId: number | null,
): Promise<boolean> {
  console.log("[AI Handler] Human Approve mode: Injecting text and waiting...");

  let inputFound = false;

  for (const selector of config.inputSelectors) {
    const input = document.querySelector(selector) as HTMLElement | null;
    if (!input) continue;
    inputFound = true;

    // Inject text using modern input methods (no execCommand)
    setElementText(input, prompt);

    console.log("[AI Handler] Text injected, waiting for user to submit...");

    // Set up listeners for user submission
    return new Promise<boolean>((resolve) => {
      let resolved = false;

      const cleanup = () => {
        if (resolved) return;
        resolved = true;
        input.removeEventListener("keydown", handleKeyDown);
        if (sendButton) sendButton.removeEventListener("click", handleClick);
      };

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Enter" && !e.shiftKey) {
          console.log("[AI Handler] User pressed Enter - Human Approved!");
          cleanup();
          // Notify background to return to origin tab
          browser.runtime.sendMessage({
            type: "RETURN_TO_ORIGIN_TAB",
            originTabId,
          });
          resolve(true);
        }
      };

      const handleClick = (e: MouseEvent) => {
        const target = e.target as HTMLElement;
        // Check if this is a send button
        for (const submitSel of config.submitSelectors) {
          if (target.closest(submitSel)) {
            console.log("[AI Handler] User clicked Send - Human Approved!");
            cleanup();
            browser.runtime.sendMessage({
              type: "RETURN_TO_ORIGIN_TAB",
              originTabId,
            });
            resolve(true);
            return;
          }
        }
      };

      // Listen for Enter key
      input.addEventListener("keydown", handleKeyDown);

      // Also listen for send button clicks (with delay to ensure button is rendered)
      let sendButton: HTMLElement | null = null;
      setTimeout(() => {
        for (const submitSel of config.submitSelectors) {
          const btn = document.querySelector(submitSel);
          if (btn) {
            sendButton = btn as HTMLElement;
            sendButton.addEventListener("click", handleClick);
            break;
          }
        }
      }, 500);
    });
  }

  if (!inputFound) {
    console.error(
      "[AI Handler] Human Approve: no input element found for selectors:",
      config.inputSelectors,
    );
  }
  return false;
}

export async function detectAndSubmitPrompt(
  config: AISiteConfig,
  delayMs: number,
): Promise<boolean> {
  await new Promise((resolve) => setTimeout(resolve, delayMs));

  for (const selector of config.inputSelectors) {
    const input = document.querySelector(selector) as HTMLElement | null;
    if (input) {
      const currentText =
        input.innerText?.trim() || input.textContent?.trim() || "";
      console.log(
        "[AI Handler] Input found with text:",
        currentText.substring(0, 50),
      );

      if (currentText !== "") {
        for (const submitSelector of config.submitSelectors) {
          const submitBtn = document.querySelector(
            submitSelector,
          ) as HTMLButtonElement | null;
          if (submitBtn && !submitBtn.disabled) {
            console.log(
              "[AI Handler] Submitting with button:",
              submitSelector,
            );
            submitBtn.click();
            return true;
          }
        }
        console.warn(
          "[AI Handler] Input has text but no enabled submit button found for selectors:",
          config.submitSelectors,
        );
      }
    }
  }

  console.error(
    "[AI Handler] detectAndSubmitPrompt: no input found or input empty for selectors:",
    config.inputSelectors,
  );
  return false;
}

export async function submitPromptWithText(
  config: AISiteConfig,
  text: string,
  delayMs: number,
): Promise<boolean> {
  await new Promise((resolve) => setTimeout(resolve, delayMs));

  for (const selector of config.inputSelectors) {
    const input = document.querySelector(selector) as HTMLElement | null;
    if (input) {
      setElementText(input, text);

      for (const submitSelector of config.submitSelectors) {
        const submitBtn = document.querySelector(
          submitSelector,
        ) as HTMLButtonElement | null;
        if (submitBtn && !submitBtn.disabled) {
          submitBtn.click();
          return true;
        }
      }
    }
  }

  console.error(
    "[AI Handler] submitPromptWithText: no input element found for selectors:",
    config.inputSelectors,
  );
  return false;
}

export function setupStreamingObserver(
  config: AISiteConfig,
  onUpdate: (text: string, isDone: boolean) => void,
): () => void {
  console.log("[AI Handler] Setting up streaming observer for:", config.name);

  let lastText = "";
  let isDone = false;
  let timer: ReturnType<typeof setTimeout> | null = null;

  const checkDone = (currentText: string) => {
    if (timer) clearTimeout(timer);
    // If text hasn't changed for 2 seconds, assume it's done
    timer = setTimeout(() => {
      if (!isDone && currentText === lastText && currentText !== "") {
        console.log("[AI Handler] Stream likely finished (timeout)");
        isDone = true;
        onUpdate(currentText, true);
      }
    }, 2000);
  };

  const observer = new MutationObserver(() => {
    const messages = extractConversation(config);
    if (messages.length > 0) {
      const lastMessage = messages[messages.length - 1];
      if (lastMessage.role === "assistant") {
        const currentText = lastMessage.content;
        if (currentText !== lastText) {
          lastText = currentText;
          onUpdate(currentText, false);
          checkDone(currentText);
        }
      }
    }

    // Also check for "done" indicators in UI
    const isStillThinking = document.querySelector(
      '.result-streaming, [data-is-streaming="true"], .typing, .thinking',
    );
    if (!isStillThinking && lastText !== "" && !isDone) {
      // Small delay to ensure final tokens are processed
      setTimeout(() => {
        isDone = true;
        onUpdate(lastText, true);
      }, 500);
    }
  });

  // Scope observation to the provider's conversation root when available,
  // fall back to document.body only when no narrower target exists.
  const observeTarget = resolveConversationRoot(config) ?? document.body;
  if (observeTarget === document.body) {
    console.warn(
      "[AI Handler] No provider-specific conversation root found for",
      config.name,
      "— observing document.body as fallback",
    );
  }

  observer.observe(observeTarget, {
    childList: true,
    subtree: true,
    characterData: true,
  });

  return () => {
    console.log("[AI Handler] Cleaning up observer");
    observer.disconnect();
    if (timer) clearTimeout(timer);
  };
}

export function extractConversation(config: AISiteConfig): Message[] {
  const messages: Message[] = [];

  switch (config.extractStrategy) {
    case "chatgpt":
      return extractChatGPTMessages();
    case "claude":
      return extractClaudeMessages();
    case "gemini":
      return extractGeminiMessages();
    case "grok":
      return extractGrokMessages();
    case "deepseek":
      return extractDeepSeekMessages();
    default:
      return messages;
  }
}

function extractChatGPTMessages(): Message[] {
  const messages: Message[] = [];
  const messageElements = document.querySelectorAll(
    "[data-message-author-role]",
  );

  if (messageElements.length === 0) {
    console.warn("[AI Handler] ChatGPT: no [data-message-author-role] elements found");
  }

  messageElements.forEach((el) => {
    const role = el.getAttribute("data-message-author-role") as
      | "user"
      | "assistant"
      | "system";

    const clone = el.cloneNode(true) as HTMLElement;
    const actionButtons = clone.querySelectorAll(
      'button, [data-testid*="action"]',
    );
    actionButtons.forEach((btn) => {
      btn.remove();
    });

    const content = (clone as HTMLElement).innerText?.trim() || "";
    if (content && content !== "") {
      messages.push({ role, content });
    }
  });

  return messages;
}

/**
 * Claude extraction — does NOT use data-is-streaming for role detection.
 * That attribute is a streaming-state indicator, not a role indicator.
 *
 * Strategy:
 *  1. Try conversation-turn containers with structural role detection.
 *  2. Fall back to .font-claude-message for assistant content.
 */
function extractClaudeMessages(): Message[] {
  const messages: Message[] = [];

  // Strategy 1: Conversation turn containers (most reliable)
  // Claude organizes messages inside turn containers; within each turn,
  // the presence of .font-claude-message distinguishes assistant from user.
  const turnContainers = document.querySelectorAll(
    '[class*="turn-container"], [class*="TurnContainer"], [data-testid*="conversation-turn"]',
  );

  if (turnContainers.length > 0) {
    turnContainers.forEach((turnEl) => {
      const isAssistant =
        turnEl.querySelector(".font-claude-message") !== null ||
        turnEl.querySelector('[class*="claude-message"]') !== null;
      const role = isAssistant ? "assistant" : "user";

      const contentEl = isAssistant
        ? turnEl.querySelector(".font-claude-message") ||
          turnEl.querySelector('[class*="claude-message"]')
        : turnEl.querySelector('[class*="human-message"]') ||
          turnEl.querySelector('[class*="HumanMessage"]') ||
          turnEl;
      const content = (contentEl as HTMLElement)?.innerText?.trim() || "";
      if (content) {
        messages.push({ role, content });
      }
    });
    return messages;
  }

  // Strategy 2: Direct selector-based extraction
  // .font-claude-message → assistant; remaining message containers → user
  const allClaudeContent = document.querySelectorAll(
    ".font-claude-message, [class*='claude-message']",
  );

  if (allClaudeContent.length > 0) {
    allClaudeContent.forEach((el) => {
      const content = (el as HTMLElement).innerText?.trim() || "";
      if (content) {
        messages.push({ role: "assistant", content });
      }
    });
    return messages;
  }

  // Strategy 3: Fallback — use [data-is-streaming] elements but do NOT
  // use the attribute value for role detection. Treat all as assistant
  // since this selector primarily captures response content.
  const streamingEls = document.querySelectorAll("[data-is-streaming]");
  if (streamingEls.length > 0) {
    console.warn(
      "[AI Handler] Claude: falling back to [data-is-streaming] extraction without role heuristics",
    );
    streamingEls.forEach((el) => {
      const content = (el as HTMLElement).innerText?.trim() || "";
      if (content) {
        messages.push({ role: "assistant", content });
      }
    });
  } else {
    console.warn("[AI Handler] Claude: no message elements found in DOM");
  }

  return messages;
}

function extractGeminiMessages(): Message[] {
  const messages: Message[] = [];
  const turnElements = document.querySelectorAll(
    "[data-test-id^='conversation-turn-']",
  );

  if (turnElements.length === 0) {
    console.warn("[AI Handler] Gemini: no [data-test-id^='conversation-turn-'] elements found");
  }

  turnElements.forEach((el) => {
    const role = el.querySelector("[data-test-id*='user']")
      ? "user"
      : "assistant";
    const content =
      (el.querySelector(".markdown") as HTMLElement)?.innerText?.trim() || "";
    if (content) {
      messages.push({ role, content });
    }
  });

  return messages;
}

function extractGrokMessages(): Message[] {
  const messages: Message[] = [];
  const messageElements = document.querySelectorAll("[data-testid='message']");

  if (messageElements.length === 0) {
    console.warn("[AI Handler] Grok: no [data-testid='message'] elements found");
  }

  messageElements.forEach((el) => {
    const isUser = el.classList.contains("user-message");
    const role = isUser ? "user" : "assistant";
    const content =
      (
        el.querySelector(".message-content") as HTMLElement
      )?.innerText?.trim() || "";
    if (content) {
      messages.push({ role, content });
    }
  });

  return messages;
}

/**
 * DeepSeek extraction — does NOT use index parity for role detection.
 *
 * Strategy:
 *  1. Try to find message containers with explicit role indicators
 *     (data-role attributes, role-specific class names).
 *  2. Try parent-structure heuristics (check ancestors for role context).
 *  3. Fall back to positional heuristic with explicit warning.
 */
function extractDeepSeekMessages(): Message[] {
  const messages: Message[] = [];

  // Strategy 1: Look for containers with explicit role indicators
  const roleContainers = document.querySelectorAll(
    '[data-role], [class*="chat-message"], [class*="message-box"], [class*="message-row"]',
  );

  if (roleContainers.length > 0) {
    let found = false;
    roleContainers.forEach((el) => {
      const roleAttr = el.getAttribute("data-role");
      if (roleAttr === "user" || roleAttr === "assistant") {
        found = true;
        const content =
          (el.querySelector(".markdown-body") as HTMLElement)?.innerText
            ?.trim() ||
          (el as HTMLElement).innerText?.trim() ||
          "";
        if (content) {
          messages.push({ role: roleAttr, content });
        }
      }
    });
    if (found) return messages;
  }

  // Strategy 2: Use parent structure of .markdown-body elements
  // DeepSeek wraps user and assistant content in different parent containers.
  const markdownBodies = document.querySelectorAll(".markdown-body");

  if (markdownBodies.length > 0) {
    // Check if parent/ancestor containers carry role information
    let usedStructuralHint = false;
    markdownBodies.forEach((el) => {
      const parent = el.parentElement;
      const grandParent = parent?.parentElement;
      const ancestorChain = [parent, grandParent];
      for (const ancestor of ancestorChain) {
        if (!ancestor) continue;
        const classList = ancestor.className || "";
        if (
          classList.includes("user") ||
          classList.includes("human") ||
          classList.includes("request")
        ) {
          const content = (el as HTMLElement).innerText?.trim() || "";
          if (content) {
            messages.push({ role: "user", content });
          }
          usedStructuralHint = true;
          return; // exit forEach callback for this element
        }
        if (
          classList.includes("assistant") ||
          classList.includes("bot") ||
          classList.includes("model") ||
          classList.includes("response")
        ) {
          const content = (el as HTMLElement).innerText?.trim() || "";
          if (content) {
            messages.push({ role: "assistant", content });
          }
          usedStructuralHint = true;
          return;
        }
      }
    });

    if (usedStructuralHint) return messages;
  }

  // Strategy 3: Fallback with explicit warning
  if (markdownBodies.length > 0) {
    console.warn(
      "[AI Handler] DeepSeek: no reliable role indicators found — falling back to positional heuristics",
    );
    markdownBodies.forEach((el, index) => {
      const role = index % 2 === 0 ? "user" : "assistant";
      const content = (el as HTMLElement).innerText?.trim() || "";
      if (content) {
        messages.push({ role, content });
      }
    });
  } else {
    console.warn(
      "[AI Handler] DeepSeek: no .markdown-body elements found in DOM",
    );
  }

  return messages;
}

export function formatConversationToMarkdown(messages: Message[]): string {
  if (messages.length === 0) {
    return "";
  }

  let markdown = "";

  for (const msg of messages) {
    const roleLabel =
      msg.role === "user"
        ? "User"
        : msg.role === "assistant"
          ? "Assistant"
          : "System";
    markdown += `## ${roleLabel}\n\n${msg.content}\n\n---\n\n`;
  }

  return markdown.trim();
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (error) {
    console.error("Failed to copy to clipboard:", error);

    const textArea = document.createElement("textarea");
    textArea.value = text;
    textArea.style.position = "fixed";
    textArea.style.left = "-999999px";
    document.body.appendChild(textArea);
    textArea.select();
    try {
      document.execCommand("copy");
      document.body.removeChild(textArea);
      return true;
    } catch {
      document.body.removeChild(textArea);
      return false;
    }
  }
}

export function injectActionButtons(
  config: AISiteConfig,
  onSave: (text: string) => void,
) {
  if (!config.messageSelectors.length) {
    console.warn(
      "[AI Handler] injectActionButtons: no message selectors configured for",
      config.name,
    );
    return;
  }

  const messages = document.querySelectorAll(config.messageSelectors[0]);

  if (messages.length === 0) {
    // No message elements found — this is expected before a conversation starts
    return;
  }

  messages.forEach((msg) => {
    // Check if we already injected
    if (msg.querySelector(".eragear-save-btn")) return;

    const actionBar = msg.querySelector(
      'div.flex.justify-between, div.flex.items-center, [role="group"]',
    );
    if (!actionBar) return;

    const saveBtn = document.createElement("button");
    saveBtn.className =
      "eragear-save-btn p-1 ml-2 text-foreground/50 hover:text-accent transition-colors";
    saveBtn.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v13a2 2 0 0 1-2 2z"></path>
        <polyline points="17 21 17 13 7 13 7 21"></polyline>
        <polyline points="7 3 7 8 15 8"></polyline>
      </svg>
    `;
    saveBtn.title = "Save to Eragear";
    saveBtn.onclick = (e) => {
      e.stopPropagation();
      const text = (msg as HTMLElement).innerText?.trim();
      if (text) onSave(text);

      // Feedback animation
      saveBtn.style.color = "var(--accent)";
      setTimeout(() => (saveBtn.style.color = ""), 2000);
    };

    actionBar.appendChild(saveBtn);
  });
}
