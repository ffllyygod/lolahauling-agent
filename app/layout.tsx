import type { Metadata, Viewport } from "next";
import { Barlow, Barlow_Condensed } from "next/font/google";
import { company } from "@/config/company";
import "./globals.css";

const body = Barlow({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-body" });
const heading = Barlow_Condensed({ subsets: ["latin"], weight: ["600", "700"], variable: "--font-heading" });

export const metadata: Metadata = {
  title: company.isDemo ? `Quote request demo for ${company.name}` : `Get a free quote | ${company.name}`,
  robots: company.isDemo ? { index: false, follow: false } : undefined,
};
export const viewport: Viewport = { themeColor: "#17211b" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${body.variable} ${heading.variable}`}>
      <body>
        {company.isDemo && (
          <p className="demo-banner">
            Demo built for {company.name}. Not their official site, so please use made-up details. <a href={company.officialSite}>Visit the real site</a>
          </p>
        )}
        {children}
      </body>
    </html>
  );
}
