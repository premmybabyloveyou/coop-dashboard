import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // ให้ Next ถือโฟลเดอร์นี้เป็น root เสมอ แม้มี lockfile อยู่ในโฟลเดอร์แม่
  turbopack: { root: import.meta.dirname },
};

export default nextConfig;
