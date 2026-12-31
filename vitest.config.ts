import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['test/**/*.spec.ts'],
    globals: false,
    // Several specs build the site into their own output directories; running
    // the files one at a time keeps those builds from sharing Astro's
    // `.astro/` prerender cache at the same moment.
    fileParallelism: false,
  },
});
