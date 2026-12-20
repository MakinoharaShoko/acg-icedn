import {copyFileSync, existsSync} from 'node:fs';
import {resolve} from 'node:path';
import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';

/** 为 GitHub Pages 静态托管复制路由入口，确保直接访问 /following 返回 200 */
function githubPagesFallback() {
  return {
    name: 'github-pages-fallback',
    closeBundle() {
      const outDir = resolve(__dirname, 'out');
      const indexHtml = resolve(outDir, 'index.html');
      if (!existsSync(indexHtml)) return;
      copyFileSync(indexHtml, resolve(outDir, 'following.html'));
      copyFileSync(indexHtml, resolve(outDir, '404.html'));
    },
  };
}

export default defineConfig({
  plugins: [react(), githubPagesFallback()],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
  build: {
    outDir: 'out',
    emptyOutDir: true,
  },
});
