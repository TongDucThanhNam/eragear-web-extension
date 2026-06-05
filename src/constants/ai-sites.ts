export interface AISiteConfig {
  name: string;
  matches: string[];
  urlParam: string;
  inputSelectors: string[];
  submitSelectors: string[];
  messageSelectors: string[];
  /** CSS selector for the conversation container; used to scope MutationObserver away from document.body */
  conversationRoot: string;
  extractStrategy: "chatgpt" | "claude" | "gemini" | "grok" | "deepseek";
}

export const AI_SITES: Record<string, AISiteConfig> = {
  chatgpt: {
    name: "ChatGPT",
    matches: ["https://chatgpt.com/*", "https://chat.openai.com/*"],
    urlParam: "q",
    inputSelectors: [
      "#prompt-textarea",
      'div[contenteditable="true"][data-virtualkeyboard="true"]',
    ],
    submitSelectors: [
      'button[type="submit"]',
      "form button:last-child",
      'button[aria-label*="send" i]',
    ],
    messageSelectors: [
      "[data-message-author-role]",
      "article[data-testid^='conversation-turn-']",
    ],
    conversationRoot: "main",
    extractStrategy: "chatgpt",
  },
  claude: {
    name: "Claude",
    matches: ["https://claude.ai/*"],
    urlParam: "q",
    inputSelectors: ["[contenteditable='true']", "div[contenteditable='true']"],
    submitSelectors: [
      "button[type='submit']",
      'button[aria-label="Send Message"]',
    ],
    messageSelectors: [".font-claude-message", "[data-is-streaming]"],
    conversationRoot: '[class*="conversation"], main, [role="log"]',
    extractStrategy: "claude",
  },
  gemini: {
    name: "Gemini",
    matches: ["https://gemini.google.com/*"],
    urlParam: "q",
    inputSelectors: ["rich-textarea", "div[contenteditable='true']"],
    submitSelectors: [
      "button[aria-label='Send message']",
      'button[data-test-id="send-button"]',
    ],
    messageSelectors: [
      "[data-test-id='conversation-turn-1']",
      ".model-response-text",
    ],
    conversationRoot: '[class*="conversation-container"], main',
    extractStrategy: "gemini",
  },
  grok: {
    name: "Grok",
    matches: ["https://grok.x.ai/*"],
    urlParam: "q",
    inputSelectors: ["[contenteditable='true']", "textarea"],
    submitSelectors: ["button[type='submit']", 'button[aria-label="Submit"]'],
    messageSelectors: ["[data-testid='message']", ".message-content"],
    conversationRoot: "main",
    extractStrategy: "grok",
  },
  deepseek: {
    name: "DeepSeek",
    matches: ["https://chat.deepseek.com/*"],
    urlParam: "q",
    inputSelectors: ["[contenteditable='true']", "textarea"],
    submitSelectors: ["button[type='submit']", ".send-btn"],
    messageSelectors: [".markdown-body", ".message-content"],
    conversationRoot: ".chat-drawer, main, [class*='chat-container']",
    extractStrategy: "deepseek",
  },
};

export function getAISiteForUrl(url: string): AISiteConfig | null {
  try {
    const urlObj = new URL(url);
    for (const site of Object.values(AI_SITES)) {
      for (const match of site.matches) {
        const pattern = match.replace(/\*/g, ".*").replace(/\?/g, "\\?");
        const regex = new RegExp(`^${pattern}$`);
        if (regex.test(urlObj.href)) {
          return site;
        }
      }
    }
  } catch {
    return null;
  }
  return null;
}

export function getQueryFromUrl(url: string, param: string): string | null {
  try {
    const urlObj = new URL(url);
    return urlObj.searchParams.get(param);
  } catch {
    return null;
  }
}

export interface AISiteSettings {
  enableAutoSubmit: boolean;
  humanApprove: boolean;
  autoSubmitDelay: number;
  enableCopyButton: boolean;
  enableAutoSync: boolean;
  autoSyncThrottle: number;
  autoSyncNotify: boolean;
  sites: {
    [key: string]: {
      enableAutoSubmit?: boolean;
      humanApprove?: boolean;
      enableCopyButton?: boolean;
      enableAutoSync?: boolean;
    };
  };
}

export const DEFAULT_AI_SITE_SETTINGS: AISiteSettings = {
  enableAutoSubmit: true,
  humanApprove: false,
  autoSubmitDelay: 1500,
  enableCopyButton: true,
  enableAutoSync: false,
  autoSyncThrottle: 5000,
  autoSyncNotify: true,
  sites: {
    chatgpt: {
      enableAutoSubmit: true,
      humanApprove: false,
      enableCopyButton: true,
      enableAutoSync: false,
    },
    claude: {
      enableAutoSubmit: true,
      humanApprove: false,
      enableCopyButton: true,
      enableAutoSync: false,
    },
    gemini: {
      enableAutoSubmit: true,
      humanApprove: false,
      enableCopyButton: true,
      enableAutoSync: false,
    },
    grok: {
      enableAutoSubmit: true,
      humanApprove: false,
      enableCopyButton: true,
      enableAutoSync: false,
    },
    deepseek: {
      enableAutoSubmit: true,
      humanApprove: false,
      enableCopyButton: true,
      enableAutoSync: false,
    },
  },
};
