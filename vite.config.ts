import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import type { Plugin } from 'vite';

// Custom plugin to rewrite dynamic imports to use absolute /assets/ paths
function absoluteAssetsPlugin(base: string): Plugin {
  const assetBase = `${base.replace(/\/+$/, '')}/assets/`.replace(/\/{2,}/g, '/');
  return {
    name: 'absolute-assets',
    enforce: 'post',
    generateBundle(_options: unknown, bundle: Record<string, { type: string; code?: string }>) {
      for (const [, chunk] of Object.entries(bundle)) {
        if (chunk.type === 'chunk' && chunk.code) {
          // Rewrite relative imports to absolute /assets/ paths
          // Handles minified formats like: import{...}from"./file.js" and import { ... } from "./file.js"
          chunk.code = chunk.code.replace(
            /(?:import\s+[^'"]*from\s*|from\s*)['"](\.[^'"]*\.js)['"]/g,
            (match: string, importPath: string) => {
              // Extract the filename from the relative import
              const fileName = importPath.split('/').pop();
              // Replace the relative path with absolute path
              return match.replace(`./${fileName}`, `${assetBase}${fileName}`);
            }
          );
        }
      }
    }
  };
}

export default defineConfig(() => {
  // The deployment base. "/" for Vercel / Netlify at a domain root and
  // "/messi_portfolio/" for GitHub Pages, which serves the project from a
  // sub-path. Set BASE_PATH in the Pages workflow.
  const base = process.env.BASE_PATH || '/';
  return {
    // Absolute base for Vercel domain root deployment.
    base,
    plugins: [react(), tailwindcss(), absoluteAssetsPlugin(base)],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./', import.meta.url)),
      },
    },
    build: {
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              {
                name: 'vendor-three',
                test: /node_modules[\\/]three[\\/]/,
              },
              {
                name: 'vendor-r3f',
                test: /node_modules[\\/]@react-three[\\/]/,
              },
              {
                name: 'vendor-motion',
                test: /node_modules[\\/](gsap|lenis)[\\/]/,
              },
            ],
          },
        },
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});