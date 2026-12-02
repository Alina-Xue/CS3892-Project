import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Photos are data: URLs and the illustrations are already sized PNGs, so no image optimizer is needed.
  images: { unoptimized: true },
  // Same as the Figma Make setup: don't block a deploy on type-only errors.
  typescript: { ignoreBuildErrors: true },
}

export default nextConfig
