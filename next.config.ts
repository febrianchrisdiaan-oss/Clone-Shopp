// next.config.ts (atau next.config.js)
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      bodySizeLimit: '10mb', // Meningkatkan batas upload menjadi 10MB
    },
  },
};

export default nextConfig;