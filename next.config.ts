import path from "node:path";
import type { NextConfig } from "next";
import { withSerwist } from "@serwist/turbopack";
import createNextIntlPlugin from "next-intl/plugin";

const nextConfig: NextConfig = {
  turbopack: {
    root: path.join(__dirname),
  },
};

const withNextIntl = createNextIntlPlugin();

// withSerwist wires the service worker route; withNextIntl wires the message
// loader. Neither touches the other's config, so the order is arbitrary.
export default withSerwist(withNextIntl(nextConfig));
