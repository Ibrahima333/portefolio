import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rolldownOptions: {
      output: {
        // Libraries change rarely: in their own files they stay cached between deploys,
        // and the browser parses them in parallel with the app code.
        codeSplitting: {
          groups: [
            { name: 'motion', test: /node_modules[\\/]framer-motion|node_modules[\\/]motion-/ },
            { name: 'react', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/ },
          ],
        },
      },
    },
  },
})
