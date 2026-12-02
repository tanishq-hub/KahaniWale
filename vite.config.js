import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'react-vendor', test: /node_modules\/(react|react-dom|react-router)/ },
            { name: 'motion-vendor', test: /node_modules\/(framer-motion|gsap|lenis|motion-dom)/ },
          ],
        },
      },
    },
  },
});
