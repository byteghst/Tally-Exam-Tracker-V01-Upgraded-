import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src')
    }
  },
  test: {
    environment: 'node',
    // the Material colour library ships extensionless ESM imports; let Vite resolve them
    server: { deps: { inline: [/@material\/material-color-utilities/] } }
  }
});
