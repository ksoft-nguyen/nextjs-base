import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  async redirects() {
    return [
      {
        source: '/',
        destination: '/dashboard',
        permanent: true, // Đặt false nếu muốn redirect tạm thời
      },
    ];
  },
};

export default nextConfig;
