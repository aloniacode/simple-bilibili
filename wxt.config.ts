import { defineConfig } from 'wxt';

export default defineConfig({
  modules: ['@wxt-dev/module-vue'],
  manifest: {
    name: 'Simple Bilibili',
    version: '1.0',
    description: "A simple Chrome extension to rewrite bilibili's homepage layout.",
    permissions: ['webRequest', 'storage', 'scripting', 'activeTab', 'tabs'],
    host_permissions: ['https://*.bilibili.com/*'],
    icons: {
      '16': 'icons/icon16.png',
      '48': 'icons/icon48.png',
      '128': 'icons/icon128.png',
    },
    action: {
      default_icon: 'icons/icon48.png',
      default_title: 'Simple Bilibili',
    },
  },
});
