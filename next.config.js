/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  webpack: (config) => {
    // Import the prompt-library .md files as raw strings.
    // They are bundled at build time, so the prompts ship with the app
    // identically in `next dev` and on Vercel — no runtime file lookups.
    config.module.rules.push({
      test: /\.md$/,
      type: "asset/source",
    });
    return config;
  },
};

module.exports = nextConfig;
