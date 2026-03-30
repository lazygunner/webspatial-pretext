import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { createHtmlPlugin } from 'vite-plugin-html'

export default defineConfig(({ command }) => ({
  // Packaged WebSpatial apps load `static-web/index.html` from the app bundle,
  // so build output must use relative asset URLs instead of `/assets/...`.
  base: command === 'build' ? './' : '/',
  resolve: {
    dedupe: ['react', 'react-dom'],
  },
  optimizeDeps: {
    include: ['react', 'react-dom'],
  },
  plugins: [
    react(),
    createHtmlPlugin({
      inject: {
        data: {
          XR_ENV: process.env.XR_ENV ?? '',
        },
      },
    }),
  ],
  server: {
    host: '0.0.0.0',
    port: 5173,
  },
}))
