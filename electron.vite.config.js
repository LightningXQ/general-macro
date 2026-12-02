import {defineConfig, externalizeDepsPlugin} from 'electron-vite';
import react from '@vitejs/plugin-react';
import {resolve} from 'path';

export default defineConfig({
    main: {
        plugins: [externalizeDepsPlugin({exclude: []})],
        build: {
            rollupOptions: {
                external: ['robotjs']
            }
        }
    },
    preload: {
        plugins: [externalizeDepsPlugin()]
    },
    renderer: {
        root: resolve('src/renderer'),
        plugins: [react()]
    }
});
