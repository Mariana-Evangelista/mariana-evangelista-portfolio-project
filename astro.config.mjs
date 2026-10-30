// @ts-check
import { defineConfig } from 'astro/config';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';

import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

const require = createRequire(import.meta.url);
// Worktrees may hoist dependencies to the parent repository's node_modules.
// Allow Vite to serve the directory that actually contains them in development.
const hoistedNodeModules = resolve(
  dirname(require.resolve('@astrojs/react')),
  '../../..'
);

// https://astro.build/config
export default defineConfig({
  // The portfolio is fully prerendered: this keeps the emitted HTML at
  // `dist/index.html` (instead of the adapter-specific `dist/client/` layout)
  // and ships zero server runtime.
  output: 'static',

  integrations: [react()],

  vite: {
    plugins: [tailwindcss()],
    server: {
      fs: {
        allow: ['.', hoistedNodeModules],
      },
    },
  },
});
