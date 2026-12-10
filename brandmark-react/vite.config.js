import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// Allow the browser to call the configured backend (VITE_API_URL) under the page's
// Content-Security-Policy: its origin is added to connect-src in index.html at dev/build time.
const apiOriginInCsp = (apiUrl) => ({
  name: 'api-origin-in-csp',
  transformIndexHtml(html) {
    let origin = '';
    try { origin = apiUrl ? new URL(apiUrl).origin : ''; } catch { origin = ''; }
    return origin && !html.includes(origin) ? html.replace("connect-src 'self'", `connect-src 'self' ${origin}`) : html;
  }
})

// Search engine ownership tags, added only when the code is set in the hosting environment.
const verificationTags = (env) => ({
  name: 'search-verification-tags',
  transformIndexHtml: () => [['msvalidate.01', env.VITE_BING_VERIFICATION], ['yandex-verification', env.VITE_YANDEX_VERIFICATION]]
    .filter(([, content]) => content)
    .map(([name, content]) => ({ tag: 'meta', attrs: { name, content }, injectTo: 'head' }))
})

// https://vite.dev/config/
export default defineConfig(({ mode, isSsrBuild }) => {
  const env = { ...loadEnv(mode, process.cwd(), 'VITE_'), ...process.env };
  return {
    plugins: [react(), apiOriginInCsp(env.VITE_API_URL), verificationTags(env)],
    publicDir: isSsrBuild ? false : 'public', // the SSR bundle only renders pages at build time
    build: isSsrBuild ? {} : {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (!id.includes('node_modules')) return;
            if (id.includes('recharts') || id.includes('d3-') || id.includes('victory-vendor')) return 'vendor-charts';
            if (id.includes('framer-motion') || id.includes('gsap') || id.includes('lenis')) return 'vendor-motion';
            if (id.includes('@supabase')) return 'vendor-supabase';
            if (id.includes('react-markdown') || id.includes('remark') || id.includes('rehype') || id.includes('unified') || id.includes('micromark')) return 'vendor-markdown';
            if (id.includes('jspdf') || id.includes('html2canvas')) return 'vendor-pdf';
            if (id.includes('lucide-react')) return 'vendor-icons';
            if (id.includes('react-dom') || id.includes('react-router') || id.includes('@tanstack/react-query')) return 'vendor-react';
          }
        }
      }
    },
    server: {
      port: 3000,
      strictPort: true, // Fail if port is already in use instead of trying the next available port
      proxy: {
        '/api': {
          target: 'http://localhost:5000',
          changeOrigin: true,
          secure: false
        }
      }
    },
    clearScreen: false, // Prevent Vite from clearing the terminal screen so you can read error logs
  }
})
