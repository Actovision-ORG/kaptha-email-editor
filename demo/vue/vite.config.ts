import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    // The editor renders with React internally; keep a single copy when the
    // package is linked from ../.. (which has its own node_modules).
    dedupe: ['react', 'react-dom'],
  },
})
