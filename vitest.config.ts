import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const fromRoot = (path: string) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      '@adhd-access/core': fromRoot('./packages/core/src/index.ts'),
      '@adhd-access/dom': fromRoot('./packages/dom/src/index.ts'),
      '@adhd-access/focus': fromRoot('./packages/focus/src/index.ts'),
      '@adhd-access/toolkit': fromRoot('./packages/toolkit/src/index.ts')
    }
  },
  test: {
    environment: 'node',
    include: ['packages/*/test/**/*.test.ts']
  }
});
