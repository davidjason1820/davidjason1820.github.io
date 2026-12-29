const path = require("path");

const isProjectPage = process.env.GITHUB_PAGES_PROJECT === "true";
const assetBasePath = isProjectPage ? "/minimalist-portfolio-template" : "";

module.exports = {
  output: "export",
  trailingSlash: true,
  ...(isProjectPage ? { basePath: assetBasePath } : {}),
  env: {
    NEXT_PUBLIC_ASSET_BASE_PATH: assetBasePath,
  },
  images: {
    unoptimized: true,
    remotePatterns: [
      { protocol: "https", hostname: "assets.aceternity.com" },
      { protocol: "https", hostname: "pbs.twimg.com" },
      { protocol: "https", hostname: "api.microlink.io" },
    ],
  },
  outputFileTracingRoot: path.join(__dirname),
};
