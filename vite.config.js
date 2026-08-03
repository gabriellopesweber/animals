import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vuetify, { transformAssetUrls } from 'vite-plugin-vuetify'
import Checker from 'vite-plugin-checker'
import path from 'path'

export default defineConfig(({ mode }) => {
  const plugins = [
    vue({ template: { transformAssetUrls } }),
    vuetify(),
  ]

  if (mode === 'development') {
    plugins.push(Checker({
      eslint: {
        lintCommand: 'eslint "./src/**/*.{ts,js,vue}"',
        useFlatConfig: true,
      }
    }))
  }

  return {
    base: '/animals/',
    plugins,
    build: {
      rollupOptions: {
        output: {
          entryFileNames: 'assets/[name]-[hash].js',
          chunkFileNames: 'assets/[name]-[hash].js',
          assetFileNames: 'assets/[name]-[hash].[ext]',
        },
      },
    },
    resolve: {
      alias: {
        "@": path.resolve(import.meta.dirname, "src"),
      },
    },
  }
})
