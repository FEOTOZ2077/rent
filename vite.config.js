import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['pwa-icon.svg'],
      manifest: {
        name: 'RentAll - แพลตฟอร์มเช่ายืมสินค้าครบวงจร',
        short_name: 'RentAll',
        description: 'แพลตฟอร์มเช่ายืมสินค้าทุกประเภทอย่างปลอดภัย พร้อมระบบยืนยันตัวตนและสัญญาเช่าดิจิทัล',
        theme_color: '#0F2942',
        background_color: '#F8FAFC',
        display: 'standalone',
        lang: 'th',
        start_url: '/',
        icons: [
          {
            src: '/pwa-icon.svg',
            sizes: '192x192 512x512',
            type: 'image/svg+xml',
            purpose: 'any maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
      },
    }),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
