/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverComponentsExternalPackages: ["pdf-parse", "formidable", "chromadb"],
  },
  api: {
    bodyParser: false,
  },
};

module.exports = nextConfig;
