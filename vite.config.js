import { defineConfig } from 'vite';
import { copyFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * Copies dist/index.html to dist/404.html after production build so that
 * GitHub Pages serves the SPA entry point for direct deep-link routes
 * (e.g., /events, /gallery) and lets the client router render the custom
 * 404 page for unknown paths.
 */
function githubPagesSpaFallbackPlugin() {
  return {
    name: 'github-pages-spa-fallback',
    closeBundle() {
      const distDir = resolve(__dirname, 'dist');
      const indexFile = resolve(distDir, 'index.html');
      const fallbackFile = resolve(distDir, '404.html');
      if (existsSync(indexFile)) {
        copyFileSync(indexFile, fallbackFile);
      }
    },
  };
}

export default defineConfig({
  // For https://itets.github.io/ root user/org site, base is '/'.
  // Override with VITE_BASE_PATH=/repo-name/ if deploying to a project subpath.
  base: process.env.VITE_BASE_PATH || '/',
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
  },
  plugins: [githubPagesSpaFallbackPlugin()],
});
