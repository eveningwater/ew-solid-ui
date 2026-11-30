import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import solid from 'vite-plugin-solid'

export default defineConfig({
  plugins: [solid()],
  resolve: {
    // @/admin 指向内置的后台方案源码，可直接修改
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
})
