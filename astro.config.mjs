import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://frezeli.github.io',
  base: '/dastoor/',
  server: { port: 4321, host: '127.0.0.1' },
  devToolbar: { enabled: false },
});
