import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { alias: { '@': new URL('./src', import.meta.url).pathname } },
  test: {
    include: ['tests/securite/**/*.test.ts'],
    environment: 'node',
    env: {
      TEST_MODE: '1',
      TZ: 'UTC',
      PASSERELLE_TIMEOUT_MS: '200',
      JWT_SECRET: 'secret-de-test-tres-long-0123456789abcdef',
    },
    testTimeout: 10_000,
    testNamePattern: '^(?!.*ANO-).*$|^$',
  },
});
