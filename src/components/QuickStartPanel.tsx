import { Icons } from "./Icons";
import { Button, Card } from "./ui";

interface QuickStartPanelProps {
  onClose: () => void;
}

const SHORTCUTS = [
  {
    key: "Ctrl+Shift+E",
    description: "Open Eragear Copilot",
    category: "Global",
  },
  {
    key: "Ctrl+Shift+X",
    description: "Stop auto-sync",
    category: "Global",
  },
];

const PRESET_TEMPLATES = [
  {
    id: "deep-research",
    label: "Deep Research",
    description: "Research a topic across multiple AI models",
    steps: ["chatgpt", "claude", "gemini"],
    icon: "🔬",
  },
  {
    id: "code-review",
    label: "Code Review",
    description: "Analyze code with multiple expert perspectives",
    steps: ["deepseek", "claude", "chatgpt"],
    icon: "🔍",
  },
  {
    id: "content-creation",
    label: "Content Creation",
    description: "Generate and refine content through AI collaboration",
    steps: ["claude", "chatgpt", "grok"],
    icon: "✍️",
  },
  {
    id: "fact-check",
    label: "Fact Check",
    description: "Cross-verify facts with multiple AI providers",
    steps: ["chatgpt", "gemini", "deepseek"],
    icon: "✅",
  },
];

const PROVIDER_ICONS: Record<string, string> = {
  chatgpt: "🤖",
  claude: "🧠",
  gemini: "✨",
  deepseek: "🐋",
  grok: "🚀",
};

export function QuickStartPanel({ onClose }: QuickStartPanelProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/50 backdrop-blur-sm animate-fade-in">
      <Card variant="elevated" padding="none" className="relative w-[380px] overflow-hidden shadow-[0_24px_48px_rgba(26,26,26,0.15)]">
        {/* Header */}
        <div className="border-b border-foreground/10 bg-muted-bg/50 px-5 py-3">
          <div className="flex items-center justify-between">
            <div>
              <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] text-accent">
                <Icons.Crown className="h-3 w-3" />
                VIP
              </span>
              <h3 className="mt-1 font-serif text-lg">Quick Start</h3>
            </div>
            <button
              onClick={onClose}
              className="text-muted-fg/50 hover:text-foreground transition-colors text-xl"
            >
              ×
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="px-5 py-4 space-y-5 max-h-[400px] overflow-y-auto">
          {/* Keyboard Shortcuts */}
          <section>
            <h4 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-fg mb-2 flex items-center gap-1.5">
              <span>⌨️</span> Keyboard Shortcuts
            </h4>
            <div className="space-y-1.5">
              {SHORTCUTS.map((shortcut) => (
                <div
                  key={shortcut.key}
                  className="flex items-center justify-between border border-foreground/10 bg-background/60 px-3 py-2"
                >
                  <span className="text-xs text-muted-fg">{shortcut.description}</span>
                  <kbd className="px-2 py-1 text-[10px] font-mono font-semibold bg-foreground/10 border border-foreground/20">
                    {shortcut.key}
                  </kbd>
                </div>
              ))}
            </div>
          </section>

          {/* Preset Templates */}
          <section>
            <h4 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-fg mb-2 flex items-center gap-1.5">
              <span>🚀</span> Quick Templates
            </h4>
            <div className="grid grid-cols-2 gap-2">
              {PRESET_TEMPLATES.map((template) => (
                <button
                  key={template.id}
                  type="button"
                  className="border border-foreground/15 bg-background/70 p-3 text-left transition-all duration-500 hover:-translate-y-0.5 hover:border-foreground/30 hover:shadow-card"
                >
                  <span className="text-lg">{template.icon}</span>
                  <p className="mt-1 text-[11px] font-semibold text-foreground">
                    {template.label}
                  </p>
                  <p className="mt-0.5 text-[9px] text-muted-fg leading-3">
                    {template.description}
                  </p>
                  <div className="mt-2 flex gap-0.5">
                    {template.steps.map((step, i) => (
                      <span key={i} className="text-[10px]">
                        {PROVIDER_ICONS[step] || "🤖"}
                      </span>
                    ))}
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* Tips */}
          <section>
            <h4 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-fg mb-2 flex items-center gap-1.5">
              <span>💡</span> Pro Tips
            </h4>
            <ul className="space-y-1.5 text-[10px] text-muted-fg">
              <li className="flex items-start gap-2">
                <span className="text-accent">1.</span>
                <span>Drag provider stamps to reorder Pipeline steps</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-accent">2.</span>
                <span>Double-click any AI response to copy</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-accent">3.</span>
                <span>Battle mode auto-critiques between rounds</span>
              </li>
            </ul>
          </section>
        </div>

        {/* Footer */}
        <div className="border-t border-foreground/10 bg-muted-bg/50 px-5 py-3">
          <Button variant="secondary" size="sm" fullWidth onClick={onClose}>
            Got it
          </Button>
        </div>
      </Card>
    </div>
  );
}