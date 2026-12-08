import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import autoprefixer from 'autoprefixer'
import { visualizer } from 'rollup-plugin-visualizer'
import { transformAsync } from '@babel/core'

function vueJsx() {
  return {
    name: 'vue-2-jsx',
    enforce: 'pre',
    async transform(code, id) {
      const [file, query] = id.split('?')
      if (!file.endsWith('.vue') || !query) return
      const params = new URLSearchParams(query)
      if (params.get('type') !== 'script' || !params.has('lang.jsx')) return

      return transformAsync(code, {
        babelrc: false,
        configFile: false,
        filename: file,
        presets: ['@vue/babel-preset-jsx'],
        sourceMaps: true
      })
    }
  }
}

export default defineConfig({
  plugins: [
    vueJsx(), vue({ template: { compilerOptions: { compatConfig: { MODE: 2 } } } }),
    (process.env.npm_lifecycle_event === 'build:report' || process.env.npm_config_report === 'true') &&
      visualizer({ filename: 'dist/report.html' })
  ],
  resolve: {
    alias: [
      { find: /^vue$/, replacement: '@vue/compat' },
      { find: '@', replacement: fileURLToPath(new URL('./src', import.meta.url)) }
    ],
    extensions: ['.mjs', '.js', '.mts', '.ts', '.jsx', '.tsx', '.json', '.vue']
  },
  css: {
    postcss: { plugins: [autoprefixer()] }
  },
  server: {
    host: process.env.HOST || 'localhost',
    port: Number(process.env.PORT || 8080)
  },
  build: {
    assetsDir: 'static',
    sourcemap: true
  }
})
