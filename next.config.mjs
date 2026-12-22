/** @type {import('next').NextConfig} */
const nextConfig = {
  // The division hider reads divisions/*.json at request time (agent_sdk
  // 1.29.0): ship the folder with every server function.
  outputFileTracingIncludes: { "/*": ["./divisions/**/*"] },
  // A corporate site with no backend (Ray 2026-12-22): whatever a server's
  // environment holds, no page of this site asks a hub for anything.
  env: {
    ROKCT_BASE_URL: "",
    NEXT_PUBLIC_ROKCT_BASE_URL: "",
    NEXT_PUBLIC_FRAPPE_URL: "",
    ROKCT_CONTROL_BASE_URL: "",
    NEXT_PUBLIC_ROKCT_CONTROL_BASE_URL: "",
    ROKCT_STATUS_SOURCE: "off",
  },
  typescript: {
    ignoreBuildErrors: true,
  },

  async rewrites() {
    return [
      {
        source: "/favicon.ico",
        destination: "/images/logo.svg",
      },
    ];
  },
};

export default nextConfig;
