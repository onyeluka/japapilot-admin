import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { NextConfig } from 'next';

const here = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // The Expo app has its own package-lock.json at the repository root. Pin the
  // workspace root so Turbopack does not walk up to C:\Users.
  turbopack: { root: here },
};

export default nextConfig;
