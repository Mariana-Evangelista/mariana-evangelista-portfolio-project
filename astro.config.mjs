// @ts-check
import { defineConfig } from 'astro/config';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';

import node from '@astrojs/node';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

const require = createRequire(import.meta.url);

const hoistedNodeModules = resolve(
  dirname(require.resolve('@astrojs/react')),
  '../../..'
);

export default defineConfig({

  output: 'server',

  adapter: node({ mode: 'standalone' }),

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
