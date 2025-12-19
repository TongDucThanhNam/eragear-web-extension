import { defineConfig } from 'wxt';

// See https://wxt.dev/api/config.html
export default defineConfig({
  manifest: {
    author: {
      email: "tongducthanhnam@gmail.com"
    },
    commands: {
      "_execute_action": {
        "suggested_key": {
          "default": "Ctrl+Shift+E",
          "mac": "Command+Shift+E",
          "windows": "Ctrl+Shift+E"
        },
        "description": "Open Eragear Copilot"
      },
    },
    name: 'Eragear Web Copilot', // Name of the extension
    description: 'Human-in-the-Loop Web Copilot for Eragear AI. Bridges your browser research directly to your AI workspace.', // Description of the extension
    permissions: [
      'activeTab',    // Allows access when user invokes the extension
      'scripting',    // Allows injecting content scripts
      'storage'       // Allows saving settings
    ],
    host_permissions: [
      '*://*.eragear.app/*', // Eragear App
      '*://localhost/*', // Localhost
      '*://*.google.com/search*', // Google Search
      // More comming soon - Fb, X, Reddit, ...
    ],
  },
  // Config for development
  dev: {
    server: {
      host: 'localhost',
      port: 3003,
    }
  },
  // Modifier for manifest before building
  hooks: {
    'build:manifestGenerated': (wxt, manifest) => {
      if (wxt.config.browser === 'firefox') {
        manifest.browser_specific_settings = {
          gecko: {
            id: "eragear-web-copilot@eragear.app",
            strict_min_version: "109.0"
          }
        };
      }
    }
  },
  runner: {
    firefoxProfile: 'wxt-dev',
  },
  modules: ['@wxt-dev/module-react'],
  srcDir: 'src',
});
