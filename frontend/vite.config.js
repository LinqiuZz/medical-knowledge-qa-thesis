import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
export default defineConfig({
  plugins: [
    {
      // Existing Windows checkouts may retain CRLF after .gitattributes changes.
      name: 'normalize-source-eol',
      enforce: 'pre',
      transform(code, id) {
        if (id.endsWith('.vue')) return code.replace(/\r\n/g, '\n')
        // Vite has already serialized raw imports as JavaScript strings.
        if (id.endsWith('.wgsl?raw')) return code.replaceAll('\\r\\n', '\\n')
      },
    },
    vue(),
  ],
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
  server: {
    proxy: {
      '/api': 'http://127.0.0.1:8791',
      '/health': 'http://127.0.0.1:8791',
      '/ui': {
        target: 'http://127.0.0.1:8791',
        bypass(req) {
          if (/^\/ui\/(books|eval)\.html/.test(req.url)) return req.url.slice(3)
        },
      },
    },
  },
  build: {
    outDir: '../app/web',
    emptyOutDir: false,
    lib: { entry: 'src/main.js', formats: ['es'], fileName: () => 'app.js', cssFileName: 'style' },
    target: 'es2022',
    rolldownOptions: { output: { codeSplitting: false } },
  },
})
