import { defineConfig } from "wxt";
import {
  ERAGEAR_APP_HOST_MATCHES,
  GOOGLE_SEARCH_HOST_MATCHES,
} from "./src/constants/hosts";

// See https://wxt.dev/api/config.html
export default defineConfig({
  manifest: {
    // @ts-ignore
    author: "Tong Duc Thanh Nam <tongducthanhnam@gmail.com>",
    commands: {
      _execute_action: {
        suggested_key: {
          default: "Ctrl+Shift+E",
          mac: "Command+Shift+E",
          windows: "Ctrl+Shift+E",
        },
        description: "Open Eragear Copilot",
      },
      stop_auto_sync: {
        suggested_key: {
          default: "Ctrl+Shift+X",
          mac: "Command+Shift+X",
          windows: "Ctrl+Shift+X",
        },
        description: "Stop auto-sync",
      },
    },
    name: "Eragear Web Copilot",
    description:
      "Privacy-focused Human-in-the-Loop Web Copilot for Eragear AI. 100% Client-side integration with ChatGPT, Claude, Gemini, Grok, DeepSeek. No data collection, no servers required.",
    permissions: ["activeTab", "tabs", "storage", "scripting"],
    host_permissions: [
      ...ERAGEAR_APP_HOST_MATCHES,
      ...GOOGLE_SEARCH_HOST_MATCHES,
      "*://chatgpt.com/*",
      "*://chat.openai.com/*",
      "*://claude.ai/*",
      "*://gemini.google.com/*",
      "*://grok.x.ai/*",
      "*://chat.deepseek.com/*",
    ],
  },
  dev: {
    server: {
      host: "localhost",
      port: 3003,
    },
  },
  hooks: {
    "build:manifestGenerated": (wxt, manifest) => {
      // Remove broad host permissions auto-generated from runtime-registered
      // content scripts. These features (clipper, cyborg, page-copilot) use
      // the activeTab + scripting user-gesture model and do not need blanket
      // host access in the manifest.
      if (Array.isArray(manifest.host_permissions)) {
        manifest.host_permissions = manifest.host_permissions.filter(
          (hp: string) => hp !== "<all_urls>" && hp !== "*://*/*",
        );
      }
      // Clean up web_accessible_resources that inherited broad matches
      // from runtime-registered content scripts (page-copilot.css etc.).
      if (Array.isArray(manifest.web_accessible_resources)) {
        // @ts-ignore — WAR shape varies between MV2 (string[]) and MV3 (object[])
        manifest.web_accessible_resources =
          manifest.web_accessible_resources.filter(
            // @ts-ignore
            (war) => !war?.matches?.includes("<all_urls>"),
          );
      }

      if (wxt.config.browser === "firefox") {
        manifest.browser_specific_settings = {
          gecko: {
            id: "eragear-web-copilot@eragear.app",
            strict_min_version: "128.0",
            // @ts-ignore
            data_collection_permissions: {
              required: ["none"],
            },
          },
        };
        // @ts-ignore
        manifest.browser_specific_settings.gecko.update_url = undefined;
      }
    },
  },
  modules: ["@wxt-dev/module-react"],
  srcDir: "src",
});
