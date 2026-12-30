import "@/styles/globals.css";
import { Metadata, Viewport } from "next";
import clsx from "clsx";
import { siteConfig } from "@/config/site";
import { Providers } from "./providers";
import LogoIcon from "@/components/logo-icon";
import whoami from "@/lib/user/whoami";
import { Ubuntu, Ubuntu_Sans } from "next/font/google";

const ubuntu = Ubuntu({
  subsets: ['latin'],
  weight: ['300', '400', '500', '700'],
  variable: '--font-ubuntu',
  display: 'swap',
  fallback: ['system-ui', 'arial']
});

const ubuntuSans = Ubuntu_Sans({
  subsets: ['latin'],
  weight: ['100', '200', '300', '400', '500', '600', '700', '800'],
  variable: '--font-ubuntu-sans',
  display: 'swap',
  fallback: ['system-ui', 'arial'],
  adjustFontFallback: false
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.name,
    template: `%s - ${siteConfig.name}`,
  },
  description: siteConfig.description,
  openGraph: {
    type: "website",
    siteName: siteConfig.name,
    locale: "lv_LV",
    description: siteConfig.description,
    images: [siteConfig.linkPreview],
  },
};

export const viewport: Viewport = {
  themeColor: [
    // { media: "(prefers-color-scheme: light)", color: "white" },
    // { media: "(prefers-color-scheme: dark)", color: "black" },
  ],
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {

  const res = await whoami();
  const user = res.data;

  return (
    <html suppressHydrationWarning lang="lv" className={`${ubuntu.variable} ${ubuntuSans.variable}`} style={{ backgroundColor: "var(--bg-color)", fontFamily: "var(--font-ubuntu-sans), var(--font-ubuntu), sans-serif", fontSize: "1.1rem" }}>
      <head>
        <link rel="describedby" type="text/plain" href="/llms.txt" />
      </head>
      
      <body
        suppressHydrationWarning
        className={clsx(
          "min-h-screen antialiased",
        )}
      >
        <Providers
          logo={<LogoIcon />}
          propsUser={user}
          themeProps={{
            attribute: "class",
            defaultTheme: "light",
            forcedTheme: "light",
            children: children,
          }}
        >
          {children}
        </Providers>
      </body>
    </html>
  );
}
