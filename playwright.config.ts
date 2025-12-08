import { defineConfig, devices } from "@playwright/test";
import { config } from "dotenv";
import path from "path";

// Load environment variables from .env.local
config({ path: path.resolve(process.cwd(), ".env.local") });

export default defineConfig({
  testDir: "./e2e",
  // IMPORTANT: fullyParallel must be false because Convex Auth uses refresh token rotation.
  // When multiple workers load the same storage state, the first to use the refresh token
  // invalidates it for all other workers, causing auth failures.
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  // Retries help with SSR race conditions and flaky network requests
  retries: process.env.CI ? 2 : 1,
  // Single worker to prevent refresh token rotation conflicts across test files
  workers: 1,
  reporter: [["html", { open: "never" }], ["list"]],
  // Increase timeout for SSR apps
  timeout: 60000,
  expect: {
    timeout: 10000,
  },

  // Global setup to ensure server is fully ready
  globalSetup: "./e2e/global-setup.ts",

  use: {
    baseURL: "http://localhost:3000",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    video: "on-first-retry",
  },

  projects: [
    // Setup project for authentication
    {
      name: "setup",
      testMatch: /.*\.setup\.ts/,
    },
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        storageState: "e2e/.auth/user.json",
      },
      dependencies: ["setup"],
    },
  ],

  // Run local dev server before tests (if not already running)
  webServer: {
    command: "bun run dev",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
    timeout: 120000,
    // Wait for Vite to print "ready" message indicating full initialization
    stdout: "pipe",
  },
});
