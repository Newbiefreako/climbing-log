import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// Replace 'climbing-log' with your actual GitHub repo name in both places below
export default defineConfig({
  base: '/climbing-log/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Climbing Log',
        short_name: 'Climbing',
        description: 'Track your climbing sessions',
        theme_color: '#007aff',
        background_color: '#f2f2f7',
        display: 'standalone',
        start_url: '/climbing-log/',
        icons: [
          {
            src: '/icon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any maskable',
          },
        ],
      },
    }),
  ],
})
