import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  server: {
    fs: { deny: ['.env', '.env.*', '*.{crt,pem,key,p12,pfx,cer,der}', '.npmrc', '.yarnrc.yml', '**/.git/**', '**/msp-rollout-kit/**'] },
  },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: { groups: [
          { name: 'vendor', test: /[/\\]node_modules[/\\]/ },
          { name: 'academy-content', test: /[/\\]src[/\\]data[/\\]/ },
        ] },
      },
    },
  },
})
