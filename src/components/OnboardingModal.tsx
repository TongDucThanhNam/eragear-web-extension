import { useState } from "react";
import { Icons } from "./Icons";
import { Button, Card } from "./ui";

interface OnboardingModalProps {
  onComplete: () => void;
}

// Using proper icons instead of emojis for HeroUI compliance
const STEPS = [
  {
    icon: Icons.Crown,
    title: "Welcome to Eragear",
    subtitle: "Your AI Research Companion",
    description:
      "Capture web content, query AI providers, and sync insights directly to your Eragear workspace.",
    highlight: "VIP Access",
  },
  {
    icon: Icons.Sparkle,
    title: "Smart Capture",
    subtitle: "One-Click Clipping",
    description:
      "Extract any webpage to clean Markdown with metadata. Edit before sending to preserve context.",
    highlight: "Auto-Extract",
  },
  {
    icon: Icons.Swords,
    title: "Multi-AI Power",
    subtitle: "Battle & Pipeline",
    description:
      "Compare AI responses side-by-side. Chain multiple models for complex research tasks.",
    highlight: "5 Providers",
  },
  {
    icon: Icons.Send,
    title: "Instant Sync",
    subtitle: "Zero Friction",
    description:
      "Send captured content directly to eragear.app. Your research, organized and searchable.",
    highlight: "One-Click Send",
  },
];

export function OnboardingModal({ onComplete }: OnboardingModalProps) {
  const [step, setStep] = useState(0);

  const currentStep = STEPS[step];
  const isLastStep = step === STEPS.length - 1;
  const isFirstStep = step === 0;

  const handleNext = () => {
    if (isLastStep) {
      onComplete();
    } else {
      setStep((s) => s + 1);
    }
  };

  const handlePrev = () => {
    if (!isFirstStep) {
      setStep((s) => s - 1);
    }
  };

  const CurrentIcon = currentStep.icon;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/50 backdrop-blur-sm animate-fade-in">
      <Card variant="elevated" padding="none" className="relative w-[360px] overflow-hidden shadow-[0_24px_48px_rgba(26,26,26,0.15)]">
        {/* VIP Glow Effect */}
        <div className="pointer-events-none absolute -inset-px opacity-20">
          <div className="absolute -top-1/2 left-1/2 h-[200%] w-[200%] -translate-x-1/2 bg-gradient-radial from-accent/20 via-transparent to-transparent" />
        </div>

        {/* Header */}
        <div className="relative border-b border-foreground/10 bg-muted-bg/50 px-6 py-3">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] text-accent">
              <Icons.Crown className="h-3 w-3" />
              VIP Welcome
            </span>
            <button
              type="button"
              onClick={onComplete}
              className="text-muted-fg/50 hover:text-foreground transition-colors duration-300"
            >
              <Icons.X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="relative px-6 py-6">
          {/* Icon */}
          <div className="mb-5 flex justify-center">
            <div className="flex h-14 w-14 items-center justify-center border border-accent/40 bg-accent/10 text-2xl luxury-float">
              <CurrentIcon className="h-7 w-7 text-accent" />
            </div>
          </div>

          {/* Text */}
          <div className="text-center">
            <span className="mb-2 inline-block text-[10px] uppercase tracking-[0.2em] text-accent/80">
              {currentStep.subtitle}
            </span>
            <h3 className="mb-2 font-serif text-xl text-foreground">
              {currentStep.title}
            </h3>
            <p className="mb-4 text-sm leading-relaxed text-muted-fg">
              {currentStep.description}
            </p>

            {/* Highlight Badge */}
            <div className="inline-flex items-center gap-1.5 border border-accent/40 bg-accent/10 px-3 py-1">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-accent">
                {currentStep.highlight}
              </span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-foreground/10 bg-muted-bg/50 px-6 py-3">
          {/* Progress Dots */}
          <div className="mb-3 flex justify-center gap-2">
            {STEPS.map((_, i) => (
              <div
                key={i}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  i === step ? "w-6 bg-accent" : "w-1.5 bg-foreground/20"
                }`}
              />
            ))}
          </div>

          {/* Navigation */}
          <div className="flex gap-3">
            {!isFirstStep && (
              <Button variant="ghost" size="sm" onClick={handlePrev} fullWidth>
                Back
              </Button>
            )}
            <Button
              variant="primary"
              size="sm"
              onClick={handleNext}
              fullWidth
            >
              {isLastStep ? "Get Started" : "Next"}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}