/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    testTimeout: 60000,
    // Avoid native keytar/libsecret hangs on headless Linux (no D-Bus secret service).
    // Matches integration-tests/globalSetup.ts.
    env: {
      GEMINI_FORCE_FILE_STORAGE: 'true',
    },
  },
});
