/** @type {import('next').NextConfig} */
const nextConfig = {
  // Removed 'output: export' to enable middleware
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: { 
    unoptimized: true 
  },
  // Enable experimental features if needed
  experimental: {
    serverComponentsExternalPackages: [],
  },
};

module.exports = nextConfig;
