import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://taetaetae.github.io',
  publicDir: './static',
  trailingSlash: 'always',
  build: { format: 'directory' },
  markdown: {
    shikiConfig: {
      themes: { light: 'min-light', dark: 'min-dark' },
      defaultColor: false,
      langAlias: { ssh: 'shell', gradle: 'groovy', adoc: 'asciidoc' },
    },
  },
});
