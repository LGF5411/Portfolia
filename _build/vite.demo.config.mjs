// Demo build of Lobby's preview harness (web/src/dev/Preview.svelte) for the portfolio.
// No backend: Supabase and LiveKit addresses are empty, so the demo never calls the live project.
// Copied into lobby/web/ by lobby-demo.sh and removed after the build.
import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
const web = process.env.LOBBY_WEB;
const out = process.env.DEMO_OUT;
export default defineConfig({
  root: web,
  base: './',
  envDir: out + '/../noenv',
  plugins: [svelte({ configFile: web + '/svelte.config.js' })],
  resolve: { alias: [{ find: /^.*app\.config\.json$/, replacement: process.env.DEMO_CONFIG }] },
  build: {
    target: 'es2022', outDir: out, emptyOutDir: true, chunkSizeWarningLimit: 4000,
    assetsInlineLimit: (file) => (file.endsWith('.worklet.js') ? false : undefined),
    rollupOptions: { input: { preview: web + '/preview.html' } },
  },
});
