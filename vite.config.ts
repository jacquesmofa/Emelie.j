import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// BASE_PATH is "/" for the live site and "/preview/" for preview builds (see .github/workflows/deploy.yml).
const base = process.env.BASE_PATH || '/';

export default defineConfig({
  base,
  plugins: [react()],
  define: { __BASE_PATH__: JSON.stringify(base) },
  build: { outDir: 'out', sourcemap: false, chunkSizeWarningLimit: 900 },
  server: { port: 3000, host: '0.0.0.0' },
});
