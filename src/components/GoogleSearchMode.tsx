import { Icons } from "./Icons";

interface GoogleSearchModeProps {
  status: "idle" | "success" | "copied" | "error";
  targetTabId: number | null;
  onSend: () => void;
}

export function GoogleSearchMode({
  status,
  targetTabId,
  onSend,
}: GoogleSearchModeProps) {
  const showSuccess = status === "success";
  const canSend = Boolean(targetTabId);
  return (
    <div className="relative flex min-h-[420px] w-[400px] flex-col overflow-hidden border border-foreground/20 bg-[radial-gradient(circle_at_92%_8%,rgba(212,175,55,0.24),transparent_34%),radial-gradient(circle_at_10%_100%,rgba(26,26,26,0.12),transparent_44%),linear-gradient(150deg,#fcf9f2_0%,#f6efe2_58%,#ece2d2_100%)] p-4 text-foreground">
      <div className="pointer-events-none absolute inset-0 opacity-28 [background-image:linear-gradient(rgba(26,26,26,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(26,26,26,0.04)_1px,transparent_1px)] [background-size:20px_20px]" />
      <div className="relative z-10 flex h-full flex-col">
        <SearchHeader showSuccess={showSuccess} />
        <SearchCard canSend={canSend} onSend={onSend} />
        <SearchFooter showSuccess={showSuccess} canSend={canSend} />
      </div>
    </div>
  );
}

function SearchHeader({ showSuccess }: { showSuccess: boolean }) {
  return (
    <header className="mb-3 border border-foreground/20 bg-background/74 px-3 py-3 backdrop-blur-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[10px] uppercase tracking-[0.22em] text-muted-fg/70">
            Discovery Bridge
          </p>
          <h2 className="mt-1 font-serif text-2xl leading-none text-foreground">
            Eragear Connector
          </h2>
        </div>
        {showSuccess ? (
          <span className="inline-flex h-8 w-8 items-center justify-center border border-accent/60 bg-accent/15 text-sm font-semibold text-accent">
            ✓
          </span>
        ) : (
          <span className="inline-flex h-8 w-8 items-center justify-center border border-foreground/20 bg-background/70 text-muted-fg">
            <Icons.Link className="h-4 w-4" />
          </span>
        )}
      </div>
    </header>
  );
}

function SearchCard({
  canSend,
  onSend,
}: {
  canSend: boolean;
  onSend: () => void;
}) {
  return (
    <main className="relative z-10 flex flex-1 flex-col border border-foreground/20 bg-background/78 p-4">
      <div className="mb-4 border-b border-foreground/12 pb-3">
        <div className="flex items-center gap-2">
          <Icons.Link className="h-5 w-5 text-accent" />
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-fg">
            Google Search Results Detected
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between">
        <p className="text-sm leading-7 text-foreground">
          Found search results on this page. Send them to Eragear so your AI
          assistant can reason with grounded web context.
        </p>

        <SearchHighlights />
        <SearchActionButton canSend={canSend} onSend={onSend} />
      </div>
    </main>
  );
}

function SearchHighlights() {
  return (
    <div className="mb-5 mt-5 space-y-2 border border-foreground/12 bg-muted-bg/35 p-3 text-xs leading-5 text-muted-fg">
      <div className="flex items-start gap-2">
        <span className="mt-0.5 text-accent">◆</span>
        <span>
          Results are packaged and delivered into your Eragear workspace.
        </span>
      </div>
      <div className="flex items-start gap-2">
        <span className="mt-0.5 text-accent">◆</span>
        <span>
          AI can cite these results while drafting and debugging responses.
        </span>
      </div>
    </div>
  );
}

function SearchActionButton({
  canSend,
  onSend,
}: {
  canSend: boolean;
  onSend: () => void;
}) {
  const buttonStyles = canSend
    ? "border-foreground bg-foreground text-background hover:-translate-y-0.5 hover:shadow-button"
    : "cursor-not-allowed border-muted-fg/25 bg-muted-fg/10 text-muted-fg/45 opacity-60";
  const label = canSend ? "Send Results To Eragear" : "Eragear Tab Not Found";

  return (
    <button
      type="button"
      onClick={onSend}
      disabled={!canSend}
      className={`inline-flex w-full items-center justify-center gap-2 border px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.12em] transition-all duration-500 ${buttonStyles}`}
    >
      <Icons.Send className="h-3.5 w-3.5" />
      {label}
    </button>
  );
}

function SearchFooter({
  showSuccess,
  canSend,
}: {
  showSuccess: boolean;
  canSend: boolean;
}) {
  if (showSuccess) {
    return (
      <footer className="mt-3 border border-accent/45 bg-accent/12 p-3 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-accent">
          Results sent successfully
        </p>
      </footer>
    );
  }

  if (canSend) {
    return null;
  }

  return (
    <footer className="mt-3 border border-yellow-700/35 bg-yellow-50/70 p-3 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-yellow-800">
        Open Eragear Web App in another tab
      </p>
      <p className="mt-1 text-[11px] text-muted-fg">
        Visit `eragear.app` to start receiving search context.
      </p>
    </footer>
  );
}
