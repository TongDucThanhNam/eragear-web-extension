import { defineConfig } from 'wxt';

// See https://wxt.dev/api/config.html
export default defineConfig({

  manifest: {
    author: {
      email: "tongducthanhnam@gmail.com"
    },

    commands: {


    },

    name: 'Eragear Copilot',
    description: 'AI Assistant for your browser',
    permissions: [
      'cookies',      // To read session token
      'activeTab',    // To read current tab content
      'scripting',    // To inject scripts
      'storage',      // To save settings
      'tabs'          // [NEW] To manage tabs for relay
    ],
    host_permissions: [
      '*://*.eragear.app/*',
      '*://localhost/*',
      '*://*.google.com/*',      // [NEW] Relay Target
      '*://*.google.com.vn/*',   // [NEW] Relay Target
    ],
  },
  dev: {
    server: {
      host: 'localhost',
      port: 3003,
    }
    ,
  },

  modules: ['@wxt-dev/module-react'],
  srcDir: 'src',
});
