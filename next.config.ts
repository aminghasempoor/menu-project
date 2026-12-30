import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin();

/** @type {import("next").NextConfig} */
const nextConfig = {
    // Only the Docker image needs standalone; pm2 runs `next start`.
    output: process.env.DOCKER_BUILD ? "standalone" : undefined,
    logging: {
        fetches: {
            fullUrl: true,
        },
    },
    images: {
        remotePatterns: [
            {
                protocol: "https",
                hostname: "menulita.ir",
            },
            {
                protocol: "http",
                hostname: "addresscafe.ir",
            },
            {
                protocol: "http",
                hostname: "api.addresscafe.ir",
            },
            {
                protocol: "http",
                hostname: "37.152.179.23",
            },
        ],
    },
};

// @ts-ignore - no types for it
export default withNextIntl(nextConfig);
