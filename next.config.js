const path = require("path");

const isProjectPage = process.env.GITHUB_PAGES_PROJECT === "true";

module.exports = {
  output: "export",
  ...(isProjectPage ? { basePath: "/minimalist-portfolio-template" } : {}),
  images: {
    unoptimized: true,
    remotePatterns: [
      { protocol: "https", hostname: "assets.aceternity.com" },
      { protocol: "https", hostname: "pbs.twimg.com" },
      { protocol: "https", hostname: "api.microlink.io" }
    ]
  },
  outputFileTracingRoot: path.join(__dirname)
};
