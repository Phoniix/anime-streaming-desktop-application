import { defineConfig } from 'vite';
import react from "@vitejs/plugin-react";
import path from 'path';

export default defineConfig ({
    plugins: [react()],
    resolve: {
        alias: {
            '@': path.resolve(__dirname, './src'),
            '@app': path.resolve(__dirname, './src/app'),
            '@core': path.resolve(__dirname, './src/core'),
            '@components': path.resolve(__dirname, './src/app/components'),
        },
    },
    server: {
        port: 3000,
        strictPort: true,
        host: '0.0.0.0', // Listen on all network interfaces
        // No proxy needed - AniList and Cinetaro APIs are CORS-friendly
    },
    build: {
        outDir: 'dist',
        sourcemap: true,
    },
});
