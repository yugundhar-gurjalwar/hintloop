import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // bcrypt is slow on purpose, so slower machines need more than the default 5 seconds.
    testTimeout: 20_000,
  },
});
