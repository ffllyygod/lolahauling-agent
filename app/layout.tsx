import type { Metadata, Viewport } from "next";
import { Inter, Montserrat } from "next/font/google";
import { company } from "@/config/company";
import "./globals.css";

const body = Inter({ subsets: ["latin"], variable: "--font-body" });
const heading = Montserrat({ subsets: ["latin"], variable: "--font-heading" });

export const metadata: Metadata = {
  title: company.isDemo ? `Website demo for ${company.name}` : `Junk removal in ${company.city} | ${company.name}`,
  robots: company.isDemo ? { index: false, follow: false } : undefined,
};
export const viewport: Viewport = { themeColor: "#000000" };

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
