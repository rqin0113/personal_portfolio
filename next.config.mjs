/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // stamped at build time, shown in the footer as "Last updated <Month Year>"
  env: {
    NEXT_PUBLIC_LAST_UPDATED: new Date().toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
      timeZone: "America/Toronto",
    }),
  },
};

export default nextConfig;
