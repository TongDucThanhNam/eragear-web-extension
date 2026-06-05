import { useEffect, useState } from "react";
import { Button, Card } from "./ui";

interface AINotificationProps {
  visible: boolean;
  provider: string;
  message: string;
  onAction?: () => void;
  onDismiss: () => void;
  autoDismiss?: number;
}

export function AINotification({
  visible,
  provider,
  message,
  onAction,
  onDismiss,
  autoDismiss = 5000,
}: AINotificationProps) {
  const [progress, setProgress] = useState(100);

  useEffect(() => {
    if (!visible) {
      setProgress(100);
      return;
    }

    const startTime = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(
        0,
        ((autoDismiss - elapsed) / autoDismiss) * 100,
      );
      setProgress(remaining);

      if (remaining <= 0) {
        clearInterval(interval);
        onDismiss();
      }
    }, 50);

    return () => clearInterval(interval);
  }, [visible, autoDismiss, onDismiss]);

  if (!visible) return null;

  return (
    <div className="fixed z-[10001] animate-slide-in top-5 right-5">
      <Card variant="elevated" className="w-80 relative">
        <div className="p-4">
          <div className="flex items-start gap-3 mb-3">
            <div className="text-2xl">🤖</div>
            <div className="flex-1">
              <div className="font-serif font-bold text-sm mb-1 foreground">
                {provider.charAt(0).toUpperCase() + provider.slice(1)} Complete
              </div>
              <div className="text-xs opacity-90 font-sans muted-fg">
                {message}
              </div>
            </div>
            <button
              type="button"
              onClick={onDismiss}
              className="text-foreground hover:accent transition-all duration-500 p-1"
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

          {onAction && (
            <Button
              type="button"
              onClick={onAction}
              variant="primary"
              fullWidth
            >
              💾 Save to Eragear
            </Button>
          )}
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-foreground/10 overflow-hidden">
          <div
            className="h-full bg-accent transition-all duration-50 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>
      </Card>
    </div>
  );
}
