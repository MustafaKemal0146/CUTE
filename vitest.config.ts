/**
 * ╔═══════════════════════════════════════════════════════════════════════════════╗
 * ║  C.U.T.E - Council-based Unified Thinking Engine                              ║
 * ║  Vitest Configuration                                                         ║
 * ║  Created by: Mustafa Kemal Çıngıl                                            ║
 * ╚═══════════════════════════════════════════════════════════════════════════════╝
 */

import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['src/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov', 'html'],
      exclude: ['src/__tests__/**', 'src/index.ts'],
    },
    testTimeout: 60000,
  },
});
