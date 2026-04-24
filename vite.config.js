import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// Zwei Build-Modi:
//   vite build              -> normaler Web-Build (dist/ mit index.html + Assets)
//   vite build --mode single -> alles in EINE dist/index.html gebacken (offline-fähig, doppelklickbar)
export default defineConfig(({ mode }) => {
  const isSingle = mode === 'single';
  return {
    plugins: [
      react(),
      ...(isSingle ? [viteSingleFile()] : []),
    ],
    base: './',
    build: {
      outDir: isSingle ? 'dist-single' : 'dist',
      emptyOutDir: true,
      assetsInlineLimit: isSingle ? 100_000_000 : 4096,
      cssCodeSplit: !isSingle,
      sourcemap: false,
      rollupOptions: {
        output: isSingle
          ? { inlineDynamicImports: true, manualChunks: undefined }
          : undefined,
      },
    },
    server: {
      port: 5173,
      open: true,
    },
  };
});
