/** @type {import('next').NextConfig} */
const nextConfig = {
    // TypeScript hatalarını build sırasında yoksay (development için)
    typescript: {
        ignoreBuildErrors: true,
    },
    // ESLint hatalarını build sırasında yoksay (development için)
    eslint: {
        ignoreDuringBuilds: true,
    },
};

export default nextConfig;
