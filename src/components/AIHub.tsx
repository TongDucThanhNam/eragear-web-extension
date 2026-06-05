/**
 * AI Hub Component
 * Routing Stamps + AI Debate + Pipeline features
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { browser } from "wxt/browser";
import { Icons } from "./Icons";
import {
  PROVIDER_METADATA,
  getRecommendedProvider,
  type AIProviderType,
  type DebateConfig,
  type PipelineStep,
} from "@/utils/ai-adapters";
import {
  runAIBattle,
  runAIDebate,
  runPipeline,
  type BattleRound,
  type DebateResult,
  type PipelineResult,
  type SynthesisResult,
} from "@/utils/ai-adapters/AIOperator";
import { Badge, Card, Textarea } from "./ui";

interface AIHubProps {
  onClose?: () => void;
}

type HubMode = "stamps" | "debate" | "battle" | "pipeline";

interface ProviderStampProps {
  providerId: AIProviderType;
  onDragStart: (e: React.DragEvent, provider: AIProviderType) => void;
  onClick?: () => void;
  selected?: boolean;
  delayMs?: number;
}

interface RuntimeStreamMessage {
  action?: string;
  provider?: AIProviderType;
  done?: boolean;
  text?: string;
}

const MODE_OPTIONS: Array<{
  id: HubMode;
  label: string;
  description: string;
  icon: string;
}> = [
  {
    id: "stamps",
    label: "Stamps",
    description: "Single-shot routing with one selected model",
    icon: "🏷️",
  },
  {
    id: "debate",
    label: "Debate",
    description: "Cross-check with multiple models before deciding",
    icon: "⚔️",
  },
  {
    id: "battle",
    label: "Battle",
    description: "Multi-turn AI debate with cross-critique",
    icon: "🏟️",
  },
  {
    id: "pipeline",
    label: "Pipeline",
    description: "Chain multiple AI steps in a deterministic order",
    icon: "🔗",
  },
];

const TASK_TEMPLATES: Array<{
  id: string;
  label: string;
  description: string;
  defaultProvider: AIProviderType;
}> = [
  {
    id: "research",
    label: "Research",
    description: "Tổng hợp insight đa nguồn",
    defaultProvider: "chatgpt",
  },
  {
    id: "code",
    label: "Code / Debug",
    description: "Phân tích lỗi và fix chiến lược",
    defaultProvider: "deepseek",
  },
  {
    id: "writing",
    label: "Writing",
    description: "Soạn nội dung có cấu trúc",
    defaultProvider: "claude",
  },
  {
    id: "translate",
    label: "Translate",
    description: "Dịch và giữ đúng ngữ điệu",
    defaultProvider: "claude",
  },
  {
    id: "youtube",
    label: "YouTube Summary",
    description: "Tóm tắt video dài với ngữ cảnh lớn",
    defaultProvider: "gemini",
  },
  {
    id: "math",
    label: "Math / Reasoning",
    description: "Lập luận từng bước rõ ràng",
    defaultProvider: "deepseek",
  },
];

const PROVIDER_IDS = Object.keys(PROVIDER_METADATA) as AIProviderType[];

function ProviderStamp({
  providerId,
  onDragStart,
  onClick,
  selected,
  delayMs = 0,
}: ProviderStampProps) {
  const meta = PROVIDER_METADATA[providerId];
  const selectedGlow =
    selected && meta.color
      ? {
          boxShadow: `0 18px 40px ${meta.color}33, inset 0 1px 0 rgba(255,255,255,0.6)`,
        }
      : undefined;

  return (
    <button
      type="button"
      draggable
      onDragStart={(e) => onDragStart(e, providerId)}
      onClick={onClick}
      className={`group relative overflow-hidden border p-3 text-left transition-all duration-500 ease-luxury ${
        selected
          ? "scale-[1.02] border-foreground/20"
          : "border-foreground/15 hover:-translate-y-1 hover:border-foreground/35 hover:shadow-card-hover"
      }`}
      style={{
        background: `linear-gradient(160deg, ${meta.color}14 0%, rgba(255,255,255,0.88) 100%)`,
        transitionDelay: `${delayMs}ms`,
        ...selectedGlow,
      }}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{
          background: `linear-gradient(130deg, transparent 20%, ${meta.color}22 100%)`,
        }}
      />
      <div className="relative z-10 flex items-start justify-between">
        <span
          className="inline-flex h-8 w-8 items-center justify-center border text-lg"
          style={{
            borderColor: `${meta.color}55`,
            backgroundColor: `${meta.color}1A`,
          }}
        >
          {meta.icon}
        </span>
        <span
          className="text-[10px] font-semibold uppercase tracking-[0.18em]"
          style={{ color: meta.color }}
        >
          {selected ? "Selected" : "Drag"}
        </span>
      </div>
      <div className="relative z-10 mt-3">
        <p className="text-sm font-semibold text-foreground">{meta.name}</p>
        <p className="mt-1 text-[11px] text-muted-fg">{meta.strengths[0]}</p>
      </div>
    </button>
  );
}

export function AIHub({ onClose }: AIHubProps) {
  const [mode, setMode] = useState<HubMode>("stamps");
  const [selectedProvider, setSelectedProvider] =
    useState<AIProviderType | null>(null);
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState("");
  const [error, setError] = useState("");

  const [debateProviders, setDebateProviders] = useState<AIProviderType[]>([
    "chatgpt",
    "claude",
    "deepseek",
  ]);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- debate mode stub, setter used by handleDebate
  const [debateResults, setDebateResults] = useState<DebateResult[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- debate mode stub, setter used by handleDebate
  const [debateSynthesis, setDebateSynthesis] =
    useState<SynthesisResult | null>(null);

  const [battleRounds, setBattleRounds] = useState(2);
  const [battleHistory, setBattleHistory] = useState<BattleRound[]>([]);

  const [pipelineSteps, setPipelineSteps] = useState<PipelineStep[]>([]);
  const [pipelineResults, setPipelineResults] = useState<PipelineResult[]>([]);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const streamListenerRef = useRef<
    ((message: RuntimeStreamMessage) => void) | null
  >(null);

  const handleDragStart = useCallback(
    (e: React.DragEvent, provider: AIProviderType) => {
      e.dataTransfer.setData("text/plain", provider);
      e.dataTransfer.effectAllowed = "copy";
    },
    [],
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const provider = e.dataTransfer.getData("text/plain") as AIProviderType;
      if (provider && PROVIDER_METADATA[provider]) {
        setSelectedProvider(provider);
        const textarea = textareaRef.current;
        if (textarea && prompt) {
          const emoji = PROVIDER_METADATA[provider].icon;
          setPrompt((prev) => prev + ` ${emoji}`);
        }
      }
    },
    [prompt],
  );

  useEffect(() => {
    return () => {
      if (streamListenerRef.current) {
        browser.runtime.onMessage.removeListener(streamListenerRef.current);
      }
    };
  }, []);

  const handleTemplateSelect = (templateId: string) => {
    const recommended = getRecommendedProvider(templateId);
    setSelectedProvider(recommended);
    setMode("stamps");
  };

  const clearStampsMode = () => {
    setPrompt("");
    setResponse("");
    setError("");
    setSelectedProvider(null);
  };

  const handleSend = async () => {
    if (!prompt.trim() || !selectedProvider) return;

    setLoading(true);
    setResponse("");
    setError("");

    try {
      if (streamListenerRef.current) {
        browser.runtime.onMessage.removeListener(streamListenerRef.current);
        streamListenerRef.current = null;
      }

      const [tab] = await browser.tabs.query({
        active: true,
        currentWindow: true,
      });
      if (!tab?.id) {
        setError("No active tab found");
        setLoading(false);
        return;
      }

      const result = await browser.runtime.sendMessage({
        type: "CMD_REQUEST_AI",
        provider: selectedProvider,
        prompt: prompt,
        originTabId: tab.id,
      });

      if (result?.success) {
        const listener = (message: RuntimeStreamMessage) => {
          if (
            message.action === "AI_RESPONSE" &&
            message.provider === selectedProvider
          ) {
            if (message.done) {
              browser.runtime.onMessage.removeListener(listener);
              streamListenerRef.current = null;
              setLoading(false);
            } else if (message.text) {
              setResponse((prev) => prev + message.text);
            }
          }
        };
        streamListenerRef.current = listener;
        browser.runtime.onMessage.addListener(listener);
      } else {
        setError(result?.error || "Failed to send request");
        setLoading(false);
      }
    } catch (err) {
      setError((err as Error).message);
      setLoading(false);
    }
  };

  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- debate mode stub (no JSX section yet)
  const handleDebate = async () => {
    if (!prompt.trim() || debateProviders.length < 2) return;

    setLoading(true);
    setError("");
    setDebateResults([]);
    setDebateSynthesis(null);

    const config: DebateConfig = {
      providers: debateProviders,
      question: prompt,
      synthesisProvider: selectedProvider || "claude",
    };

    try {
      const { debateResults: results, synthesis } = await runAIDebate(config);
      setDebateResults(results);
      setDebateSynthesis(synthesis);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleBattle = async () => {
    if (!prompt.trim() || debateProviders.length < 2) return;

    setLoading(true);
    setError("");
    setBattleHistory([]);

    try {
      const history = await runAIBattle(
        debateProviders,
        prompt,
        battleRounds,
        (round) => {
          setBattleHistory((prev) => [...prev, round]);
        },
      );
      setBattleHistory(history);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const addPipelineStep = (provider: AIProviderType) => {
    setPipelineSteps((prev) => [
      ...prev,
      {
        providerId: provider,
        prompt: `Step ${prev.length + 1}: ${prompt.trim() || "Follow previous context and progress the task."}`,
        extractAs: `step_${prev.length + 1}`,
      },
    ]);
  };

  const handlePipeline = async () => {
    if (!prompt.trim() || pipelineSteps.length === 0) return;

    setLoading(true);
    setError("");
    setPipelineResults([]);

    try {
      const results = await runPipeline(pipelineSteps, (idx, prov, result) => {
        console.log(`Step ${idx + 1} (${prov}):`, result.substring(0, 100));
      });
      setPipelineResults(results);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const toggleDebateProvider = (provider: AIProviderType) => {
    setDebateProviders((prev) =>
      prev.includes(provider)
        ? prev.filter((p) => p !== provider)
        : [...prev, provider],
    );
  };

  const selectedProviderMeta = selectedProvider
    ? PROVIDER_METADATA[selectedProvider]
    : null;

  return (
    <div className="relative flex h-[600px] w-[400px] flex-col overflow-hidden bg-[radial-gradient(circle_at_86%_12%,rgba(212,175,55,0.24),transparent_34%),radial-gradient(circle_at_8%_92%,rgba(26,26,26,0.12),transparent_42%),linear-gradient(136deg,#fbf8f2_0%,#f5efe4_48%,#ede5d8_100%)] text-foreground">
      <div className="pointer-events-none absolute inset-0 opacity-35 [background-image:linear-gradient(rgba(26,26,26,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(26,26,26,0.04)_1px,transparent_1px)] [background-size:22px_22px]" />
      <div className="relative z-10 flex h-full flex-col p-4 min-[520px]:p-5">
        <header className="mb-4 luxury-enter">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="flex items-center gap-1 text-[10px] uppercase tracking-[0.2em] text-accent">
                  <Icons.Crown className="h-3 w-3" />
                  VIP
                </span>
                <span className="text-[10px] text-muted-fg/50">|</span>
                <p className="text-[10px] uppercase tracking-[0.32em] text-muted-fg/70">
                  Premium Workspace
                </p>
              </div>
              <h2 className="mt-1 font-serif text-3xl leading-none luxury-float">AI Hub</h2>
              <p className="mt-2 text-xs text-muted-fg">
                Orchestrate models with cleaner routing, debate and pipeline control.
              </p>
            </div>
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="btn-press border border-foreground/20 bg-background/70 px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.15em] text-muted-fg transition-all duration-500 hover:border-foreground/35 hover:text-foreground hover:-translate-y-0.5"
              >
                Back
              </button>
            )}
          </div>

          <div className="mt-4 grid grid-cols-4 gap-1 border border-foreground/20 bg-background/60 p-1 backdrop-blur-sm">
            {MODE_OPTIONS.map((option, index) => {
              const isActive = mode === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setMode(option.id)}
                  className={`nav-item-enter px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] transition-all duration-500 ${
                    isActive
                      ? "bg-foreground text-background shadow-button"
                      : "text-muted-fg hover:bg-background/80 hover:text-foreground"
                  }`}
                  style={{ animationDelay: `${index * 0.05}s` }}
                  title={option.description}
                >
                  <span className="mr-1">{option.icon}</span>
                  {option.label}
                </button>
              );
            })}
          </div>
        </header>

        {mode === "stamps" && (
          <>
            <section className="mb-3 flex flex-wrap gap-2">
              {TASK_TEMPLATES.map((template) => {
                const isSuggested =
                  selectedProvider === template.defaultProvider;
                return (
                  <button
                    key={template.id}
                    type="button"
                    onClick={() => handleTemplateSelect(template.id)}
                    className={`border px-3 py-2 text-left transition-all duration-500 ${
                      isSuggested
                        ? "border-accent/60 bg-accent/10 text-foreground shadow-card"
                        : "border-foreground/20 bg-background/65 text-muted-fg hover:border-foreground/35 hover:text-foreground"
                    }`}
                  >
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em]">
                      {template.label}
                    </p>
                    <p className="mt-1 text-[10px] leading-4">
                      {template.description}
                    </p>
                  </button>
                );
              })}
            </section>

            <section className="grid grid-cols-2 gap-2 min-[560px]:grid-cols-3 min-[760px]:grid-cols-5">
              {PROVIDER_IDS.map((providerId, index) => (
                <ProviderStamp
                  key={providerId}
                  providerId={providerId}
                  onDragStart={handleDragStart}
                  onClick={() => setSelectedProvider(providerId)}
                  selected={selectedProvider === providerId}
                  delayMs={index * 35}
                />
              ))}
            </section>

            {selectedProviderMeta && (
              <section className="mt-3 flex items-center justify-between border border-foreground/20 bg-background/70 px-3 py-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-fg">Selected model:</span>
                  <Badge
                    className="border border-transparent"
                    style={{
                      backgroundColor: `${selectedProviderMeta.color}20`,
                      borderColor: `${selectedProviderMeta.color}66`,
                      color: selectedProviderMeta.color,
                    }}
                  >
                    {selectedProviderMeta.icon} {selectedProviderMeta.name}
                  </Badge>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedProvider(null)}
                  className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-fg transition-all duration-500 hover:text-foreground"
                >
                  Remove
                </button>
              </section>
            )}

            <section className="mt-3">
              <Textarea
                ref={textareaRef}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onDrop={handleDrop}
                onDragOver={(e) => e.preventDefault()}
                placeholder="Kéo thả stamp vào đây hoặc nhập prompt chiến lược..."
                disabled={loading}
                rows={4}
                fullWidth
                className="border-foreground/20 bg-background/78 text-sm leading-6 placeholder:text-muted-fg/65 focus:border-accent/70 focus:bg-background focus:ring-4 focus:ring-accent/15"
              />
            </section>

            <section className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={handleSend}
                disabled={loading || !prompt.trim() || !selectedProvider}
                className="flex flex-1 items-center justify-center gap-2 border border-foreground bg-foreground px-4 py-3 text-sm font-semibold tracking-[0.08em] text-background transition-all duration-500 hover:-translate-y-0.5 hover:shadow-button disabled:cursor-not-allowed disabled:opacity-45"
              >
                <span>{loading ? "Đang xử lý..." : "Gửi yêu cầu"}</span>
                <span aria-hidden>→</span>
              </button>
              <button
                type="button"
                onClick={clearStampsMode}
                className="border border-foreground/25 bg-background/70 px-4 py-3 text-sm font-semibold text-muted-fg transition-all duration-500 hover:border-foreground/40 hover:text-foreground"
              >
                Clear
              </button>
            </section>
          </>
        )}

        {mode === "debate" && (
          <>
            <section className="mb-3 border border-foreground/20 bg-background/72 p-3 luxury-enter">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-fg flex items-center gap-1.5">
                  <span>⚔️</span> Debate Configuration
                </p>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-muted-fg">Synthesize with:</span>
                  <select
                    value={selectedProvider || "claude"}
                    onChange={(e) => setSelectedProvider(e.target.value as AIProviderType)}
                    className="bg-transparent text-[11px] font-bold outline-none border border-foreground/20 px-2 py-1"
                  >
                    {PROVIDER_IDS.map((id) => (
                      <option key={id} value={id}>{PROVIDER_METADATA[id].icon} {PROVIDER_METADATA[id].name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <p className="mt-2 text-[10px] text-muted-fg leading-4">
                Each AI will answer your question independently. A synthesis will be generated to compare perspectives.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {PROVIDER_IDS.map((providerId) => {
                  const isEnabled = debateProviders.includes(providerId);
                  const meta = PROVIDER_METADATA[providerId];
                  return (
                    <button
                      key={providerId}
                      type="button"
                      onClick={() => toggleDebateProvider(providerId)}
                      className={`border px-3 py-2 text-xs font-semibold transition-all duration-500 ${
                        isEnabled
                          ? "shadow-card hover:-translate-y-0.5"
                          : "opacity-55 hover:opacity-100"
                      }`}
                      style={{
                        borderColor: isEnabled
                          ? `${meta.color}88`
                          : "#1a1a1a30",
                        backgroundColor: isEnabled
                          ? `${meta.color}1C`
                          : "rgba(255,255,255,0.55)",
                        color: isEnabled ? meta.color : undefined,
                      }}
                    >
                      {meta.icon} {meta.name}
                    </button>
                  );
                })}
              </div>
            </section>

            <Textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Enter your debate question or topic..."
              disabled={loading}
              rows={3}
              fullWidth
              className="border-foreground/20 bg-background/78 text-sm leading-6 placeholder:text-muted-fg/65 focus:border-accent/70 focus:bg-background focus:ring-4 focus:ring-accent/15"
            />

            <button
              type="button"
              onClick={handleDebate}
              disabled={loading || !prompt.trim() || debateProviders.length < 2}
              className="btn-press mt-3 flex w-full items-center justify-center gap-2 border border-foreground bg-foreground px-4 py-3 text-sm font-semibold tracking-[0.08em] text-background transition-all duration-500 hover:-translate-y-0.5 hover:shadow-button disabled:cursor-not-allowed disabled:opacity-45"
            >
              {loading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-background/30 border-t-background"></span>
                  <span>Running Debate...</span>
                </>
              ) : (
                <>
                  <span>⚔️</span>
                  <span>Start Multi-AI Debate</span>
                </>
              )}
            </button>

            {debateResults.length > 0 && (
              <section className="mt-4 flex-1 space-y-3 overflow-y-auto pr-1 pb-4">
                {debateResults.map((result, idx) => {
                  const meta = PROVIDER_METADATA[result.providerId];
                  return (
                    <Card
                      key={`${result.providerId}-${idx}`}
                      className="border p-3"
                      style={{
                        borderColor: meta?.color ? `${meta.color}50` : "#1a1a1a25",
                        backgroundColor: "rgba(255,255,255,0.75)",
                      }}
                    >
                      <div className="mb-2 flex items-center gap-2">
                        <span className="text-base">{meta?.icon}</span>
                        <span className="text-xs font-bold uppercase tracking-[0.1em]" style={{ color: meta?.color }}>
                          {meta?.name}
                        </span>
                        {result.success ? (
                          <Badge variant="success" size="sm">Answered</Badge>
                        ) : (
                          <Badge variant="error" size="sm">Failed</Badge>
                        )}
                      </div>
                      <p className="whitespace-pre-wrap text-xs leading-5 text-foreground">
                        {result.success ? result.answer : result.error}
                      </p>
                    </Card>
                  );
                })}

                {debateSynthesis && (
                  <Card className="border border-accent/40 bg-accent/5 p-4 ring-1 ring-accent/20">
                    <div className="mb-3 flex items-center gap-2">
                      <span className="text-lg">🎯</span>
                      <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-accent">
                        Synthesis
                      </span>
                    </div>
                    <p className="mb-3 whitespace-pre-wrap text-sm leading-6 text-foreground">
                      {debateSynthesis.summary}
                    </p>
                    {debateSynthesis.commonPoints.length > 0 && (
                      <div className="mb-2">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-fg mb-1">Common Points:</p>
                        <ul className="list-disc list-inside text-xs text-foreground">
                          {debateSynthesis.commonPoints.map((point, i) => (
                            <li key={i}>{point}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {debateSynthesis.disagreements.length > 0 && (
                      <div className="mb-2">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-fg mb-1">Disagreements:</p>
                        <ul className="list-disc list-inside text-xs text-foreground">
                          {debateSynthesis.disagreements.map((d, i) => (
                            <li key={i}>{d}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {debateSynthesis.recommendations && (
                      <div className="mt-3 border-t border-foreground/15 pt-2">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-fg mb-1">Recommendation:</p>
                        <p className="text-xs text-foreground">{debateSynthesis.recommendations}</p>
                      </div>
                    )}
                  </Card>
                )}
              </section>
            )}
          </>
        )}

        {mode === "battle" && (
          <>
            <section className="mb-3 border border-foreground/20 bg-background/72 p-3 luxury-enter">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-fg flex items-center gap-1.5">
                  <span>🏟️</span> Battle Arena
                </p>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-muted-fg">Rounds:</span>
                  <select
                    value={battleRounds}
                    onChange={(e) => setBattleRounds(Number(e.target.value))}
                    className="bg-transparent text-xs font-bold outline-none"
                  >
                    <option value={1}>1</option>
                    <option value={2}>2</option>
                    <option value={3}>3</option>
                  </select>
                </div>
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {PROVIDER_IDS.map((providerId) => {
                  const isEnabled = debateProviders.includes(providerId);
                  const meta = PROVIDER_METADATA[providerId];
                  return (
                    <button
                      key={providerId}
                      type="button"
                      onClick={() => toggleDebateProvider(providerId)}
                      className={`border px-3 py-2 text-xs font-semibold transition-all duration-500 ${
                        isEnabled
                          ? "shadow-card"
                          : "opacity-55 hover:opacity-100"
                      }`}
                      style={{
                        borderColor: isEnabled
                          ? `${meta.color}88`
                          : "#1a1a1a30",
                        backgroundColor: isEnabled
                          ? `${meta.color}1C`
                          : "rgba(255,255,255,0.55)",
                        color: isEnabled ? meta.color : undefined,
                      }}
                    >
                      {meta.icon} {meta.name}
                    </button>
                  );
                })}
              </div>
            </section>

            <Textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Nhập đề bài để các AI đấu khẩu..."
              disabled={loading}
              rows={3}
              fullWidth
              className="border-foreground/20 bg-background/78 text-sm leading-6 placeholder:text-muted-fg/65 focus:border-accent/70 focus:bg-background focus:ring-4 focus:ring-accent/15"
            />

            <button
              type="button"
              onClick={handleBattle}
              disabled={loading || !prompt.trim() || debateProviders.length < 2}
              className="mt-3 border border-foreground bg-foreground px-4 py-3 text-sm font-semibold tracking-[0.08em] text-background transition-all duration-500 hover:-translate-y-0.5 hover:shadow-button disabled:cursor-not-allowed disabled:opacity-45"
            >
              {loading ? "Đang chiến đấu..." : "Start Multi-turn AI Battle"}
            </button>

            {battleHistory.length > 0 && (
              <section className="mt-4 flex-1 space-y-4 overflow-y-auto pr-1 pb-4">
                {battleHistory.map((round, idx) => {
                  const meta = PROVIDER_METADATA[round.providerId];
                  const isSynthesis = round.type === "synthesis";

                  return (
                    <div
                      key={`${round.providerId}-${idx}`}
                      className={`relative flex flex-col ${round.roundIndex % 2 === 0 ? "items-end" : "items-start"}`}
                    >
                      <div className="mb-1 flex items-center gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-muted-fg">
                          Round {round.roundIndex}
                        </span>
                        <Badge
                          size="sm"
                          style={{
                            backgroundColor: `${meta.color}20`,
                            color: meta.color,
                          }}
                        >
                          {meta.name}
                        </Badge>
                      </div>
                      <Card
                        className={`max-w-[90%] border p-3 shadow-sm ${
                          isSynthesis
                            ? "border-accent/40 bg-accent/5 ring-1 ring-accent/20"
                            : "bg-white/80"
                        }`}
                        style={{
                          borderColor: !isSynthesis
                            ? `${meta.color}40`
                            : undefined,
                        }}
                      >
                        <div className="text-[9px] uppercase tracking-tighter text-muted-fg mb-1">
                          {round.type}
                        </div>
                        <p className="whitespace-pre-wrap text-xs leading-5 text-foreground">
                          {round.content}
                        </p>
                      </Card>
                    </div>
                  );
                })}
              </section>
            )}
          </>
        )}

        {mode === "pipeline" && (
          <>
            <Card className="mb-3 border border-foreground/20 bg-background/72 p-3 luxury-enter">
              <h4 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-fg flex items-center gap-1.5">
                <span>🔗</span> Pipeline Steps
              </h4>
              {pipelineSteps.length === 0 ? (
                <p className="mt-2 text-xs leading-5 text-muted-fg">
                  No steps yet. Select models below to build your AI workflow.
                </p>
              ) : (
                <ol className="mt-2 space-y-2">
                  {pipelineSteps.map((step, index) => {
                    const meta =
                      PROVIDER_METADATA[step.providerId as AIProviderType];
                    return (
                      <li
                        key={`${step.providerId}-${index}`}
                        className="flex items-center justify-between border border-foreground/15 bg-white/60 px-3 py-2 text-xs"
                      >
                        <div className="flex items-center gap-2">
                          <span className="flex h-5 w-5 items-center justify-center bg-foreground/80 text-background text-[10px] font-bold">
                            {index + 1}
                          </span>
                          <span className="font-medium text-foreground">
                            {meta?.icon} {meta?.name}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setPipelineSteps((prev) =>
                              prev.filter((_, i) => i !== index),
                            )
                          }
                          className="text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-fg transition-all duration-500 hover:text-foreground"
                        >
                          Remove
                        </button>
                      </li>
                    );
                  })}
                </ol>
              )}
            </Card>

            <Card
              className="mb-3 border-2 border-dashed border-foreground/30 bg-background/65 p-3"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const provider = e.dataTransfer.getData(
                  "text/plain",
                ) as AIProviderType;
                if (provider) addPipelineStep(provider);
              }}
            >
              <p className="text-center text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-fg">
                Drag model vào đây để thêm step
              </p>
              <div className="mt-2 grid grid-cols-3 gap-2 min-[640px]:grid-cols-5">
                {PROVIDER_IDS.map((providerId) => {
                  const meta = PROVIDER_METADATA[providerId];
                  return (
                    <button
                      key={providerId}
                      type="button"
                      onClick={() => addPipelineStep(providerId)}
                      className="border border-foreground/15 bg-white/65 p-2 text-center transition-all duration-500 hover:-translate-y-0.5 hover:border-foreground/30 hover:shadow-card"
                    >
                      <div className="text-base">{meta.icon}</div>
                      <div className="mt-1 text-[10px] font-medium text-foreground">
                        {meta.name}
                      </div>
                    </button>
                  );
                })}
              </div>
            </Card>

            <Textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Input ban đầu cho pipeline..."
              disabled={loading}
              rows={3}
              fullWidth
              className="border-foreground/20 bg-background/78 text-sm leading-6 placeholder:text-muted-fg/65 focus:border-accent/70 focus:bg-background focus:ring-4 focus:ring-accent/15"
            />

            <button
              type="button"
              onClick={handlePipeline}
              disabled={loading || pipelineSteps.length === 0 || !prompt.trim()}
              className="mt-3 border border-foreground bg-foreground px-4 py-3 text-sm font-semibold tracking-[0.08em] text-background transition-all duration-500 hover:-translate-y-0.5 hover:shadow-button disabled:cursor-not-allowed disabled:opacity-45"
            >
              {loading ? "Đang chạy Pipeline..." : "Run Pipeline"}
            </button>

            {pipelineSteps.length > 0 && (
              <button
                type="button"
                onClick={() => setPipelineSteps([])}
                className="mt-2 self-start text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-fg transition-all duration-500 hover:text-foreground"
              >
                Clear Steps
              </button>
            )}

            {pipelineResults.length > 0 && (
              <section className="mt-4 flex-1 space-y-2 overflow-y-auto pr-1">
                <h4 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-fg">
                  Pipeline Results
                </h4>
                {pipelineResults.map((result) => {
                  const meta = PROVIDER_METADATA[result.providerId];
                  return (
                    <Card
                      key={`${result.providerId}-${result.stepIndex}`}
                      className="border p-3"
                      style={{
                        borderColor: meta?.color
                          ? `${meta.color}66`
                          : "#1a1a1a25",
                        backgroundColor: "rgba(255,255,255,0.75)",
                      }}
                    >
                      <div className="mb-2 flex items-center gap-2 text-xs">
                        <Badge size="sm">{result.stepIndex + 1}</Badge>
                        <span
                          className="font-semibold uppercase tracking-[0.1em]"
                          style={{ color: meta?.color || "#1a1a1a" }}
                        >
                          {meta?.icon} {meta?.name}
                        </span>
                        {result.success ? (
                          <Badge variant="success" size="sm">
                            OK
                          </Badge>
                        ) : (
                          <Badge variant="error" size="sm">
                            Failed
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs leading-5 text-foreground">
                        {result.success ? result.result : result.error}
                      </p>
                    </Card>
                  );
                })}
              </section>
            )}
          </>
        )}

        {response && mode === "stamps" && (
          <Card className="mt-4 max-h-64 overflow-y-auto border border-foreground/20 bg-white/75 p-4 shadow-card">
            <p className="whitespace-pre-wrap text-sm leading-6 text-foreground">
              {response}
            </p>
          </Card>
        )}

        {error && (
          <Card className="mt-3 border border-red-300 bg-red-50 p-3">
            <p className="text-sm text-red-700">{error}</p>
          </Card>
        )}
      </div>
    </div>
  );
}
