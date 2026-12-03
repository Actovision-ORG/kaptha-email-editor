import { defineConfig } from 'vite'
import { svelte } from '@sveltejs/vite-plugin-svelte'

export default defineConfig({
  plugins: [svelte()],
  resolve: {
    // The editor renders with React internally; keep a single copy when the
    // package is linked from ../.. (which has its own node_modules).
    dedupe: ['react', 'react-dom'],
  },
})
