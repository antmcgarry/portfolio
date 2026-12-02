import { type NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{
      source: "/:path*",
      headers: [
        { key: "X-Frame-Options", value: "DENY" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      ],
    }, {
      source: "/api/resume",
      headers: [{ key: "X-Robots-Tag", value: "noindex" }],
    }, {
      source: "/documents/anthony-mcgarry-cv.pdf",
      headers: [{ key: "X-Robots-Tag", value: "noindex" }],
    }];
  },
};

export default nextConfig;
