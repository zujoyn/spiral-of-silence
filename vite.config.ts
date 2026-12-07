import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base: './' 让打包产物可以放在任何子路径（GitHub Pages 项目页）下运行
export default defineConfig({
  base: './',
  plugins: [react()],
  server: { port: 5178, host: '127.0.0.1' },
})
