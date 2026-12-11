/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  basePath: "/opt-market",
  images: {
    loader: "custom",
    loaderFile: "./app/imageLoader.js",
    deviceSizes: [400, 700],
    imageSizes: [64, 128],
  },
};

export default nextConfig;
