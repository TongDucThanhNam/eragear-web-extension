import ReactDOM from "react-dom/client";
import type { MutableRefObject, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { browser } from "wxt/browser";
import { createShadowRootUi } from "wxt/utils/content-script-ui/shadow-root";
import type { ContentScriptContext } from "wxt/utils/content-script-context";
import { GOOGLE_SEARCH_HOST_MATCHES } from "@/constants/hosts";
import {
  ERAGEAR_SESSION_KEY,
  ERAGEAR_UTM_PARAM,
  ERAGEAR_UTM_SOURCE,
} from "@/constants/eragear";
import { scrapeGoogleResults } from "@/utils/google-search";
import { isContextInvalidatedError } from "@/utils/extension-errors";
import "./overlay.css";

export default defineContentScript({
  matches: GOOGLE_SEARCH_HOST_MATCHES,
  cssInjectionMode: "ui",

  async main(ctx: ContentScriptContext) {
    const urlParams = new URLSearchParams(window.location.search);
    if (!isEragearSessionActive(urlParams)) {
      return;
    }

    const ui = await createShadowRootUi(ctx, {
      name: "eragear-google-overlay",
      position: "inline",
      onMount: (container) => {
        const wrapper = document.createElement("div");
        wrapper.className = "eragear-overlay-wrapper";
        container.append(wrapper);

        const root = ReactDOM.createRoot(wrapper);
        root.render(<SearchCopilotCard />);
        return root;
      },
      onRemove: (root) => {
        root?.unmount();
      },
    });

    ui.mount();
    ctx.onInvalidated(() => {
      ui.remove();
    });
  },
});

type SendStatus = "idle" | "sending" | "success" | "error";

const STATUS_LABELS: Record<SendStatus, string> = {
  idle: "Save result",
  sending: "Sending...",
  success: "Saved! ✦",
  error: "Error",
};

function SearchCopilotCard() {
  const [status, setStatus] = useState<SendStatus>("idle");
  const [visible, setVisible] = useState(true);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const handleSend = async () => {
    setStatus("sending");
    try {
      const results = scrapeGoogleResults(document);
      await browser.runtime.sendMessage({
        type: "CMD_FORWARD_SEARCH_RESULTS",
        data: results,
      });
      setStatus("success");
      resetStatusAfter(5000, timeoutRef, setStatus);
    } catch (error) {
      if (isContextInvalidatedError(error)) {
        return;
      }
      console.error(error);
      setStatus("error");
      resetStatusAfter(3000, timeoutRef, setStatus);
    }
  };

  if (!visible) {
    return null;
  }

  return (
    <OverlayContainer>
      <EditorialCard>
        <CardHeader onClose={() => setVisible(false)} />
        <SearchBody />
        <ActionButton status={status} onSend={handleSend} />
      </EditorialCard>
    </OverlayContainer>
  );
}

function OverlayContainer({ children }: { children: ReactNode }) {
  return (
    <div className="fixed bottom-8 right-8 z-[9999] animate-fade-in pointer-events-none">
      {children}
    </div>
  );
}

function EditorialCard({ children }: { children: ReactNode }) {
  return (
    <div className="editorial-card pointer-events-auto w-[280px] bg-[#F9F8F6] border border-[#1A1A1A]/10 p-5 shadow-[0_8px_32px_rgba(0,0,0,0.08)]">
      {children}
    </div>
  );
}

function CardHeader({ onClose }: { onClose: () => void }) {
  return (
    <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#1A1A1A]/10">
      <div className="flex items-center gap-2">
        <span className="text-lg">✦</span>
        <div>
          <h3 className="font-['Playfair_Display'] text-base text-[#1A1A1A] leading-tight">
            Search Copilot
          </h3>
          <span className="text-[9px] uppercase tracking-[0.25em] text-[#6C6863]">
            Eragear AI
          </span>
        </div>
      </div>
      <button
        type="button"
        onClick={onClose}
        className="w-7 h-7 flex items-center justify-center text-[#6C6863] hover:text-[#1A1A1A] transition-colors duration-300"
        aria-label="Close"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
}

function SearchBody() {
  return (
    <div className="mb-4">
      <p className="font-['Inter'] text-sm text-[#1A1A1A] leading-relaxed">
        Found search results.{" "}
        <span className="bg-[#EBE5DE] px-1">Save</span> to Eragear?
      </p>
    </div>
  );
}

function ActionButton({
  status,
  onSend,
}: {
  status: SendStatus;
  onSend: () => void;
}) {
  const isDisabled = status === "sending" || status === "success";

  const baseClasses = "w-full relative h-11 flex items-center justify-center overflow-hidden border transition-all duration-500 ease-[0.25,0.46,0.45,0.94]";

  const stateClasses = {
    idle: "bg-[#1A1A1A] border-[#1A1A1A] text-white hover:shadow-[0_8px_24px_rgba(0,0,0,0.2)]",
    sending: "bg-[#1A1A1A]/80 border-[#1A1A1A]/80 text-white/70 cursor-wait",
    success: "bg-[#D4AF37] border-[#D4AF37] text-[#1A1A1A]",
    error: "bg-red-900 border-red-900 text-white",
  };

  return (
    <button
      type="button"
      onClick={onSend}
      disabled={isDisabled}
      className={`${baseClasses} ${stateClasses[status]}`}
    >
      <span className="relative z-10 font-['Inter'] text-xs uppercase tracking-[0.2em] font-medium">
        {STATUS_LABELS[status]}
      </span>
    </button>
  );
}

function resetStatusAfter(
  delayMs: number,
  timeoutRef: MutableRefObject<number | null>,
  setStatus: (status: SendStatus) => void,
) {
  if (timeoutRef.current) {
    window.clearTimeout(timeoutRef.current);
  }
  timeoutRef.current = window.setTimeout(() => {
    setStatus("idle");
  }, delayMs);
}

function isEragearSessionActive(params: URLSearchParams): boolean {
  const isTriggered = params.get(ERAGEAR_UTM_PARAM) === ERAGEAR_UTM_SOURCE;
  if (isTriggered) {
    sessionStorage.setItem(ERAGEAR_SESSION_KEY, "true");
  }
  return sessionStorage.getItem(ERAGEAR_SESSION_KEY) === "true";
}
