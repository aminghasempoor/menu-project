import { defineConfig } from "@playwright/test";

const API = "http://localhost:4010/api";

export default defineConfig({
    testDir: "./e2e",
    use: { baseURL: "http://localhost:3111", channel: process.env.CI ? undefined : "chrome" },
    webServer: [
        { command: "node e2e/mock-api.mjs", port: 4010, reuseExistingServer: !process.env.CI },
        {
            // NEXT_PUBLIC_API_URL is inlined at build time, so build with the mock URL
            command: "pnpm build && pnpm start -p 3111",
            env: { NEXT_PUBLIC_API_URL: API },
            port: 3111,
            timeout: 300_000,
            reuseExistingServer: !process.env.CI,
        },
    ],
});
