import ReactDOM from "react-dom/client";
import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { browser } from "wxt/browser";
import { createShadowRootUi } from "wxt/utils/content-script-ui/shadow-root";
import { isContextInvalidatedError } from "@/utils/extension-errors";
import "./overlay.css";

// NOTE: Page Copilot is gated via registration: "runtime" (not auto-injected).
// It requires explicit programmatic injection via browser.scripting.executeScript.
// A future pass should add a user-gesture activation path (e.g. from popup).
export default defineContentScript({
  matches: ["<all_urls>"],
  registration: "runtime",
  cssInjectionMode: "ui",

  async main(ctx) {
    const ui = await createShadowRootUi(ctx, {
      name: "eragear-page-copilot",
      position: "inline",
      onMount: (container) => {
        const wrapper = document.createElement("div");
        wrapper.className = "eragear-overlay-wrapper";
        container.append(wrapper);

        const root = ReactDOM.createRoot(wrapper);
        root.render(<PageCopilotOverlay />);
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

type AIProvider = "chatgpt" | "claude" | "deepseek" | "gemini" | "grok";
type SendStatus = "idle" | "sending" | "success" | "error";

interface Provider {
  id: AIProvider;
  name: string;
  color: string;
  hoverBg: string;
  borderColor: string;
  icon: string;
}

const PROVIDERS: Provider[] = [
  { id: "chatgpt", name: "ChatGPT", color: "text-[#1A1A1A]", hoverBg: "hover:bg-[#1A1A1A]", borderColor: "border-[#1A1A1A]", icon: "🧠" },
  { id: "claude", name: "Claude", color: "text-[#1A1A1A]", hoverBg: "hover:bg-[#1A1A1A]", borderColor: "border-[#1A1A1A]", icon: "✍️" },
  { id: "deepseek", name: "DeepSeek", color: "text-[#1A1A1A]", hoverBg: "hover:bg-[#1A1A1A]", borderColor: "border-[#1A1A1A]", icon: "🐋" },
  { id: "gemini", name: "Gemini", color: "text-[#1A1A1A]", hoverBg: "hover:bg-[#1A1A1A]", borderColor: "border-[#1A1A1A]", icon: "✨" },
  { id: "grok", name: "Grok", color: "text-[#1A1A1A]", hoverBg: "hover:bg-[#1A1A1A]", borderColor: "border-[#1A1A1A]", icon: "🚀" },
];

function PageCopilotOverlay() {
  const [isOpen, setIsOpen] = useState(false);
  const [status, setStatus] = useState<SendStatus>("idle");
  const [pageTitle, setPageTitle] = useState("");
  const [contentPreview, setContentPreview] = useState("");
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    extractPageContent();
  }, []);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const extractPageContent = () => {
    const title = document.title || "Không có tiêu đề";
    setPageTitle(title.substring(0, 100));

    let content = "";
    const selectors = ["article", "main", "[role='main']", ".post-content", ".article-content", ".entry-content", ".content", "#content"];

    for (const sel of selectors) {
      const el = document.querySelector(sel) as HTMLElement | null;
      if (el) {
        content = el.innerText || "";
        break;
      }
    }

    if (!content) {
      content = (document.body as HTMLElement)?.innerText || "";
    }

    const cleaned = content.replace(/\s+/g, " ").replace(/\n+/g, "\n").trim().substring(0, 3000);
    setContentPreview(cleaned);
  };

  const handleSendToAI = async (provider: AIProvider) => {
    if (status === "sending" || status === "success") return;

    setStatus("sending");

    try {
      const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
      const originTabId = tab?.id;

      const prompt = `Phân tích nội dung trang web sau:\n\nTiêu đề: ${pageTitle}\n\nNội dung:\n${contentPreview}\n\nYêu cầu: Tóm tắt ý chính và liệt kê các điểm quan trọng.`;

      const result = await browser.runtime.sendMessage({
        type: "CMD_REQUEST_AI",
        provider,
        prompt,
        originTabId,
      });

      if (result?.success) {
        setStatus("success");
        resetStatusAfter(5000, timeoutRef, setStatus);
      } else {
        setStatus("error");
        resetStatusAfter(3000, timeoutRef, setStatus);
      }
    } catch (error) {
      if (isContextInvalidatedError(error)) {
        return;
      }
      console.error(error);
      setStatus("error");
      resetStatusAfter(3000, timeoutRef, setStatus);
    }
  };

  // Collapsed trigger button - elegant & minimal
  if (!isOpen) {
    return (
      <div className="fixed bottom-8 right-8 z-[9999]">
        <button
          onClick={() => setIsOpen(true)}
          className="group relative w-14 h-14 flex items-center justify-center
            bg-[#F9F8F6] border border-[#1A1A1A]/20
            shadow-[0_4px_16px_rgba(0,0,0,0.08)]
            hover:shadow-[0_8px_24px_rgba(0,0,0,0.12)]
            transition-all duration-500 ease-[0.25,0.46,0.45,0.94]"
          title="Mở Page Copilot"
        >
          <span className="text-xl">📌</span>
          <span className="absolute -top-px -right-px w-2 h-2 bg-[#D4AF37] opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        </button>
      </div>
    );
  }

  return (
    <OverlayContainer>
      <EditorialCard>
        <CardHeader onClose={() => setIsOpen(false)} />
        <PageInfo title={pageTitle} preview={contentPreview} />

        {status === "sending" ? (
          <div className="flex justify-center py-6">
            <EditorialSpinner />
          </div>
        ) : status === "success" ? (
          <div className="py-4 text-center">
            <p className="font-['Playfair_Display'] text-lg text-[#1A1A1A] italic">
              ✨ Đang mở Tab AI...
            </p>
            <p className="mt-1 text-xs text-[#6C6863] uppercase tracking-[0.2em]">
              Nhấn Enter để xác nhận
            </p>
          </div>
        ) : status === "error" ? (
          <div className="py-4 text-center">
            <p className="font-['Playfair_Display'] text-lg text-red-800 italic">
              😔 Có lỗi xảy ra
            </p>
          </div>
        ) : (
          <AIStampGrid onSelect={handleSendToAI} providers={PROVIDERS} />
        )}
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
    <div className="editorial-card pointer-events-auto w-[320px] bg-[#F9F8F6] border border-[#1A1A1A]/10 p-6 shadow-[0_8px_32px_rgba(0,0,0,0.08)]">
      {children}
    </div>
  );
}

function CardHeader({ onClose }: { onClose: () => void }) {
  return (
    <div className="flex items-center justify-between mb-5 pb-4 border-b border-[#1A1A1A]/10">
      <div className="flex items-center gap-3">
        <span className="text-lg">✦</span>
        <div>
          <h3 className="font-['Playfair_Display'] text-lg text-[#1A1A1A] leading-tight">
            Page Copilot
          </h3>
          <span className="text-[10px] uppercase tracking-[0.25em] text-[#6C6863]">
            AI Assistant
          </span>
        </div>
      </div>
      <button
        type="button"
        onClick={onClose}
        className="w-8 h-8 flex items-center justify-center text-[#6C6863] hover:text-[#1A1A1A] transition-colors duration-300"
        aria-label="Đóng"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
}

function PageInfo({ title, preview }: { title: string; preview: string }) {
  return (
    <div className="mb-5">
      <p className="text-xs uppercase tracking-[0.15em] text-[#6C6863] mb-2">
        Đã đọc lướt trang
      </p>
      <h4 className="font-['Playfair_Display'] text-base text-[#1A1A1A] leading-snug mb-2 line-clamp-2">
        {title}
      </h4>
      <div className="text-xs text-[#6C6863] leading-relaxed line-clamp-2 font-['Inter']">
        {preview.substring(0, 80)}...
      </div>
    </div>
  );
}

interface AIStampGridProps {
  onSelect: (provider: AIProvider) => void;
  providers: Provider[];
}

function AIStampGrid({ onSelect, providers }: AIStampGridProps) {
  return (
    <div>
      <p className="text-[10px] uppercase tracking-[0.2em] text-[#6C6863] mb-3">
        Chọn AI
      </p>
      <div className="grid grid-cols-5 gap-2">
        {providers.map((p) => (
          <button
            key={p.id}
            onClick={() => onSelect(p.id)}
            className="group flex flex-col items-center gap-1 py-3 px-1
              bg-transparent border border-[#1A1A1A]/10
              hover:border-[#D4AF37] hover:bg-[#1A1A1A]
              transition-all duration-500 ease-[0.25,0.46,0.45,0.94]
              shadow-[0_2px_8px_rgba(0,0,0,0.02)]
              hover:shadow-[0_4px_16px_rgba(0,0,0,0.08)]"
            title={`Gửi tới ${p.name}`}
          >
            <span className="text-lg group-hover:scale-110 transition-transform duration-500">{p.icon}</span>
            <span className={`text-[8px] uppercase tracking-[0.15em] ${p.color} group-hover:text-white transition-colors duration-500`}>
              {p.name}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

function EditorialSpinner() {
  return (
    <svg
      className="animate-spin w-5 h-5 text-[#1A1A1A]"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
    >
      <title>Đang gửi...</title>
      <circle
        className="opacity-20"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="1"
      />
      <path
        className="opacity-70"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  );
}

function resetStatusAfter(
  delayMs: number,
  timeoutRef: React.MutableRefObject<number | null>,
  setStatus: (status: SendStatus) => void,
) {
  if (timeoutRef.current) {
    window.clearTimeout(timeoutRef.current);
  }
  timeoutRef.current = window.setTimeout(() => {
    setStatus("idle");
  }, delayMs);
}
