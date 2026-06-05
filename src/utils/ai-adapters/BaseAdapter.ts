/**
 * Base Adapter Interface for AI Providers
 * All AI adapters must implement these methods
 */

export interface AIAdapter {
  /** Unique identifier for the provider */
  providerId: AIProviderType;

  /** Display name */
  name: string;

  /** Brand color for UI */
  color: string;

  /** URL patterns to match */
  matches: string[];

  /** Strengths description */
  strengths: string[];

  /** Check if the UI is ready to accept input */
  isReady(): Promise<boolean>;

  /** Fill input and submit the prompt */
  submitPrompt(prompt: string): Promise<boolean>;

  /** Wait for and extract the response */
  extractResponse(onChunk?: (text: string) => void): Promise<string>;

  /** Check if response generation is complete */
  isGenerating(): boolean;

  /** Get the last assistant message */
  getLastAssistantMessage(): string | null;
}

export interface AIResponse {
  role: "user" | "assistant" | "system";
  content: string;
  timestamp?: Date;
}

export interface PipelineStep {
  providerId: AIProviderType;
  prompt: string;
  extractAs?: string; // Variable name to store result
}

export interface DebateConfig {
  providers: AIProviderType[];
  question: string;
  synthesisProvider?: AIProviderType;
}

export type AIProviderType = "chatgpt" | "claude" | "gemini" | "grok" | "deepseek";
