import { useState, useEffect, useRef } from "react";
import { browser } from "wxt/browser";
import { Button, Textarea, Card, Badge } from "./ui";
import { Icons } from "./Icons";

interface QuickAIProps {
  onClose?: () => void;
}

interface AIResponseMessage {
  action: string;
  provider: string;
  text?: string;
  streaming?: boolean;
  done?: boolean;
}

type AIProvider = "chatgpt" | "claude" | "gemini" | "grok" | "deepseek";

// Provider icons kept as emoji due to brand recognition requirements
const PROVIDER_META: Record<AIProvider, { name: string; icon: string; color: string }> = {
  chatgpt: { name: "ChatGPT", icon: "🤖", color: "#10a37f" },
  claude: { name: "Claude", icon: "🧠", color: "#d97706" },
  gemini: { name: "Gemini", icon: "✨", color: "#4285f4" },
  grok: { name: "Grok", icon: "🚀", color: "#000000" },
  deepseek: { name: "DeepSeek", icon: "🐋", color: "#3b82f6" },
};

export function QuickAI({ onClose }: QuickAIProps) {
  const [prompt, setPrompt] = useState("");
  const [provider, setProvider] = useState<AIProvider>("chatgpt");
  const [response, setResponse] = useState("");
  const [loading, setLoading] = useState(false);
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState("");
  const responseRef = useRef("");

  useEffect(() => {
    const listener = (message: AIResponseMessage) => {
      if (message.action === "AI_RESPONSE" && message.provider === provider) {
        if (message.done) {
          setStreaming(false);
          setLoading(false);
        } else if (message.text && message.streaming) {
          setStreaming(true);
          responseRef.current += message.text;
          setResponse(responseRef.current);
        }
      }
    };

    browser.runtime.onMessage.addListener(listener);
    return () => {
      browser.runtime.onMessage.removeListener(listener);
    };
  }, [provider]);

  const handleAsk = async () => {
    if (!prompt.trim()) return;

    setLoading(true);
    setStreaming(false);
    setResponse("");
    responseRef.current = "";
    setError("");

    try {
      const [tab] = await browser.tabs.query({
        active: true,
        currentWindow: true,
      });
      const originTabId = tab?.id;

      const result = await browser.runtime.sendMessage({
        type: "CMD_REQUEST_AI",
        provider,
        prompt,
        originTabId,
      });

      if (!result?.success) {
        setError(result?.error || "Failed to request AI");
        setLoading(false);
      }
    } catch (err) {
      setError((err as Error).message);
      setLoading(false);
    }
  };

  const handleClear = () => {
    setPrompt("");
    setResponse("");
    setError("");
    responseRef.current = "";
  };

  const currentMeta = PROVIDER_META[provider];

  return (
    <div className="relative flex h-[600px] w-[400px] flex-col overflow-hidden bg-[radial-gradient(circle_at_86%_12%,rgba(212,175,55,0.24),transparent_34%),radial-gradient(circle_at_8%_92%,rgba(26,26,26,0.12),transparent_42%),linear-gradient(136deg,#fbf8f2_0%,#f5efe4_48%,#ede5d8_100%)]">
      <div className="pointer-events-none absolute inset-0 opacity-35 [background-image:linear-gradient(rgba(26,26,26,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(26,26,26,0.04)_1px,transparent_1px)] [background-size:22px_22px]" />

      <div className="relative z-10 flex h-full flex-col p-4">
        {/* Header */}
        <header className="mb-4 luxury-enter">
          <div className="flex items-center justify-between">
            <div>
              <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] text-accent">
                <Icons.Crown className="h-3 w-3" />
                VIP
              </span>
              <h2 className="mt-1 font-serif text-2xl">Quick AI</h2>
            </div>
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="border border-foreground/20 bg-background/70 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-fg transition-all duration-500 hover:border-foreground/35 hover:text-foreground"
              >
                Back
              </button>
            )}
          </div>
        </header>

        {/* Provider Selector */}
        <section className="mb-3 flex items-center gap-3">
          <span className="text-[10px] uppercase tracking-[0.14em] text-muted-fg">Provider:</span>
          <div className="flex flex-1 gap-2">
            {(Object.keys(PROVIDER_META) as AIProvider[]).map((p) => {
              const meta = PROVIDER_META[p];
              const isSelected = p === provider;
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => setProvider(p)}
                  className={`flex items-center gap-1 border px-2 py-1.5 text-xs font-semibold transition-all duration-500 ${
                    isSelected ? "border-accent/60 bg-accent/15 text-accent shadow-[0_2px_8px_rgba(212,175,55,0.15)]" : "border-foreground/15 bg-background/70 text-muted-fg hover:border-foreground/30 hover:text-foreground"
                  }`}
                >
                  <span>{meta.icon}</span>
                  <span className="hidden sm:inline">{meta.name}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Input */}
        <Textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Enter your question or content to process..."
          disabled={loading}
          rows={4}
          fullWidth
          className="mb-3 border-foreground/20 bg-background/78 text-sm leading-6 placeholder:text-muted-fg/65 focus:border-accent/70 focus:bg-background focus:ring-4 focus:ring-accent/15"
        />

        {/* Actions */}
        <div className="mb-3 flex gap-2">
          <Button
            type="button"
            onClick={handleAsk}
            disabled={loading || !prompt.trim()}
            fullWidth
            isLoading={loading && !streaming}
          >
            {loading && streaming ? "Responding..." : "Send Request"}
          </Button>
          <Button
            type="button"
            onClick={handleClear}
            disabled={loading}
            variant="secondary"
          >
            Clear
          </Button>
        </div>

        {/* Error */}
        {error && (
          <Card variant="outlined" padding="sm" className="mb-3 border-red-300/50 bg-red-50/70">
            <p className="text-xs text-red-700">{error}</p>
          </Card>
        )}

        {/* Response */}
        {response && (
          <Card variant="default" padding="md" className="flex-1 overflow-y-auto">
            <div className="mb-2 flex items-center gap-2">
              <Badge variant="accent" size="sm">{currentMeta.icon} {currentMeta.name}</Badge>
              <span className="text-[10px] text-muted-fg/70">Response</span>
            </div>
            <p className="whitespace-pre-wrap text-sm leading-6 text-foreground">
              {response}
            </p>
          </Card>
        )}

        {/* Loading */}
        {loading && !response && (
          <Card variant="default" padding="md" className="flex items-center justify-center gap-3">
            <div className="flex gap-1.5">
              <span className="h-2 w-2 rounded-full bg-accent animate-bounce" style={{ animationDelay: "0s" }} />
              <span className="h-2 w-2 rounded-full bg-accent animate-bounce" style={{ animationDelay: "0.15s" }} />
              <span className="h-2 w-2 rounded-full bg-accent animate-bounce" style={{ animationDelay: "0.3s" }} />
            </div>
            <span className="text-xs text-muted-fg">
              {streaming ? "Waiting for response..." : "Connecting..."}
            </span>
          </Card>
        )}
      </div>
    </div>
  );
}