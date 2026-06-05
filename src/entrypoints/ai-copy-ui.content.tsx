import ReactDOM from "react-dom/client";
import type { MutableRefObject, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { createShadowRootUi } from "wxt/utils/content-script-ui/shadow-root";
import type { ContentScriptContext } from "wxt/utils/content-script-context";
import {
  getAISiteForUrl,
  AI_SITES,
  DEFAULT_AI_SITE_SETTINGS,
  type AISiteSettings,
} from "@/constants/ai-sites";
import {
  extractConversation,
  formatConversationToMarkdown,
  copyToClipboard,
} from "@/utils/ai-site-handler";
import { aiSiteSettings } from "@/utils/ai-site-storage";

export default defineContentScript({
  matches: [
    "*://chatgpt.com/*",
    "*://chat.openai.com/*",
    "*://claude.ai/*",
    "*://gemini.google.com/*",
    "*://grok.x.ai/*",
    "*://chat.deepseek.com/*",
  ],
  cssInjectionMode: "ui",

  async main(ctx: ContentScriptContext) {
    const site = getAISiteForUrl(window.location.href);
    console.log("[AI Copy UI] Checking URL:", window.location.href);
    console.log("[AI Copy UI] Site detected:", site?.name || "none");

    if (!site) {
      return;
    }

    const ui = await createShadowRootUi(ctx, {
      name: "eragear-ai-copy-ui",
      position: "inline",
      onMount: (container) => {
        console.log("[AI Copy UI] Mounting UI for:", site.name);
        const wrapper = document.createElement("div");
        wrapper.className = "eragear-ai-copy-wrapper";
        container.append(wrapper);

        const root = ReactDOM.createRoot(wrapper);
        root.render(<AICopyFloatingButton site={site.name} />);
        return root;
      },
      onRemove: (root) => {
        console.log("[AI Copy UI] Removing UI");
        root?.unmount();
      },
    });

    ui.mount();
    ctx.onInvalidated(() => {
      console.log("[AI Copy UI] Invalidated");
      ui.remove();
    });
  },
});

type CopyStatus = "idle" | "copying" | "success" | "error";

function AICopyFloatingButton({ site }: { site: string }) {
  const [status, setStatus] = useState<CopyStatus>("idle");
  const [visible, setVisible] = useState(true);
  const timeoutRef = useRef<number | null>(null);
  const [settings, setSettings] = useState<AISiteSettings>(
    DEFAULT_AI_SITE_SETTINGS,
  );

  const handleCopy = async () => {
    setStatus("copying");
    console.log("[AI Copy UI] Copying conversation from:", site);
    try {
      const siteConfig = Object.values(AI_SITES).find((s) => s.name === site);

      if (!siteConfig) {
        throw new Error("Site config not found");
      }

      console.log("[AI Copy UI] Extracting conversation...");
      const messages = extractConversation(siteConfig);
      console.log("[AI Copy UI] Found", messages.length, "messages");

      const markdown = formatConversationToMarkdown(messages);
      console.log("[AI Copy UI] Markdown length:", markdown.length);

      const success = await copyToClipboard(markdown);
      if (success) {
        console.log("[AI Copy UI] Copy successful!");
        setStatus("success");
        resetStatusAfter(2000, timeoutRef, setStatus);
      } else {
        console.error("[AI Copy UI] Copy failed!");
        setStatus("error");
        resetStatusAfter(3000, timeoutRef, setStatus);
      }
    } catch (error) {
      console.error("[AI Copy UI] Failed to copy conversation:", error);
      setStatus("error");
      resetStatusAfter(3000, timeoutRef, setStatus);
    }
  };

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const value = await aiSiteSettings.getValue();
        setSettings(value);
      } catch (error) {
        console.error("[AI Copy UI] Failed to load settings:", error);
      }
    };

    const unsubscribe = aiSiteSettings.watch((newValue) => {
      console.log("[AI Copy UI] Settings updated");
      setSettings(newValue);
    });

    loadSettings();

    return () => {
      unsubscribe();
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  if (!visible) {
    return null;
  }

  const siteSettings = settings.sites[site.toLowerCase()] || {};
  if (!settings.enableCopyButton && !siteSettings.enableCopyButton) {
    return null;
  }

  return (
    <OverlayContainer>
      <StickyNote>
        <NoteHeader onClose={() => setVisible(false)} siteName={site} />
        <NoteBody />
        <CopyButton status={status} onCopy={handleCopy} />
      </StickyNote>
    </OverlayContainer>
  );
}

function OverlayContainer({ children }: { children: ReactNode }) {
  return (
    <div className="fixed top-24 right-4 z-[9999] animate-fade-in pointer-events-none">
      {children}
    </div>
  );
}

function StickyNote({ children }: { children: ReactNode }) {
  return (
    <div className="sticky-note pointer-events-auto w-auto max-w-[240px] shadow-xl !p-4 !min-h-0">
      {children}
    </div>
  );
}

function NoteHeader({
  onClose,
  siteName,
}: {
  onClose: () => void;
  siteName: string;
}) {
  return (
    <div className="flex items-start justify-between mb-2 relative z-10">
      <div className="flex flex-col flex-1 ml-1">
        <h3 className="font-pacifico text-ink-primary text-base leading-none">
          Copy Chat
        </h3>
        <span className="font-mali text-ink-secondary text-[8px] uppercase tracking-wider">
          {siteName}
        </span>
      </div>
      <button
        type="button"
        onClick={onClose}
        className="text-ink-secondary hover:text-accent-rose transition-colors p-1"
        aria-label="Close"
      >
        <CloseIcon />
      </button>
    </div>
  );
}

function NoteBody() {
  return (
    <div className="mb-3 font-patrick text-sm text-ink-primary leading-snug">
      <p>
        Copy the entire conversation to{" "}
        <span className="hl-blue font-bold">Markdown</span>
      </p>
    </div>
  );
}

function CopyButton({
  status,
  onCopy,
}: {
  status: CopyStatus;
  onCopy: () => void;
}) {
  const isDisabled = status === "copying" || status === "success";

  const STATUS_LABELS: Record<CopyStatus, string> = {
    idle: "Copy",
    copying: "Copying...",
    success: "Copied!",
    error: "Failed",
  };

  const label = STATUS_LABELS[status];
  const classes =
    status === "success"
      ? "bg-emerald-100 text-emerald-800 border-emerald-800"
      : status === "error"
        ? "bg-red-100 text-red-800 border-red-800"
        : "bg-white text-ink-primary hover:bg-slate-50";

  return (
    <button
      type="button"
      onClick={onCopy}
      disabled={isDisabled}
      className={`w-full relative border-[2px] border-slate-800 font-mali font-bold text-sm py-1 px-2 transition-transform duration-200 active:scale-95 ${classes} shadow-[2px_2px_0px_rgba(0,0,0,0.8)]`}
    >
      <div className="flex items-center justify-center gap-2">
        {status === "copying" && <Spinner />}
        {status === "idle" && <CopyIcon />}
        {status === "success" && <CheckIcon />}
        {status === "error" && <ErrorIcon />}
        <span>{label}</span>
      </div>
    </button>
  );
}

function Spinner() {
  return (
    <svg
      className="animate-spin -ml-1 h-3 w-3 text-ink-primary"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
    >
      <title>Copying...</title>
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      ></circle>
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      ></path>
    </svg>
  );
}

function CopyIcon() {
  return (
    <svg
      className="w-3 h-3"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <title>Copy</title>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
      ></path>
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      className="w-3 h-3"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <title>Success</title>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="3"
        d="M5 13l4 4L19 7"
      ></path>
    </svg>
  );
}

function ErrorIcon() {
  return (
    <svg
      className="w-3 h-3"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <title>Error</title>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        d="M6 18L18 6M6 6l12 12"
      ></path>
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      className="w-3 h-3"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <title>Close</title>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2.5"
        d="M6 18L18 6M6 6l12 12"
      />
    </svg>
  );
}

function resetStatusAfter(
  delayMs: number,
  timeoutRef: MutableRefObject<number | null>,
  setStatus: (status: CopyStatus) => void,
) {
  if (timeoutRef.current) {
    window.clearTimeout(timeoutRef.current);
  }
  timeoutRef.current = window.setTimeout(() => {
    setStatus("idle");
  }, delayMs);
}
