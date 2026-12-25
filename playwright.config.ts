import { existsSync } from "node:fs"
import { homedir } from "node:os"
import { join } from "node:path"
import { defineConfig, devices } from "@playwright/test"

const cachedChrome = join(
  homedir(),
  ".cache",
  "ms-playwright",
  "chromium-1259",
  "chrome-linux64",
  "chrome"
)

const executablePath = existsSync(cachedChrome) ? cachedChrome : undefined

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: "list",
  outputDir: "test-results",
  use: {
    baseURL: "http://127.0.0.1:4329",
    trace: "off",
    launchOptions: {
      ...(executablePath ? { executablePath } : {}),
    },
  },
  projects: [
    {
      name: "mobile-360",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 360, height: 800 },
        hasTouch: true,
        isMobile: true,
      },
    },
    {
      name: "desktop-1280",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1280, height: 800 },
      },
    },
  ],
  webServer: {
    command: "bunx astro preview --host 127.0.0.1 --port 4329 --ignore-lock",
    url: "http://127.0.0.1:4329",
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
})
