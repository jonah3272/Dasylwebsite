import { headers } from "next/headers";
import type { Metadata } from "next";
import "./globals.css";
import "./poster.css";
import "./showcase.css";
import "./studio.css";
import "./services.css";
import "./editions.css";
import "./press.css";
import "./duet.css";
import "./cinema.css";
import "./atelier.css";
import "./sales.css";
import { BriefProvider } from "./Brief";

export const metadata: Metadata = {
  icons: { icon: "/favicon.svg" },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const language =
    (await headers()).get("x-portfolio-language") === "es" ? "es" : "en";
  return (
    <html lang={language} suppressHydrationWarning>
      <head>
        <link
          rel="preload"
          href="/type/inter-tight.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="/type/dm-sans.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body>
        <BriefProvider>{children}</BriefProvider>
      </body>
    </html>
  );
}
