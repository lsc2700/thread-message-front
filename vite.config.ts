import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import { fileURLToPath } from 'url'
import svgrPlugin from 'vite-plugin-svgr'
import { VitePWA } from 'vite-plugin-pwa'
import tailwindcss from '@tailwindcss/vite'

// `__dirname`과 같은 기능을 제공하기 위해 파일 URL을 디렉토리 경로로 변환
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

export default defineConfig({
  plugins: [
    react(),
    svgrPlugin(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'masked-icon.svg'],
      manifest: {
        name: 'gosca-threadedmessage',
        short_name: 'gosca',
        description: 'gosca-threadedmessage',
        theme_color: '#ffffff',
        background_color: '#ffffff',
        display: 'standalone',
        start_url: '/',
        scope: 'https://apis.gosca.co.kr',
        icons: [
          {
            src: '/pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any maskable'
          },
          {
            src: '/pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable'
          }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg}'],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/api\./i,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'api-cache'
            }
          }
        ]
      }
    })
  ],
  // public 디렉토리의 파일들을 빌드에 포함
  publicDir: 'public',
  // assets 처리 설정
  assetsInclude: ['**/*.xml'],
  css: {
    preprocessorOptions: {
      scss: {
        additionalData: `@import "@/styles/setting/vars";`
      }
    }
  },
  resolve: {
    alias: [
      { find: './runtimeConfig', replacement: './runtimeConfig.browser' },
      { find: '@', replacement: path.resolve(__dirname, 'src') },
      {
        find: '@components',
        replacement: path.resolve(__dirname, 'src/components')
      },
      {
        find: '@apis',
        replacement: path.resolve(__dirname, 'src/apis')
      },
      {
        find: '@dataTypes',
        replacement: path.resolve(__dirname, 'src/types')
      },
      {
        find: '@lib',
        replacement: path.resolve(__dirname, 'src/lib')
      },
      {
        find: '@pages',
        replacement: path.resolve(__dirname, 'src/pages')
      },
      {
        find: '@assets',
        replacement: path.resolve(__dirname, 'src/assets')
      },
      {
        find: '@hooks',
        replacement: path.resolve(__dirname, 'src/hooks')
      },
      {
        find: '@recoil',
        replacement: path.resolve(__dirname, 'src/recoil')
      },
      {
        find: '@constants',
        replacement: path.resolve(__dirname, 'src/constants')
      }
    ]
  },
  build: {
    outDir: 'build', // build를 dist로 변경
    copyPublicDir: true,
    rollupOptions: {
      external: [
      ]
    }
  },
  optimizeDeps: {
  },
  base: '/',
  server: {
    port: 3000,
    open: true,
    proxy: {
      '/v2': {
        target: 'https://dapi.kakao.com',
        changeOrigin: true,
        secure: false,
        headers: {
          'Access-Control-Allow-Origin': '*'
        }
      },
    }
  }
})
