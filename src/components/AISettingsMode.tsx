import { useCallback, useEffect, useState } from "react";
import { AI_SITES, type AISiteSettings } from "@/constants/ai-sites";
import {
  aiSiteSettings,
  batchSetAISiteSettings,
} from "@/utils/ai-site-storage";

interface AISettingsModeProps {
  setMode: (mode: "clipper" | "search" | "ai-settings") => void;
}

type SiteFeatureKey =
  | "enableAutoSubmit"
  | "enableCopyButton"
  | "enableAutoSync";
type GlobalToggleKey =
  | "enableAutoSubmit"
  | "enableCopyButton"
  | "enableAutoSync"
  | "autoSyncNotify";

const SITE_FEATURES: Array<{
  key: SiteFeatureKey;
  label: string;
  description: string;
}> = [
  {
    key: "enableAutoSubmit",
    label: "Auto-submit",
    description: "Tự gửi prompt khi site sẵn sàng",
  },
  {
    key: "enableCopyButton",
    label: "Copy Button",
    description: "Hiển thị nút copy conversation",
  },
  {
    key: "enableAutoSync",
    label: "Auto-sync",
    description: "Đồng bộ sau khi AI trả lời",
  },
];

export function AISettingsMode({ setMode }: AISettingsModeProps) {
  const [settings, setSettings] = useState<AISiteSettings | null>(null);
  const [saving, setSaving] = useState(false);

  const loadSettings = useCallback(async () => {
    try {
      const value = await aiSiteSettings.getValue();
      setSettings(value);
    } catch (error) {
      console.error("[AI Settings Mode] Failed to load settings:", error);
    }
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const saveSettings = async () => {
    if (!settings) return;

    setSaving(true);
    try {
      await aiSiteSettings.setValue(settings);
    } catch (error) {
      console.error("[AI Settings Mode] Failed to save settings:", error);
    } finally {
      setSaving(false);
    }
  };

  const handleGlobalToggle = async (key: GlobalToggleKey) => {
    if (!settings) return;

    const nextValue = !settings[key];
    const newSettings = {
      ...settings,
      [key]: nextValue,
    };

    setSettings(newSettings);
    await batchSetAISiteSettings({ [key]: nextValue });
  };

  const handleSiteToggle = async (
    siteName: string,
    feature: SiteFeatureKey,
  ) => {
    if (!settings) return;

    const siteKey = siteName.toLowerCase();
    const currentSite = settings.sites[siteKey] || {};
    const nextFeatureValue = !currentSite[feature];
    const nextSites = {
      ...settings.sites,
      [siteKey]: {
        ...currentSite,
        [feature]: nextFeatureValue,
      },
    };

    const newSettings = {
      ...settings,
      sites: nextSites,
    };

    setSettings(newSettings);
    await batchSetAISiteSettings({ sites: nextSites });
  };

  const handleDelayChange = async (value: number) => {
    if (!settings) return;
    if (!Number.isFinite(value)) return;

    const clamped = Math.max(500, Math.min(10000, value));
    const newSettings = {
      ...settings,
      autoSubmitDelay: clamped,
    };

    setSettings(newSettings);
    await batchSetAISiteSettings({ autoSubmitDelay: clamped });
  };

  const handleAutoSyncThrottleChange = async (value: number) => {
    if (!settings) return;
    if (!Number.isFinite(value)) return;

    const clamped = Math.max(2000, Math.min(30000, value));
    const newSettings = {
      ...settings,
      autoSyncThrottle: clamped,
    };

    setSettings(newSettings);
    await batchSetAISiteSettings({ autoSyncThrottle: clamped });
  };

  if (!settings) {
    return (
      <div className="relative h-[600px] w-[400px] overflow-hidden border border-foreground/20 bg-[linear-gradient(150deg,#fcf9f2_0%,#f4eddf_100%)]">
        <div className="absolute inset-0 animate-pulse [background:linear-gradient(90deg,transparent,rgba(212,175,55,0.16),transparent)]" />
      </div>
    );
  }

  return (
    <div className="relative h-[600px] w-[400px] overflow-hidden border border-foreground/20 bg-[radial-gradient(circle_at_88%_8%,rgba(212,175,55,0.24),transparent_33%),radial-gradient(circle_at_0%_100%,rgba(26,26,26,0.14),transparent_42%),linear-gradient(146deg,#fcf9f2_0%,#f6efe3_54%,#ece2d3_100%)]">
      <div className="pointer-events-none absolute inset-0 opacity-28 [background-image:linear-gradient(rgba(26,26,26,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(26,26,26,0.04)_1px,transparent_1px)] [background-size:20px_20px]" />

      <div className="relative z-10 flex h-full flex-col">
        <ModeHeader onBack={() => setMode("clipper")} />

        <div className="flex-1 space-y-4 overflow-y-auto px-3 py-3">
          <Section
            title="Global Settings"
            description="Luật mặc định áp dụng cho tất cả AI sites"
          >
            <SettingRow
              label="Enable Auto-submit"
              description="Automatically submit prompts from URL"
            >
              <Toggle
                checked={settings.enableAutoSubmit}
                onChange={() => handleGlobalToggle("enableAutoSubmit")}
              />
            </SettingRow>

            <NumericSetting
              label="Auto-submit Delay"
              description="Delay before submitting"
              value={settings.autoSubmitDelay}
              min={500}
              max={10000}
              step={500}
              onChange={handleDelayChange}
            />

            <SettingRow
              label="Enable Copy Button"
              description="Show floating button to copy conversations"
            >
              <Toggle
                checked={settings.enableCopyButton}
                onChange={() => handleGlobalToggle("enableCopyButton")}
              />
            </SettingRow>

            <SettingRow
              label="Enable Auto-sync"
              description="Automatically sync after each AI response"
            >
              <Toggle
                checked={settings.enableAutoSync}
                onChange={() => handleGlobalToggle("enableAutoSync")}
              />
            </SettingRow>

            <NumericSetting
              label="Auto-sync Throttle"
              description="Minimum time between syncs"
              value={settings.autoSyncThrottle}
              min={2000}
              max={30000}
              step={1000}
              onChange={handleAutoSyncThrottleChange}
            />

            <SettingRow
              label="Show Sync Notifications"
              description="Display popup when auto-sync occurs"
            >
              <Toggle
                checked={settings.autoSyncNotify}
                onChange={() => handleGlobalToggle("autoSyncNotify")}
              />
            </SettingRow>
          </Section>

          <Section
            title="Per-Site Settings"
            description="Tinh chỉnh theo từng nền tảng AI"
          >
            <div className="space-y-3">
              {Object.values(AI_SITES).map((site) => {
                const siteSettings =
                  settings.sites[site.name.toLowerCase()] || {};
                return (
                  <SiteCard
                    key={site.name}
                    site={site}
                    siteSettings={siteSettings}
                    onToggle={handleSiteToggle}
                  />
                );
              })}
            </div>
          </Section>
        </div>

        <footer className="border-t border-foreground/15 bg-background/72 p-3 backdrop-blur-sm">
          <button
            type="button"
            onClick={saveSettings}
            disabled={saving}
            className="inline-flex w-full items-center justify-center gap-2 border border-foreground bg-foreground px-4 py-3 text-sm font-semibold uppercase tracking-[0.1em] text-background transition-all duration-500 hover:-translate-y-0.5 hover:shadow-button disabled:cursor-not-allowed disabled:opacity-45"
          >
            {saving ? "Saving..." : "Save Settings"}
          </button>
        </footer>
      </div>
    </div>
  );
}

function ModeHeader({ onBack }: { onBack: () => void }) {
  return (
    <header className="border-b border-foreground/15 bg-background/76 px-3 py-3 backdrop-blur-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[10px] uppercase tracking-[0.22em] text-muted-fg/70">
            Control Surface
          </p>
          <h2 className="mt-1 font-serif text-2xl leading-none text-foreground">
            AI Sites Settings
          </h2>
        </div>

        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 border border-foreground/20 bg-background/80 px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-fg transition-all duration-500 hover:border-foreground/35 hover:text-foreground"
          aria-label="Back"
        >
          <BackIcon />
          Back
        </button>
      </div>
    </header>
  );
}

interface SectionProps {
  title: string;
  description: string;
  children: React.ReactNode;
}

function Section({ title, description, children }: SectionProps) {
  return (
    <section className="border border-foreground/20 bg-background/75 p-3">
      <div className="mb-3 border-b border-foreground/10 pb-2">
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-fg">
          {title}
        </h3>
        <p className="mt-1 text-[11px] text-muted-fg/90">{description}</p>
      </div>
      <div className="space-y-2">{children}</div>
    </section>
  );
}

interface SettingRowProps {
  label: string;
  description: string;
  children: React.ReactNode;
}

function SettingRow({ label, description, children }: SettingRowProps) {
  return (
    <div className="flex items-start justify-between gap-3 border border-foreground/15 bg-background/76 p-3 transition-all duration-500 hover:border-foreground/28 hover:bg-background/90">
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-foreground">
          {label}
        </p>
        <p className="mt-1 text-[11px] leading-5 text-muted-fg">
          {description}
        </p>
      </div>
      <div className="flex-shrink-0">{children}</div>
    </div>
  );
}

interface NumericSettingProps {
  label: string;
  description: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}

function NumericSetting({
  label,
  description,
  value,
  min,
  max,
  step,
  onChange,
}: NumericSettingProps) {
  return (
    <SettingRow label={label} description={description}>
      <div className="flex items-center gap-2">
        <input
          type="number"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-24 border border-foreground/25 bg-background/80 px-2 py-1.5 text-right text-xs font-semibold text-foreground outline-none transition-all duration-500 focus:border-accent/70 focus:ring-2 focus:ring-accent/20"
        />
        <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-fg">
          ms
        </span>
      </div>
    </SettingRow>
  );
}

interface SiteCardProps {
  site: { name: string };
  siteSettings: {
    enableAutoSubmit?: boolean;
    enableCopyButton?: boolean;
    enableAutoSync?: boolean;
  };
  onToggle: (siteName: string, feature: SiteFeatureKey) => void;
}

function SiteCard({ site, siteSettings, onToggle }: SiteCardProps) {
  return (
    <div className="border border-foreground/18 bg-background/74 p-3 transition-all duration-500 hover:border-foreground/30 hover:bg-background/86">
      <div className="mb-2 flex items-center justify-between border-b border-foreground/10 pb-2">
        <span className="text-2xl leading-none">✦</span>
        <span className="text-base font-semibold text-foreground">
          {site.name}
        </span>
        <span className="text-[10px] uppercase tracking-[0.16em] text-muted-fg">
          Site
        </span>
      </div>

      <div className="space-y-2">
        {SITE_FEATURES.map((feature) => (
          <div
            key={`${site.name}-${feature.key}`}
            className="flex items-center justify-between gap-3 border border-foreground/10 bg-background/55 px-2.5 py-2"
          >
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-foreground">
                {feature.label}
              </p>
              <p className="text-[10px] leading-4 text-muted-fg">
                {feature.description}
              </p>
            </div>
            <Toggle
              checked={Boolean(siteSettings[feature.key])}
              onChange={() => onToggle(site.name, feature.key)}
              size="small"
            />
          </div>
        ))}
      </div>
    </div>
  );
}

interface ToggleProps {
  checked: boolean;
  onChange: () => void;
  size?: "normal" | "small";
}

function Toggle({ checked, onChange, size = "normal" }: ToggleProps) {
  const isSmall = size === "small";
  const trackClass = isSmall ? "h-5 w-10" : "h-6 w-12";
  const knobClass = isSmall ? "h-3.5 w-3.5" : "h-4 w-4";
  const knobPosition = checked
    ? isSmall
      ? "translate-x-[20px]"
      : "translate-x-7"
    : "translate-x-1";

  return (
    <button
      type="button"
      onClick={onChange}
      role="switch"
      aria-checked={checked}
      className={`relative inline-flex ${trackClass} items-center border transition-all duration-500 focus:outline-none focus:ring-2 focus:ring-accent/30 focus:ring-offset-1 focus:ring-offset-background ${
        checked
          ? "border-accent/70 bg-gradient-to-r from-accent/85 to-[#b08b32] shadow-[0_8px_20px_rgba(200,164,68,0.28)]"
          : "border-foreground/20 bg-muted-bg/75"
      }`}
    >
      <span
        className={`inline-block ${knobClass} transform bg-background shadow-[0_2px_6px_rgba(0,0,0,0.28)] transition-all duration-500 ${knobPosition}`}
      />
    </button>
  );
}

function BackIcon() {
  return (
    <svg
      className="h-3.5 w-3.5"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <title>Back</title>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        d="M10 19l-7-7m0 0l7-7m-7 7h18"
      />
    </svg>
  );
}
