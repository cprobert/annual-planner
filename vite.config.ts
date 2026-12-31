import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [svelte()],
  // Google sign-in only works from addresses registered with the client ID, so the port is fixed.
  server: { port: 5187, strictPort: true },
});
