import path from "node:path";
import type { NextConfig } from "next";
import { withSerwist } from "@serwist/turbopack";
import createNextIntlPlugin from "next-intl/plugin";

const nextConfig: NextConfig = {
  // Emits .next/standalone: a minimal server.js plus only the node_modules it
  // loads, so the Docker image carries ~40 MB of app instead of ~650 MB.
  // Ignored by `pnpm dev`, and Vercel builds its own way regardless.
  output: "standalone",
  turbopack: {
    root: path.join(__dirname),
  },
};

const withNextIntl = createNextIntlPlugin();

// withSerwist wires the service worker route; withNextIntl wires the message
// loader. Neither touches the other's config, so the order is arbitrary.
export default withSerwist(withNextIntl(nextConfig));
