/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    unoptimized: true,
  },
  webpack: (config, { isServer }) => {
    // WebTorrent has native dependencies that don't work well with SSR
    if (isServer) {
      config.externals.push('webtorrent')
    }
    return config
  },
}

module.exports = nextConfig
