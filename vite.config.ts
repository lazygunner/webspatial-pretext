import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import WebSpatial from '@webspatial/vite-plugin'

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
    WebSpatial({
      mode: process.env.XR_ENV === 'avp' ? 'avp' : undefined,
      // Keep the AVP build in `dist/` so WebSpatial Builder can package the
      // site without extra project-path indirection.
      outputDir: '',
    }),
  ],
  server: {
    host: '0.0.0.0',
    port: 5173,
  },
}))
