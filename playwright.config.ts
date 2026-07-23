import { defineConfig, devices } from "@playwright/test";

const localChrome = process.env.PLAYWRIGHT_CHROME_PATH;
const browser = localChrome
  ? { launchOptions: { executablePath: localChrome } }
  : { channel: "chrome" as const };

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [["list"]],
  use: {
    baseURL: "http://localhost:4173",
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
    ...browser,
  },
  webServer: {
    command: "npm run dev -- -p 4173",
    url: "http://localhost:4173",
    reuseExistingServer: true,
    timeout: 120_000,
  },
  projects: [
    {
      name: "desktop-chrome",
      use: { viewport: { width: 1440, height: 1000 } },
    },
    {
      name: "mobile-chrome",
      use: {
        ...devices["Pixel 7"],
        ...browser,
      },
    },
  ],
});
