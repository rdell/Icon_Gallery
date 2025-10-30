import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import svgr from 'vite-plugin-svgr';

export default defineConfig({
  plugins: [
    react(),
    svgr({
      exportAsDefault: false, // Changed to false to support named exports (e.g., { ReactComponent })
      typescript: true,
      include: '**/*.svg',
    }),
  ],

  // base: '/Icon-Gallery/', // Match your repository name exactly
  base: './', // ROBdbug makes all asset paths relative

  build: {
    outDir: 'build', // Explicitly set output to 'build' to match gh-pages expectation
  },
});
