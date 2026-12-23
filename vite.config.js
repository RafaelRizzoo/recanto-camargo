import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'

const pagina = (nome) => fileURLToPath(new URL(nome, import.meta.url))

export default defineConfig({
  plugins: [react()],
  // GitHub Pages serve em /recanto-camargo/; Vercel/Netlify (previews) servem na raiz.
  base: process.env.VERCEL || process.env.NETLIFY ? '/' : '/recanto-camargo/',
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      // Os passeios 3D são páginas próprias: a Home não carrega nada do 3D.
      input: {
        index: pagina('index.html'),
        'passeio-recanto-1': pagina('passeio-recanto-1.html'),
        'passeio-recanto-2': pagina('passeio-recanto-2.html'),
      },
      output: {
        entryFileNames: `assets/[name]-[hash].js`,
        chunkFileNames: `assets/[name]-[hash].js`,
        assetFileNames: `assets/[name]-[hash].[ext]`,
        manualChunks: {
          'vendor-react': ['react', 'react-dom'],
          'vendor-router': ['react-router-dom'],
          'vendor-bootstrap': ['bootstrap', 'react-bootstrap'],
        }
      }
    }
  }
})