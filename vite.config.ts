import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { VitePWA } from 'vite-plugin-pwa'

const base = process.env.VITE_BASE_PATH ?? '/'

export default defineConfig({
  base,
  plugins: [
    vue(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'favicon.svg', 'icons/*.png', 'icons/*.svg'],
      manifest: {
        name: 'Guitar Tuner',
        lang: 'en',
        dir: 'ltr',
        short_name: 'Tuner',
        description: 'Guitar, bass, banjo, mandolin and ukulele tuner. Works offline; audio stays on your device.',
        id: base,
        categories: ['music', 'utilities'],
        theme_color: '#000000',
        background_color: '#000000',
        scope: base,
        start_url: base,
        display: 'standalone',
        launch_handler: { client_mode: 'focus-existing' },
        orientation: 'portrait',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icons/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
          { src: 'icons/icon-maskable-192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ],
        screenshots: [
          { src: 'screenshots/tuner-narrow.png', sizes: '786x1704', type: 'image/png', form_factor: 'narrow', label: 'Tuning the D string' },
          { src: 'screenshots/tuner-wide.png', sizes: '1280x800', type: 'image/png', form_factor: 'wide', label: 'Tuner on a wide screen' }
        ]
      },
      workbox: {
        navigateFallback: 'index.html',
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
        globIgnores: ['screenshots/**'],
        cleanupOutdatedCaches: true
      }
    })
  ]
})
