import { cpSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

const fromRoot = path => fileURLToPath(new URL(path, import.meta.url));
const pages = ['index', 'catalog', 'film', 'room', 'profile', 'friends', 'components'];

export default defineConfig({
  base: './',
  plugins: [vue({ template: { transformAssetUrls: false } }), {
    name: 'local-prototype-media',
    apply: 'build',
    writeBundle({ dir }) {
      for (const asset of ['posters', 'avatars', 'trailers', 'favicon.svg']) {
        cpSync(fromRoot(`./assets/${asset}`), `${dir}/assets/${asset}`, { recursive: true });
      }
    },
  }],
  build: {
    rollupOptions: { input: Object.fromEntries(pages.map(page => [page, fromRoot(`./${page}.html`)])) },
  },
});
