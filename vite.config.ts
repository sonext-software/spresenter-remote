import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Purely client-side app. Talks directly to Spresenter (http://<host>:5050),
// so it needs no proxy — the host is configurable at runtime in the UI.
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, host: true },
});
