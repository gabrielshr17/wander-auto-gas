import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { defineConfig, devices } from "@playwright/test";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const SITE_URL = pathToFileURL(path.join(ROOT, "dist", "site", "index.html")).href;

export default defineConfig({
  testDir: "./e2e",
  use: {
    baseURL: SITE_URL,
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
      },
    },
  ],
});
