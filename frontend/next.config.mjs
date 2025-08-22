/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  async rewrites() {
    return [
      {
        source: '/api/backend/:path*',
        destination: 'https://meshless-backend.onrender.com/api/:path*',
      },
      {
        source: '/api/ml/:path*',
        destination: 'https://meshchain-production.up.railway.app/:path*',
      },
    ]
  },
}

export default nextConfig
