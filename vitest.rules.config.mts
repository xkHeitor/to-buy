import { defineConfig } from "vitest/config";

// Runs against the Firestore emulator: `pnpm test:rules`.
export default defineConfig({
  test: {
    environment: "node",
    include: ["firestore-tests/**/*.test.ts"],
    fileParallelism: false,
    testTimeout: 15000,
  },
});
