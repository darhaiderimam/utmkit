import type { Metadata } from "next";
import { IBM_Plex_Mono, Outfit } from "next/font/google";
import { SiteHeader } from "@/components/SiteHeader";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-outfit",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "UTMKit — UTM builder & CSV hygiene auditor",
  description:
    "UTMKit — canonical UTM link builder and Meta/Google Ads CSV hygiene auditor for performance marketing ops.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${outfit.variable} ${ibmPlexMono.variable}`}>
      <body>
        <div className="page-shell">
          <SiteHeader />
          <main>{children}</main>
          <footer className="site-footer">
            <p>
              UTMKit · performance marketing ops ·{" "}
              <a href="https://github.com/darhaiderimam/utmkit">
                darhaiderimam
              </a>{" "}
              · MIT
            </p>
          </footer>
        </div>
      </body>
    </html>
  );
}
