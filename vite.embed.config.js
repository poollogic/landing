import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The pool calculator widgets (/embed/*, embed/main.jsx): their own build, so a frame on another company's site loads
// only React and the calculator, never the site's bundle. Runs after the site's build, into the same dist/ (nothing
// emptied, public/ not copied again); scripts/embeds.mjs then writes the three pages from dist/embed/index.html.
export default defineConfig({
  plugins: [react()],
  publicDir: false,
  build: {
    outDir: 'dist',
    emptyOutDir: false,
    rollupOptions: {
      input: { embed: 'embed/index.html' },
      output: {
        entryFileNames: 'assets/embed-[hash].r2.js',
        chunkFileNames: 'assets/embed-[name]-[hash].r2.js',
        assetFileNames: 'assets/embed-[name]-[hash].r2[extname]',
      },
    },
    target: 'es2020',
    cssMinify: true,
  },
});
