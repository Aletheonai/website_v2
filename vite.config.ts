import { defineConfig } from 'vite'
import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: process.env.GITHUB_PAGES ? '/' : '/',
  plugins: [
    // The React and Tailwind plugins are both required for Make, even if
    // Tailwind is not being actively used – do not remove them
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      // Alias @ to the src directory
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    rollupOptions: {
      // One HTML entry per page. /eon/ is a directory index (eon/index.html), so it works on GitHub Pages as is.
      // The legal pages are plain HTML entries so they share the site's font and palette.
      input: {
        main: path.resolve(__dirname, 'index.html'),
        eon: path.resolve(__dirname, 'eon/index.html'),
        privacy: path.resolve(__dirname, 'privacy-policy.html'),
        terms: path.resolve(__dirname, 'terms-of-service.html'),
        // The private visitor statistics (/statsjjp/): not linked from anywhere, not indexed.
        stats: path.resolve(__dirname, 'statsjjp/index.html'),
      },
    },
  },
})
