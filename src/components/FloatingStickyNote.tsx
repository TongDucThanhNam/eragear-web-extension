import { useState, useEffect } from "react";
import { ClipboardBoard } from "@/components/ClipboardBoard";

interface FloatingStickyNoteProps {
  content: string;
  setContent: (content: string) => void;
  onClose: () => void;
  onSendToAI?: (provider: string) => void;
  onSaveToEragear?: () => void;
  onOpenTemplates?: () => void;
  onOpenClipboard?: () => void;
  isStreaming?: boolean;
  streamingContent?: string;
}

export function FloatingStickyNote({
  content,
  setContent,
  onClose,
  onSendToAI,
  onSaveToEragear,
  onOpenTemplates,
  onOpenClipboard,
  isStreaming,
  streamingContent,
}: FloatingStickyNoteProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [position, setPosition] = useState({ x: 20, y: 20 });
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [clipboardVisible, setClipboardVisible] = useState(false);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragOffset({
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    });
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging) {
        setPosition({
          x: e.clientX - dragOffset.x,
          y: e.clientY - dragOffset.y,
        });
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isDragging, dragOffset]);

  return (
    <div
      className={`fixed z-[9999] w-[340px] ${
        isDragging ? "cursor-grabbing" : "cursor-grab"
      }`}
      style={{
        left: position.x,
        top: position.y,
      }}
    >
      <div
        className={`editorial-card transition-all duration-500 ease-[0.25,0.46,0.45,0.94] ${
          isDragging
            ? "shadow-[0_16px_48px_rgba(0,0,0,0.15)] scale-[1.02]"
            : "shadow-[0_8px_32px_rgba(0,0,0,0.08)] hover:shadow-[0_12px_40px_rgba(0,0,0,0.12)]"
        }`}
      >
        {/* Header - draggable */}
        <div
          className="flex items-center justify-between px-5 py-4 border-b border-[#1A1A1A]/10 cursor-move"
          onMouseDown={handleMouseDown}
        >
          <div className="flex items-center gap-2">
            <span className="text-sm text-[#D4AF37]">✦</span>
            <span className="font-['Playfair_Display'] text-sm text-[#1A1A1A]">
              Note {isStreaming && <span className="animate-pulse ml-2 text-xs text-accent">Streaming...</span>}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center text-[#6C6863] hover:text-[#1A1A1A] transition-colors duration-300"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Text Area */}
        <div className="p-5">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full h-40 bg-transparent resize-none text-sm font-['Inter'] leading-relaxed outline-none text-[#1A1A1A] placeholder:text-[#6C6863] placeholder:italic"
            placeholder="Nhập nội dung..."
          />
          
          {(isStreaming || streamingContent) && (
            <div className="mt-4 p-3 bg-accent/5 border border-accent/10 rounded-sm max-h-40 overflow-y-auto">
              <div className="text-[10px] uppercase tracking-wider text-accent mb-1 font-bold">
                AI Response
              </div>
              <div className="text-xs text-[#1A1A1A] leading-relaxed whitespace-pre-wrap font-sans italic">
                {streamingContent}
                {isStreaming && <span className="inline-block w-1 h-3 ml-1 bg-accent animate-blink" />}
              </div>
            </div>
          )}
        </div>

        {/* AI Stamps */}
        {onSendToAI && (
          <div className="px-5 pb-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[9px] uppercase tracking-[0.2em] text-[#6C6863]">
                Gửi tới AI
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              <AIStampButton label="GPT" onClick={() => onSendToAI("chatgpt")} />
              <AIStampButton label="Claude" onClick={() => onSendToAI("claude")} />
              <AIStampButton label="Gemini" onClick={() => onSendToAI("gemini")} />
              <AIStampButton label="DeepSeek" onClick={() => onSendToAI("deepseek")} />
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="px-5 pb-5 pt-2 border-t border-[#1A1A1A]/10">
          <div className="flex gap-2">
            {onOpenClipboard && (
              <ActionButton
                label="Clipboard"
                icon="📋"
                onClick={onOpenClipboard}
                variant="secondary"
              />
            )}
            {onOpenTemplates && (
              <ActionButton
                label="Templates"
                icon="🛠️"
                onClick={onOpenTemplates}
                variant="secondary"
              />
            )}
            {onSaveToEragear && (
              <ActionButton
                label="Lưu"
                icon="💾"
                onClick={onSaveToEragear}
                variant="primary"
              />
            )}
          </div>
        </div>

        {/* Clipboard Modal */}
        {clipboardVisible && (
          <ClipboardBoard
            onSelectItem={(item) => {
              setContent(content ? `${content}\n\n${item.content}` : item.content);
              setClipboardVisible(false);
            }}
            onClearAll={() => {
              setClipboardVisible(false);
            }}
            onClose={() => {
              setClipboardVisible(false);
            }}
          />
        )}
      </div>

      {/* Decorative gold accent */}
      <div className="absolute -top-px left-1/2 -translate-x-1/2 w-16 h-1 bg-[#D4AF37]" />
    </div>
  );
}

function AIStampButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex flex-col items-center gap-1 py-3
        bg-transparent border border-[#1A1A1A]/10
        hover:border-[#D4AF37] hover:bg-[#1A1A1A]
        transition-all duration-500 ease-[0.25,0.46,0.45,0.94]
        shadow-[0_2px_8px_rgba(0,0,0,0.02)]
        hover:shadow-[0_4px_16px_rgba(0,0,0,0.08)]"
    >
      <span className="text-xs group-hover:scale-110 transition-transform duration-500">
        {getAIcon(label)}
      </span>
      <span className="text-[8px] uppercase tracking-[0.15em] text-[#1A1A1A] group-hover:text-white transition-colors duration-500">
        {label}
      </span>
    </button>
  );
}

function getAIcon(label: string): string {
  const icons: Record<string, string> = {
    GPT: "🧠",
    Claude: "✍️",
    Gemini: "✨",
    DeepSeek: "🐋",
  };
  return icons[label] || "🤖";
}

function ActionButton({
  label,
  icon,
  onClick,
  variant,
}: {
  label: string;
  icon: string;
  onClick: () => void;
  variant: "primary" | "secondary";
}) {
  const baseClasses = "flex-1 relative h-10 flex items-center justify-center gap-2 overflow-hidden border transition-all duration-500 ease-[0.25,0.46,0.45,0.94]";

  const variantClasses = {
    primary: "bg-[#1A1A1A] border-[#1A1A1A] text-white hover:shadow-[0_8px_24px_rgba(0,0,0,0.2)]",
    secondary: "bg-transparent border border-[#1A1A1A]/30 text-[#1A1A1A] hover:border-[#1A1A1A] hover:bg-[#1A1A1A] hover:text-white",
  };

  return (
    <button
      type="button"
      onClick={onClick}
      className={`${baseClasses} ${variantClasses[variant]}`}
    >
      <span className="text-xs">{icon}</span>
      <span className="text-[10px] uppercase tracking-[0.15em] font-medium">
        {label}
      </span>
    </button>
  );
}
