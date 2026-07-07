/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  devIndicators: false,
  sassOptions: {
    // Allow `@use "variables"` style imports from anywhere without long paths.
    includePaths: ["./styles"],
  },
};

export default nextConfig;
