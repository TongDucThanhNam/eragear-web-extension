/**
 * AI Operator - Orchestrates multi-AI operations
 * Handles "The AI Debate" and "Pipeline" features
 */

import { browser } from "wxt/browser";
import { getAdapter, type AIProviderType, type PipelineStep, type DebateConfig } from "./index";

/**
 * Minimal Tab interface for TypeScript
 */
interface Tab {
  id?: number;
  url?: string;
}

export interface PipelineResult {
  stepIndex: number;
  providerId: AIProviderType;
  success: boolean;
  result?: string;
  error?: string;
  extractedData?: Record<string, string>; // For chained extraction
}

export interface DebateResult {
  providerId: AIProviderType;
  question: string;
  answer: string;
  success: boolean;
  error?: string;
}

export interface SynthesisResult {
  summary: string;
  commonPoints: string[];
  disagreements: string[];
  recommendations: string;
}

/**
 * Request AI through background script
 */
export async function requestAI(
  providerId: AIProviderType,
  prompt: string,
): Promise<string> {
  return new Promise((resolve, reject) => {
    browser.runtime.sendMessage(
      {
        type: "CMD_REQUEST_AI",
        provider: providerId,
        prompt,
      },
      (response) => {
        if (response?.success) {
          // Wait for streaming to complete
          const checkComplete = () => {
            browser.runtime.sendMessage(
              { type: "CHECK_AI_STATUS", provider: providerId },
              (status) => {
                if (status?.complete) {
                  resolve(status.response);
                } else {
                  setTimeout(checkComplete, 500);
                }
              },
            );
          };
          checkComplete();
        } else {
          reject(new Error(response?.error || "Request failed"));
        }
      },
    );
  });
}

/**
 * Run multiple AI providers in parallel (for Debate)
 */
export async function runParallelAI(
  providers: AIProviderType[],
  prompt: string,
  onProgress?: (providerId: AIProviderType, answer: string) => void,
): Promise<DebateResult[]> {
  const promises = providers.map(async (providerId): Promise<DebateResult> => {
    try {
      // Open or use existing tab
      const tab = await findOrCreateProviderTab(providerId);
      if (!tab || !tab.id) {
        return {
          providerId,
          question: prompt,
          answer: "",
          success: false,
          error: "Failed to create tab",
        };
      }

      // Send prompt to content script
      const response = await browser.tabs.sendMessage(tab.id, {
        action: "ASK_AI",
        provider: providerId,
        prompt,
      });

      if (response?.success) {
        // Wait for response
        const answer = await waitForResponse(tab.id, providerId);
        onProgress?.(providerId, answer);
        return {
          providerId,
          question: prompt,
          answer,
          success: true,
        };
      }

      return {
        providerId,
        question: prompt,
        answer: "",
        success: false,
        error: response?.error || "Failed to get response",
      };
    } catch (error) {
      return {
        providerId,
        question: prompt,
        answer: "",
        success: false,
        error: (error as Error).message,
      };
    }
  });

  return Promise.all(promises);
}

/**
 * Run AI Debate - Get multiple perspectives and synthesize
 */
export async function runAIDebate(
  config: DebateConfig,
  onProgress?: (
    stage: "parallel" | "synthesis",
    providerId?: AIProviderType,
    result?: string,
  ) => void,
): Promise<{ debateResults: DebateResult[]; synthesis: SynthesisResult | null }> {
  const { providers, question, synthesisProvider = "claude" } = config;

  console.log("[AI Operator] Starting debate with providers:", providers);

  // Stage 1: Run all providers in parallel
  onProgress?.("parallel");
  const debateResults = await runParallelAI(
    providers,
    question,
    (providerId, answer) => {
      onProgress?.("parallel", providerId, answer);
    },
  );

  console.log("[AI Operator] Debate results:", debateResults);

  // Stage 2: Synthesize results using specified provider
  onProgress?.("synthesis");
  const synthesis = await synthesizeDebateResults(debateResults, question, synthesisProvider);

  return { debateResults, synthesis };
}

/**
 * Synthesize debate results using an AI provider
 */
async function synthesizeDebateResults(
  results: DebateResult[],
  originalQuestion: string,
  synthesisProvider: AIProviderType,
): Promise<SynthesisResult | null> {
  const successfulResults = results.filter((r) => r.success && r.answer);

  if (successfulResults.length === 0) {
    return null;
  }

  const answersText = successfulResults
    .map((r) => `## ${r.providerId.toUpperCase()}\n\n${r.answer}\n`)
    .join("\n---\n\n");

  const synthesisPrompt = `You are analyzing responses from multiple AI experts about the same question.

## Original Question
${originalQuestion}

## AI Expert Responses
${answersText}

Please analyze and synthesize these responses:
1. What are the common points/agreements between the AIs?
2. What are the disagreements or conflicting views?
3. What are the unique insights from each AI?
4. What would be your final recommendation?

Format your response as JSON:
{
  "summary": "Brief summary of the topic",
  "commonPoints": ["point 1", "point 2"],
  "disagreements": ["disagreement 1", "disagreement 2"],
  "recommendations": "Final recommendation"
}`;

  try {
    const tab = await findOrCreateProviderTab(synthesisProvider);
    if (!tab || !tab.id) return null;

    const response = await browser.tabs.sendMessage(tab.id, {
      action: "ASK_AI",
      provider: synthesisProvider,
      prompt: synthesisPrompt,
    });

    if (response?.success) {
      const result = await waitForResponse(tab.id, synthesisProvider);

      // Try to parse JSON from response
      const jsonMatch = result.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }

      // Fallback: return raw result
      return {
        summary: result.substring(0, 500),
        commonPoints: [],
        disagreements: [],
        recommendations: result,
      };
    }
  } catch (error) {
    console.error("[AI Operator] Synthesis failed:", error);
  }

  return null;
}

/**
 * Run Pipeline - Chain multiple AI operations
 */
export async function runPipeline(
  steps: PipelineStep[],
  onProgress?: (
    stepIndex: number,
    providerId: AIProviderType,
    result: string,
  ) => void,
): Promise<PipelineResult[]> {
  const results: PipelineResult[] = [];
  const extractedData: Record<string, string> = {};

  for (let i = 0; i < steps.length; i++) {
    const step = steps[i];
    console.log(`[AI Operator] Running step ${i + 1}/${steps.length}:`, step.providerId);

    try {
      // Build prompt with extracted data from previous steps
      let finalPrompt = step.prompt;
      if (Object.keys(extractedData).length > 0) {
        finalPrompt = `${step.prompt}\n\n## Context from previous steps:\n${JSON.stringify(extractedData, null, 2)}`;
      }

      const tab = await findOrCreateProviderTab(step.providerId);
      if (!tab || !tab.id) {
        results.push({
          stepIndex: i,
          providerId: step.providerId,
          success: false,
          error: "Failed to create tab",
        });
        continue;
      }

      const response = await browser.tabs.sendMessage(tab.id, {
        action: "ASK_AI",
        provider: step.providerId,
        prompt: finalPrompt,
      });

      if (response?.success) {
        const result = await waitForResponse(tab.id, step.providerId);

        // Extract data if specified
        if (step.extractAs) {
          extractedData[step.extractAs] = result;
        }

        onProgress?.(i, step.providerId, result);

        results.push({
          stepIndex: i,
          providerId: step.providerId,
          success: true,
          result,
          extractedData,
        });
      } else {
        results.push({
          stepIndex: i,
          providerId: step.providerId,
          success: false,
          error: response?.error || "Failed to get response",
        });
      }
    } catch (error) {
      results.push({
        stepIndex: i,
        providerId: step.providerId,
        success: false,
        error: (error as Error).message,
      });
    }

    // Small delay between steps to avoid rate limiting
    await new Promise((r) => setTimeout(r, 1000));
  }

  return results;
}

export interface BattleRound {
  roundIndex: number;
  providerId: AIProviderType;
  content: string;
  type: "proposal" | "critique" | "rebuttal" | "synthesis";
}

/**
 * Run AI Battle - Multi-turn debate between AI providers
 */
export async function runAIBattle(
  providers: AIProviderType[],
  initialQuestion: string,
  rounds: number = 2,
  onProgress?: (round: BattleRound) => void,
): Promise<BattleRound[]> {
  const battleHistory: BattleRound[] = [];

  console.log("[AI Operator] Starting AI Battle with providers:", providers);

  // Round 1: Initial Proposals
  for (const providerId of providers) {
    console.log(`[AI Operator] Round 1: ${providerId} proposing...`);
    const tab = await findOrCreateProviderTab(providerId);
    if (!tab || !tab.id) continue;

    const prompt = `QUESTION: ${initialQuestion}\n\nPlease provide your best solution or perspective on this question. Be concise but thorough.`;
    
    const response = await browser.tabs.sendMessage(tab.id, {
      action: "ASK_AI",
      provider: providerId,
      prompt,
    });

    if (response?.success) {
      const answer = await waitForResponse(tab.id, providerId);
      const round: BattleRound = {
        roundIndex: 1,
        providerId,
        content: answer,
        type: "proposal",
      };
      battleHistory.push(round);
      onProgress?.(round);
    }
  }

  // Round 2 to N: Cross-Critique
  for (let r = 2; r <= rounds; r++) {
    for (let i = 0; i < providers.length; i++) {
      const currentProvider = providers[i];
      const otherProviderIndex = (i + 1) % providers.length;
      const otherProvider = providers[otherProviderIndex];
      
      // Get the last response from the other provider
      const otherLastResponse = battleHistory
        .filter(b => b.providerId === otherProvider)
        .pop()?.content || "";

      if (!otherLastResponse) continue;

      console.log(`[AI Operator] Round ${r}: ${currentProvider} critiquing ${otherProvider}...`);
      
      const tab = await findOrCreateProviderTab(currentProvider);
      if (!tab || !tab.id) continue;

      const prompt = `Here is a solution proposed by another AI expert (${otherProvider}):
---
${otherLastResponse}
---

Please analyze this solution, identify its weaknesses or potential issues, and provide an improved version or a strong counter-argument. Be direct and critical.`;

      const response = await browser.tabs.sendMessage(tab.id, {
        action: "ASK_AI",
        provider: currentProvider,
        prompt,
      });

      if (response?.success) {
        const answer = await waitForResponse(tab.id, currentProvider);
        const round: BattleRound = {
          roundIndex: r,
          providerId: currentProvider,
          content: answer,
          type: r === rounds ? "synthesis" : "critique",
        };
        battleHistory.push(round);
        onProgress?.(round);
      }
    }
  }

  return battleHistory;
}

/**
 * Find or create a tab for the specified provider
 */
async function findOrCreateProviderTab(
  providerId: AIProviderType,
): Promise<Tab | null> {
  const adapter = getAdapter(providerId);
  if (!adapter) return null;

  const urlPattern = adapter.matches[0];

  // Search for existing tab
  const tabs = await browser.tabs.query({});
  const existingTab = tabs.find((tab) => {
    if (!tab.url) return false;
    return tab.url.includes(urlPattern.replace("*", "").replace("https://", ""));
  });

  if (existingTab && existingTab.id) {
    await browser.tabs.update(existingTab.id, { active: true });
    return existingTab;
  }

  // Create new tab
  const baseUrl = urlPattern.replace("*", "").replace("/*", "");
  return await browser.tabs.create({ url: baseUrl, active: true });
}

/**
 * Wait for AI response in a tab
 */
async function waitForResponse(
  tabId: number,
  providerId: AIProviderType,
  timeout: number = 60000,
): Promise<string> {
  return new Promise((resolve, reject) => {
    let collectedResponse = "";
    let checkCount = 0;
    const maxChecks = timeout / 500;

    const check = () => {
      browser.tabs
        .sendMessage(tabId, {
          action: "GET_AI_RESPONSE",
          provider: providerId,
        })
        .then((response) => {
          if (response?.done && response.response) {
            resolve(response.response);
          } else if (checkCount >= maxChecks) {
            resolve(collectedResponse); // Return partial
          } else {
            if (response?.partial) {
              collectedResponse = response.partial;
            }
            checkCount++;
            setTimeout(check, 500);
          }
        })
        .catch(() => {
          // Tab might not have content script ready
          if (checkCount >= maxChecks) {
            reject(new Error("Timeout waiting for response"));
          } else {
            checkCount++;
            setTimeout(check, 500);
          }
        });
    };

    // Initial wait for page load
    setTimeout(check, 2000);
  });
}

/**
 * Get recommended provider based on task type
 */
export function getRecommendedProvider(taskType: string): AIProviderType {
  const recommendations: Record<string, AIProviderType> = {
    // Writing & Content
    writing: "claude",
    "email-write": "claude",
    blog: "claude",
    translate: "claude",

    // Research & Analysis
    research: "chatgpt",
    analysis: "chatgpt",
    "data-analysis": "chatgpt",
    "deep-research": "chatgpt",

    // Code & Math
    code: "deepseek",
    math: "deepseek",
    algorithm: "deepseek",
    debug: "deepseek",
    "step-by-step": "deepseek",

    // Large Context
    "youtube-summary": "gemini",
    "pdf-summary": "gemini",
    "long-context": "gemini",
    workspace: "gemini",

    // Quick/Witty
    witty: "grok",
    "real-time": "grok",
  };

  return recommendations[taskType] || "chatgpt";
}
