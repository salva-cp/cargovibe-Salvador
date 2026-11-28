import { defineConfig } from 'vitest/config';

// One test run for the whole repository. Tests live in a test/ folder next
// to the src/ folder of the package they cover.
export default defineConfig({
  test: {
    include: ['packages/*/test/**/*.test.ts', 'apps/*/test/**/*.test.ts'],
  },
});
