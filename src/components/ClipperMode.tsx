import type { ReactNode } from "react";
import { Icons } from "./Icons";
import { PropertyRow } from "./PropertyRow";
import type { ClipMetadata } from "@/utils/extension-protocol";

type MetadataField = keyof ClipMetadata;
type PopupMode =
  | "clipper"
  | "search"
  | "ai-settings"
  | "quick-ai"
  | "ai-hub"
  | "cyborg-settings";

interface ClipperModeProps {
  loading: boolean;
  metadata: ClipMetadata;
  setMetadata: (v: ClipMetadata) => void;
  markdownBody: string;
  setMarkdownBody: (v: string) => void;
  showProperties: boolean;
  setShowProperties: (v: boolean) => void;
  targetTabId: number | null;
  status: "idle" | "success" | "copied" | "error";
  onAction: (type: "COPY" | "SEND") => void;
  onNavigate: (mode: PopupMode) => void;
}

// Navigation items using proper icons instead of emojis
const NAV_ITEMS: Array<{
  mode: Exclude<PopupMode, "clipper" | "search">;
  label: string;
  icon: ReactNode;
}> = [
  {
    mode: "ai-settings",
    label: "AI Sites",
    icon: <Icons.Settings className="h-3.5 w-3.5" />,
  },
  {
    mode: "quick-ai",
    label: "Quick AI",
    icon: <Icons.Send className="h-3.5 w-3.5" />,
  },
  {
    mode: "ai-hub",
    label: "AI Hub",
    icon: <Icons.Arena className="h-3.5 w-3.5" />,
  },
  {
    mode: "cyborg-settings",
    label: "Cyborg",
    icon: <Icons.Sparkle className="h-3.5 w-3.5" />,
  },
];

const PROPERTY_FIELDS: Array<{
  key: MetadataField;
  label: string;
  icon: ReactNode;
}> = [
  { key: "title", label: "title", icon: <Icons.Title /> },
  { key: "url", label: "source", icon: <Icons.Link /> },
  { key: "author", label: "author", icon: <Icons.User /> },
  { key: "published", label: "published", icon: <Icons.Calendar /> },
  { key: "created", label: "created", icon: <Icons.Calendar /> },
  { key: "tags", label: "tags", icon: <Icons.Hash /> },
];

export function ClipperMode({
  loading,
  metadata,
  setMetadata,
  markdownBody,
  setMarkdownBody,
  showProperties,
  setShowProperties,
  targetTabId,
  status,
  onAction,
  onNavigate,
}: ClipperModeProps) {
  const updateMetadata = (field: MetadataField, value: string) => {
    setMetadata({ ...metadata, [field]: value });
  };

  return (
    <div className="relative h-[600px] w-[400px] overflow-hidden border border-foreground/18 bg-[linear-gradient(150deg,#fbf8f1_0%,#f4ecde_54%,#e9ddca_100%)] text-foreground">
      {/* VIP Glow Effect */}
      <div className="pointer-events-none absolute -inset-px opacity-30">
        <div className="absolute -top-1/2 left-1/2 h-[200%] w-[200%] -translate-x-1/2 bg-gradient-radial from-accent/10 via-transparent to-transparent" />
      </div>

      {/* Subtle grid pattern */}
      <div className="pointer-events-none absolute inset-0 opacity-24 [background-image:linear-gradient(rgba(26,26,26,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(26,26,26,0.03)_1px,transparent_1px)] [background-size:22px_22px]" />

      <div className="relative z-10 flex h-full flex-col p-2.5">
        <ClipperHeader
          loading={loading}
          showProperties={showProperties}
          onToggle={() => setShowProperties(!showProperties)}
          metadata={metadata}
          onMetadataChange={updateMetadata}
          onNavigate={onNavigate}
        />
        <ClipperBody
          loading={loading}
          value={markdownBody}
          onChange={setMarkdownBody}
        />
        <ClipperFooter
          targetTabId={targetTabId}
          status={status}
          markdownBody={markdownBody}
          onAction={onAction}
        />
      </div>
    </div>
  );
}

function ClipperHeader({
  loading,
  showProperties,
  onToggle,
  metadata,
  onMetadataChange,
  onNavigate,
}: {
  loading: boolean;
  showProperties: boolean;
  onToggle: () => void;
  metadata: ClipMetadata;
  onMetadataChange: (field: MetadataField, value: string) => void;
  onNavigate: (mode: PopupMode) => void;
}) {
  return (
    <header className="mb-2 flex-shrink-0 border border-foreground/18 bg-background/84 shadow-[0_8px_20px_rgba(26,26,26,0.05)]">
      <div className="border-b border-foreground/10 px-3 py-3">
        <div className="flex items-center justify-between gap-2">
          <div className="luxury-enter">
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1 text-[10px] uppercase tracking-[0.2em] text-accent">
                <Icons.Crown className="w-3 h-3" />
                <span>VIP</span>
              </span>
              <span className="text-[10px] text-muted-fg/50">|</span>
              <p className="text-[10px] uppercase tracking-[0.2em] text-muted-fg/70">
                Capture Workspace
              </p>
            </div>
            <h2 className="mt-0.5 font-serif text-[37px] leading-none text-foreground luxury-float">
              Eragear Clipper
            </h2>
          </div>
          <button
            type="button"
            onClick={onToggle}
            className="btn-press inline-flex items-center gap-1.5 border border-foreground/18 bg-background/90 px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-fg transition-all duration-500 hover:border-foreground/35 hover:bg-background hover:text-foreground hover:-translate-y-0.5"
          >
            {showProperties ? <Icons.ChevronDown /> : <Icons.ChevronRight />}
            Properties
          </button>
        </div>
      </div>

      <div className="flex gap-1.5 overflow-x-auto px-2 py-2">
        {NAV_ITEMS.map((item, index) => (
          <button
            key={item.mode}
            type="button"
            onClick={() => onNavigate(item.mode)}
            className="nav-item-enter inline-flex min-w-fit items-center gap-1.5 whitespace-nowrap border border-foreground/14 bg-background/72 px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-fg transition-all duration-500 hover:-translate-y-0.5 hover:border-foreground/30 hover:bg-background hover:text-foreground hover:shadow-[0_4px_12px_rgba(200,164,68,0.15)]"
            style={{ animationDelay: `${0.1 + index * 0.05}s` }}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
      </div>

      {showProperties && !loading && (
        <div className="luxury-enter">
          <ClipperProperties
            metadata={metadata}
            onMetadataChange={onMetadataChange}
          />
        </div>
      )}
    </header>
  );
}

function ClipperProperties({
  metadata,
  onMetadataChange,
}: {
  metadata: ClipMetadata;
  onMetadataChange: (field: MetadataField, value: string) => void;
}) {
  return (
    <div className="max-h-36 space-y-1 overflow-y-auto border-t border-foreground/10 bg-background/75 px-2 py-2">
      {PROPERTY_FIELDS.map((field) => (
        <PropertyRow
          key={field.key}
          icon={field.icon}
          label={field.label}
          value={metadata[field.key]}
          onChange={(value) => onMetadataChange(field.key, value)}
        />
      ))}
    </div>
  );
}

function ClipperBody({
  loading,
  value,
  onChange,
}: {
  loading: boolean;
  value: string;
  onChange: (value: string) => void;
}) {
  if (loading) {
    return (
      <section className="luxury-enter-delay-2 flex min-h-0 flex-1 animate-pulse border border-foreground/15 bg-background/82 p-4 shadow-[0_10px_24px_rgba(26,26,26,0.05)]">
        <div className="w-full space-y-3 opacity-70">
          <div className="h-3 w-3/4 skeleton-shimmer rounded" />
          <div className="h-3 w-full skeleton-shimmer rounded" />
          <div className="h-3 w-5/6 skeleton-shimmer rounded" />
          <div className="h-3 w-4/5 skeleton-shimmer rounded" />
          <div className="h-3 w-11/12 skeleton-shimmer rounded" />
        </div>
      </section>
    );
  }

  return (
    <section className="luxury-enter-delay-2 min-h-0 flex-1 border border-foreground/15 bg-[linear-gradient(180deg,rgba(255,255,255,0.72)_0%,rgba(246,239,227,0.82)_100%)] shadow-[0_10px_24px_rgba(26,26,26,0.05)]">
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-full w-full resize-none bg-transparent p-3.5 text-[13px] leading-7 text-foreground outline-none placeholder:text-muted-fg/45 focus:bg-background/88 transition-colors duration-300"
        spellCheck={false}
        placeholder="Preview will appear here..."
      />
    </section>
  );
}

function ClipperFooter({
  targetTabId,
  status,
  markdownBody,
  onAction,
}: {
  targetTabId: number | null;
  status: "idle" | "success" | "copied" | "error";
  markdownBody: string;
  onAction: (type: "COPY" | "SEND") => void;
}) {
  const hasContent = Boolean(markdownBody);
  const copyStyles =
    status === "copied"
      ? "border-accent/65 bg-accent/18 text-accent premium-pulse"
      : hasContent
        ? "border-foreground/28 bg-background/86 text-foreground hover:-translate-y-0.5 hover:border-foreground/42 hover:shadow-[0_4px_16px_rgba(200,164,68,0.2)]"
        : "cursor-not-allowed border-muted-fg/20 bg-muted-fg/5 text-muted-fg/45 opacity-55";
  const sendStyles =
    status === "success"
      ? "border-accent/65 bg-accent/18 text-accent premium-pulse"
      : hasContent
        ? "border-foreground bg-foreground text-background hover:-translate-y-0.5 hover:shadow-[0_6px_20px_rgba(26,26,26,0.25)]"
        : "cursor-not-allowed border-muted-fg/20 bg-muted-fg/5 text-muted-fg/45 opacity-55";

  return (
    <footer className="luxury-enter-delay-3 mt-2.5 flex-shrink-0 border border-foreground/18 bg-background/82 p-2 shadow-[0_-6px_20px_rgba(26,26,26,0.04)]">
      <div
        className={`grid gap-2 ${targetTabId ? "grid-cols-2" : "grid-cols-1"}`}
      >
        {targetTabId && (
          <button
            type="button"
            onClick={() => onAction("SEND")}
            disabled={!hasContent}
            className={`btn-press inline-flex items-center justify-center gap-1.5 border px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.1em] transition-all duration-500 ${sendStyles}`}
            title="Send to Eragear"
          >
            {status === "success" ? (
              <span className="status-pop flex items-center gap-1.5">
                <span className="text-lg">✓</span>
                <span>Sent</span>
              </span>
            ) : (
              <>
                <Icons.Send className="w-3.5 h-3.5" />
                <span>Send</span>
              </>
            )}
          </button>
        )}

        <button
          type="button"
          onClick={() => onAction("COPY")}
          disabled={!hasContent}
          className={`btn-press flex items-center justify-center gap-2 border px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.1em] transition-all duration-500 ${copyStyles}`}
        >
          {status === "copied" ? (
            <span className="status-pop flex items-center gap-2">
              <span className="text-lg">✓</span>
              <span>Copied</span>
            </span>
          ) : (
            <>
              <Icons.Copy className="w-3 h-3" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
    </footer>
  );
}
