import type { MetadataRoute } from "next";

/**
 * Web app manifest — what the browser reads when someone installs the app.
 *
 * Lives at the `app` root, NOT inside `[locale]`: the manifest is one document
 * for the whole origin, and the file convention only resolves here. It is served
 * at /manifest.webmanifest, which the next-intl proxy already skips (its matcher
 * excludes any path containing a dot).
 *
 * Copy is Thai because that is the default locale; a manifest cannot vary by
 * request without becoming a dynamic route, which is not worth it for a name.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ห่วงเจ้า — คัดกรองวัณโรค",
    short_name: "ห่วงเจ้า",
    description: "แบบประเมินความเสี่ยงวัณโรคเบื้องต้น และติดตามผลกับโรงพยาบาล",
    start_url: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#ecfbff", // --bg1, so the splash matches the app shell
    theme_color: "#20777c", // --btn1
    categories: ["health", "medical"],
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      // Android crops adaptive icons to its own shape; this one carries the
      // extra safe-area padding so the glyph survives the crop.
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
