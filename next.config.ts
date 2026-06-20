import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // Redirect URL lama /komik/[slug]/[chapter] → /[slug]/[chapter]
      {
        source: "/komik/:slug/:chapter",
        destination: "/:slug/:chapter",
        permanent: true,
      },
      // Redirect URL lama /komik/[slug] → /[slug]
      {
        source: "/komik/:slug",
        destination: "/:slug",
        permanent: true,
      },
    ]
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },
}

export default nextConfig
