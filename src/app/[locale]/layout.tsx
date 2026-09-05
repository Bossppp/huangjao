import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import localFont from "next/font/local";
import { routing } from "@/i18n/routing";
import { ApiProvider } from "@/lib/api/provider";
import { SerwistProvider } from "@/components/shared/serwist-provider";
import { Toaster } from "@/components/shadcn/sonner";
import "./globals.css";

// One variable file covers every weight the UI asks for.
const unbounded = localFont({
  src: "../../fonts/Unbounded.woff2",
  weight: "200 900",
  variable: "--font-en",
  display: "swap",
});

// Prompt ships no variable file, so only the four weights the app actually
// uses are loaded. Nothing here is italic, so those faces are left out too.
const prompt = localFont({
  src: [
    { path: "../../fonts/Prompt-Regular.woff2", weight: "400", style: "normal" },
    { path: "../../fonts/Prompt-Medium.woff2", weight: "500", style: "normal" },
    { path: "../../fonts/Prompt-SemiBold.woff2", weight: "600", style: "normal" },
    { path: "../../fonts/Prompt-Bold.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-th",
  display: "swap",
});

export const metadata: Metadata = {
  title: "huangjao",
  description: "TB screening and health assessment",
  // Tells iOS to run the installed app chrome-less, like display:standalone
  // does for Android — Safari ignores the manifest for this.
  appleWebApp: { capable: true, title: "ห่วงเจ้า", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#20777c",
  width: "device-width",
  initialScale: 1,
  // Lets the page paint under the notch/home indicator so the
  // env(safe-area-inset-*) padding on the bottom navs actually has room to work.
  viewportFit: "cover",
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  return (
    <html lang={locale} className={`${unbounded.variable} ${prompt.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <NextIntlClientProvider>
          {/* Off in development: the worker caches /_next/static with CacheFirst,
              which is correct for content-hashed production assets but poison in
              dev, where Turbopack rebuilds chunks constantly — a stale cache hit
              then fails as a ChunkLoadError. */}
          <SerwistProvider swUrl="/serwist/sw.js" disable={process.env.NODE_ENV !== "production"}>
            <ApiProvider>{children}</ApiProvider>
          </SerwistProvider>
          <Toaster richColors position="top-center" />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
