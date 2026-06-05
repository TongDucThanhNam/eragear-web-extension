import { browser } from "wxt/browser";
import type { AISiteSettings } from "@/constants/ai-sites";
import { DEFAULT_AI_SITE_SETTINGS } from "@/constants/ai-sites";

/**
 * Type-safe storage wrapper for AI Site Settings
 * Provides compile-time type safety for storage operations
 */
class StorageItem<T> {
  constructor(
    private readonly key: string,
    private readonly fallback: T,
  ) {}

  /**
   * Get the stored value with type safety
   */
  async getValue(): Promise<T> {
    try {
      const result = await browser.storage.local.get(this.key);
      return (result[this.key] as T) ?? this.fallback;
    } catch (error) {
      console.error(`[Storage] Failed to get ${this.key}:`, error);
      return this.fallback;
    }
  }

  /**
   * Set the stored value
   */
  async setValue(value: T): Promise<void> {
    try {
      await browser.storage.local.set({ [this.key]: value });
    } catch (error) {
      console.error(`[Storage] Failed to set ${this.key}:`, error);
      throw error;
    }
  }

  /**
   * Watch for changes to the stored value
   */
  watch(callback: (newValue: T, oldValue: T | undefined) => void): () => void {
    const listener = (
      changes: Record<string, { oldValue?: unknown; newValue?: unknown }>,
      areaName: string,
    ) => {
      if (areaName === "local" && this.key in changes) {
        const change = changes[this.key];
        const newValue = (change.newValue as T) ?? this.fallback;
        const oldValue = change.oldValue as T | undefined;
        callback(newValue, oldValue);
      }
    };

    browser.storage.onChanged.addListener(listener);

    // Return cleanup function
    return () => {
      browser.storage.onChanged.removeListener(listener);
    };
  }

  /**
   * Remove the stored value
   */
  async remove(): Promise<void> {
    try {
      await browser.storage.local.remove(this.key);
    } catch (error) {
      console.error(`[Storage] Failed to remove ${this.key}:`, error);
      throw error;
    }
  }
}

/**
 * Type-safe storage for AI Site Settings
 */
export const aiSiteSettings = new StorageItem<AISiteSettings>(
  "aiSiteSettings",
  DEFAULT_AI_SITE_SETTINGS,
);

/**
 * Batch storage operations for better performance
 */
export async function batchSetAISiteSettings(updates: Partial<AISiteSettings>) {
  const current = await aiSiteSettings.getValue();
  const updated = { ...current, ...updates };
  await aiSiteSettings.setValue(updated);
}

/**
 * Reset AI site settings to defaults
 */
export async function resetAISiteSettings() {
  await aiSiteSettings.setValue(DEFAULT_AI_SITE_SETTINGS);
}
