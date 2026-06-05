import { useState, useEffect } from "react";
import { browser } from "wxt/browser";
import { Button } from "./ui";

interface ClipboardItem {
  id: string;
  content: string;
  source: string;
  timestamp: number;
}

interface HighlighterPenProps {
  onHighlight: (text: string) => void;
  active: boolean;
  onToggle: () => void;
}

export function HighlighterPen({
  onHighlight,
  active,
  onToggle,
}: HighlighterPenProps) {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [tooltipVisible, setTooltipVisible] = useState(false);

  useEffect(() => {
    const handleSelectionChange = () => {
      const selection = window.getSelection();
      if (!selection || selection.isCollapsed) {
        setTooltipVisible(false);
        return;
      }

      const range = selection.getRangeAt(0);
      const rect = range.getBoundingClientRect();

      setPosition({
        x: rect.left + rect.width / 2 - 20,
        y: rect.top - 60,
      });

      setTooltipVisible(true);
    };

    if (active) {
      document.addEventListener("selectionchange", handleSelectionChange);
      document.addEventListener("mouseup", handleSelectionChange);
    }

    return () => {
      document.removeEventListener("selectionchange", handleSelectionChange);
      document.removeEventListener("mouseup", handleSelectionChange);
    };
  }, [active]);

  const handleHighlightClick = () => {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed) return;

    const text = selection.toString().trim();
    if (text) {
      onHighlight(text);
      addToClipboard(text);
      selection.removeAllRanges();
      setTooltipVisible(false);
    }
  };

  const addToClipboard = async (content: string) => {
    const result = await browser.storage.local.get("clipboardItems");
    const items = (result as { clipboardItems?: ClipboardItem[] }).clipboardItems ?? [];

    const newItem: ClipboardItem = {
      id: Date.now().toString(),
      content,
      source: window.location.hostname,
      timestamp: Date.now(),
    };

    const updatedItems = [newItem, ...items];
    await browser.storage.local.set({ clipboardItems: updatedItems });
  };

  if (!active) return null;

  return (
    <>
      {tooltipVisible && (
        <div
          className="fixed z-[10000] animate-slide-in"
          style={{
            left: position.x,
            top: position.y,
          }}
        >
          <div className="flex gap-1 p-2 bg-background border border-foreground/15 shadow-hero">
            <Button
              type="button"
              onClick={handleHighlightClick}
              size="sm"
              variant="primary"
              className="w-9 h-9 p-0 flex items-center justify-center"
              title="Highlight and add to clipboard"
            >
              🖊️
            </Button>
            <Button
              type="button"
              onClick={onToggle}
              size="sm"
              variant="ghost"
              className="w-9 h-9 p-0 flex items-center justify-center border border-foreground/20"
              title="Đóng"
            >
              ✕
            </Button>
          </div>
        </div>
      )}
    </>
  );
}
