import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow loading dev resources (HMR + JS chunks) when the app is opened from a
  // LAN address instead of localhost. Without this, Next.js blocks the client
  // JavaScript, so pages render but nothing is interactive.
  allowedDevOrigins: ["192.168.50.253", "192.168.50.45", "192.168.50.*"],
};

export default nextConfig;
