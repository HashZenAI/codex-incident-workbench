import type { NextConfig } from "next";

const port = Number(process.env.BACKEND_PORT ?? 4310);
if (!Number.isInteger(port) || port < 1024 || port > 65535) {
  throw new Error("BACKEND_PORT must be an integer between 1024 and 65535");
}
const config: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `http://127.0.0.1:${port}/api/:path*`,
      },
    ];
  },
};
export default config;
