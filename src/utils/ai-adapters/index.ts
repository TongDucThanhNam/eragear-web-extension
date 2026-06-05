/**
 * AI Adapters Index
 * Factory function to get the appropriate adapter
 */

import type { AIAdapter, AIProviderType } from "./BaseAdapter";
import { ChatGPTAdapter } from "./ChatGPTAdapter";
import { ClaudeAdapter } from "./ClaudeAdapter";
import { GeminiAdapter } from "./GeminiAdapter";
import { GrokAdapter } from "./GrokAdapter";
import { DeepSeekAdapter } from "./DeepSeekAdapter";

// Registry of all adapters
const adapters: Map<AIProviderType, AIAdapter> = new Map([
  ["chatgpt", new ChatGPTAdapter()],
  ["claude", new ClaudeAdapter()],
  ["gemini", new GeminiAdapter()],
  ["grok", new GrokAdapter()],
  ["deepseek", new DeepSeekAdapter()],
]);

// Provider metadata for UI
export const PROVIDER_METADATA: Record<
  AIProviderType,
  { name: string; color: string; strengths: string[]; icon: string }
> = {
  chatgpt: {
    name: "ChatGPT",
    color: "#10a37f",
    strengths: ["Deep Research", "Data Analysis", "Canvas"],
    icon: "🤖",
  },
  claude: {
    name: "Claude",
    color: "#d97706",
    strengths: ["Artifacts", "Writing", "Reasoning"],
    icon: "🧠",
  },
  gemini: {
    name: "Gemini",
    color: "#4285f4",
    strengths: ["2M Context", "YouTube", "Workspace"],
    icon: "✨",
  },
  grok: {
    name: "Grok",
    color: "#000000",
    strengths: ["Real-time", "Witty", "xAI"],
    icon: "🚀",
  },
  deepseek: {
    name: "DeepSeek",
    color: "#3b82f6",
    strengths: ["R1 Reasoning", "Code", "Math"],
    icon: "🐋",
  },
};

/**
 * Get adapter by provider type
 */
export function getAdapter(providerId: string): AIAdapter | null {
  return adapters.get(providerId as AIProviderType) || null;
}

/**
 * Get all available adapters
 */
export function getAllAdapters(): AIAdapter[] {
  return Array.from(adapters.values());
}

/**
 * Get all provider IDs
 */
export function getAllProviderIds(): AIProviderType[] {
  return Array.from(adapters.keys());
}

/**
 * Get provider metadata
 */
export function getProviderMetadata(
  providerId: string,
): (typeof PROVIDER_METADATA)[AIProviderType] | null {
  return (
    PROVIDER_METADATA[providerId as AIProviderType] || null
  );
}

/**
 * Check if a URL matches any supported AI provider
 */
export function getProviderForUrl(url: string): AIProviderType | null {
  for (const [providerId, adapter] of adapters) {
    for (const match of adapter.matches) {
      const pattern = match.replace(/\*/g, ".*").replace(/\?/g, "\\?");
      const regex = new RegExp(`^${pattern}$`);
      if (regex.test(url)) {
        return providerId;
      }
    }
  }
  return null;
}

export type { AIAdapter, AIProviderType, AIResponse, PipelineStep, DebateConfig } from "./BaseAdapter";
export { getRecommendedProvider } from "./AIOperator";
export { ChatGPTAdapter } from "./ChatGPTAdapter";
export { ClaudeAdapter } from "./ClaudeAdapter";
export { GeminiAdapter } from "./GeminiAdapter";
export { GrokAdapter } from "./GrokAdapter";
export { DeepSeekAdapter } from "./DeepSeekAdapter";
