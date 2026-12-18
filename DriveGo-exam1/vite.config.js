import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react(), {
    name: 'drivego-csp-mode',
    transformIndexHtml(html, context) {
      const websocket = context.server ? ' ws://localhost:5173' : '';
      return html.replace("connect-src 'self' ws://localhost:5173", `connect-src 'self'${websocket}`);
    },
  }],
  base: './',
  publicDir: 'public',
  build: { outDir: 'dist', emptyOutDir: true },
});
