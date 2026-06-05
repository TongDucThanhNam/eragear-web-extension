import { useState, useEffect, useCallback } from "react";
import { browser } from "wxt/browser";
import { Button, Input, Card, Badge } from "./ui";

interface ClipboardItem {
  id: string;
  content: string;
  source: string;
  timestamp: number;
}

interface ClipboardBoardProps {
  onSelectItem: (item: ClipboardItem) => void;
  onClearAll: () => void;
  onClose: () => void;
}

export function ClipboardBoard({
  onSelectItem,
  onClearAll,
  onClose,
}: ClipboardBoardProps) {
  const [items, setItems] = useState<ClipboardItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  const loadItems = useCallback(async () => {
    const result = await browser.storage.local.get("clipboardItems");
    setItems((result as { clipboardItems?: ClipboardItem[] }).clipboardItems ?? []);
  }, []);

  useEffect(() => {
    loadItems();
    browser.storage.onChanged.addListener((changes) => {
      if (changes.clipboardItems) {
        const change = changes.clipboardItems as { newValue?: ClipboardItem[] };
        setItems(change.newValue || []);
      }
    });
  }, [loadItems]);

  const deleteItem = (id: string) => {
    const updatedItems = items.filter((item) => item.id !== id);
    setItems(updatedItems);
    browser.storage.local.set({ clipboardItems: updatedItems });
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return "Vừa xong";
    if (diffMins < 60) return `${diffMins} phút trước`;
    return date.toLocaleDateString("vi-VN");
  };

  const filteredItems = items.filter(
    (item) =>
      item.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.source.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const totalChars = filteredItems.reduce(
    (acc, item) => acc + item.content.length,
    0,
  );

  const copyAll = () => {
    const allContent = items
      .map((item) => `## ${item.source}\n\n${item.content}\n\n---\n`)
      .join("\n");
    navigator.clipboard.writeText(allContent);
    onClose();
  };

  return (
    <div className="fixed z-[10002] inset-0 bg-black/50 flex items-center justify-center">
      <div className="w-[700px] max-h-[80vh] overflow-hidden flex flex-col">
        <Card variant="elevated" className="flex flex-col h-full">
          <div className="p-5 bg-muted-bg border-b border-foreground/10">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-serif text-2xl font-bold foreground">
                📋 Clipboard
              </h2>
              <button
                type="button"
                onClick={onClose}
                className="text-foreground hover:text-accent transition-all duration-500 p-1"
                title="Đóng"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  role="img"
                  aria-label="Đóng"
                >
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="flex gap-3">
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm kiếm..."
                fullWidth
              />
              <Button
                type="button"
                variant="secondary"
                onClick={onClearAll}
                disabled={items.length === 0}
              >
                🗑️ Xóa hết
              </Button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-5">
            {filteredItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <span className="text-6xl mb-4">📋</span>
                <p className="text-lg font-medium muted-fg mb-2">
                  Chưa có mục nào trong bảng kẹp
                </p>
                <p className="text-sm muted-fg opacity-70">
                  Bôi đen text trên bất kỳ webpage và thêm vào bảng kẹp
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredItems.map((item) => (
                  <Card key={item.id} hover>
                    <div className="p-4">
                      <div className="flex items-center gap-2 mb-3">
                        <Badge variant="default" size="sm">
                          🌐 {item.source}
                        </Badge>
                        <span className="text-xs muted-fg ml-auto">
                          {formatDate(item.timestamp)}
                        </span>
                        <button
                          type="button"
                          onClick={() => deleteItem(item.id)}
                          className="text-sm muted-fg hover:text-foreground transition-all duration-500"
                          title="Xóa"
                        >
                          🗑️
                        </button>
                      </div>
                      <p className="text-sm foreground mb-3 line-clamp-3">
                        {item.content.slice(0, 200)}
                        {item.content.length > 200 ? "..." : ""}
                      </p>
                      <Button
                        type="button"
                        variant="primary"
                        onClick={() => onSelectItem(item)}
                        fullWidth
                      >
                        ✏️ Chọn
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>

          <div className="p-4 bg-muted-bg border-t border-foreground/10 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <span className="text-sm font-bold foreground">
                {filteredItems.length} mục
              </span>
              <span className="text-xs muted-fg">{totalChars} ký tự</span>
            </div>
            <Button
              type="button"
              onClick={copyAll}
              disabled={items.length === 0}
            >
              📋 Copy tất cả
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
