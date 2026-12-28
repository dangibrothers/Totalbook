import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative base works identically on GitHub Pages (/Totalbook/), Netlify, Vercel, and Capacitor APK
export default defineConfig({
  base: './',
  plugins: [react()],
});
