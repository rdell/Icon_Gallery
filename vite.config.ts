import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import iconManifestPlugin from './vite-plugin-icon-manifest';

export default defineConfig({
  plugins: [
    react(),
    iconManifestPlugin(), // Auto-generates manifest when icons change
  ],

  base: './', // Makes all asset paths relative for GitHub Pages

  build: {
    outDir: 'build',
  },
});
