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
      'activeTab',    // Allows access when user invokes the extension
      'scripting',    // Allows injecting content scripts
      'storage'       // Allows saving settings
    ],
    host_permissions: [
      '*://*.eragear.app/*',
      '*://localhost/*',
      '*://*.google.com/search*',
      '*://*.google.com.vn/search*'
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
