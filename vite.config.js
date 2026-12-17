import { defaultClientConditions, defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: '/bphilipose-diagnostics/',
  resolve: {
    // LiveModelLab supplies the WASM files, so ONNX can omit its embedded loader.
    conditions: [...defaultClientConditions, 'onnxruntime-web-use-extern-wasm'],
  },
})
