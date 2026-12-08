import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  output: "standalone",
  skipTrailingSlashRedirect: true,
  experimental: {
    globalNotFound: true,
    agentUpgrade: "security",
  },
  async redirects() {
    return [
      { source: "/biere/drunken-sailor.html", destination: "/drunken-sailor", statusCode: 301 },
      { source: "/index.php", destination: "/", statusCode: 301 },
    ];
  },
};

export default withNextIntl(nextConfig);
