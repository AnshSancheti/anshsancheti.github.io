/// <reference types="vitest/config" />
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

// Fixed browser floor for the JS and CSS output. It is written out, not read from a browserslist
// query, so the output does not change as browser-usage data moves. Safari 14 keeps the stylesheet's
// own fallbacks (100vh before 100dvh, max-width media queries) in the build for older iPhones.
const buildTarget = ['es2020', 'chrome87', 'edge88', 'firefox78', 'safari14', 'ios14'];

// The site is served from the domain root, so Create React App's PUBLIC_URL was always ''.
const publicUrl = '';

// index.html keeps Create React App's %PUBLIC_URL% placeholders; fill them before Vite reads the page.
const publicUrlPlaceholder = (): Plugin => ({
  name: 'public-url-placeholder',
  transformIndexHtml: {
    order: 'pre',
    handler: (html) => html.replaceAll('%PUBLIC_URL%', publicUrl),
  },
});

export default defineConfig({
  base: '/',
  plugins: [react(), publicUrlPlaceholder()],
  define: {
    'process.env.PUBLIC_URL': JSON.stringify(publicUrl),
  },
  // Inline config stops Vite from searching parent folders for a PostCSS config.
  css: {
    postcss: {},
  },
  server: {
    port: 3000,
  },
  preview: {
    port: 3000,
  },
  build: {
    outDir: 'build',
    target: buildTarget,
    cssTarget: buildTarget,
    emptyOutDir: true,
    sourcemap: true,
  },
  test: {
    environment: 'jsdom',
    globals: true,
    // Create React App's Jest preset reset every mock before each test.
    mockReset: true,
    include: ['src/**/*.{test,spec}.{js,jsx,ts,tsx}', 'src/**/__tests__/**/*.{js,jsx,ts,tsx}'],
    setupFiles: ['./vitest.setup.ts', './src/setupTests.ts'],
  },
});
