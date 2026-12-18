/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Standalone is for Docker; Vercel uses its own Next.js output.
  ...(process.env.DOCKER ? { output: "standalone" } : {}),
};

export default nextConfig;
