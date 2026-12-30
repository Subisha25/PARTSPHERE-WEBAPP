import fs from 'node:fs';
import path from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const defaultCertPath = path.resolve(import.meta.dirname, 'certs/vrepair-lan.pem');
const defaultKeyPath = path.resolve(import.meta.dirname, 'certs/vrepair-lan-key.pem');
const certPath = process.env.VITE_SSL_CERT ? path.resolve(process.env.VITE_SSL_CERT) : defaultCertPath;
const keyPath = process.env.VITE_SSL_KEY ? path.resolve(process.env.VITE_SSL_KEY) : defaultKeyPath;

const hasHttpsCert = fs.existsSync(certPath) && fs.existsSync(keyPath);

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: true,
    port: 5173,
    strictPort: true,
    https: hasHttpsCert
      ? {
          cert: fs.readFileSync(certPath),
          key: fs.readFileSync(keyPath),
        }
      : undefined,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
    },
  },
});
