import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // This is crucial for Capacitor/Android. 
  // It ensures assets use "./" instead of "/" so they load from the file system.
  base: './',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      external: [
        'firebase/compat/app',
        'firebase/compat/auth',
        'firebase/compat/firestore'
      ]
    }
  }
})