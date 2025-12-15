import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Housing Market Intelligence | Real Estate Analytics Dashboard",
  description: "Free housing market analytics for investors and homebuyers. Compare metros, analyze affordability, and track price trends across 50+ US markets.",
  keywords: "housing market, real estate analytics, home prices, rent vs buy, housing dashboard",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${inter.variable} ${jetbrainsMono.variable} font-sans antialiased min-h-screen bg-slate-900`}
      >
        <Navbar />
        <main className="grid-pattern min-h-[calc(100vh-4rem)]">
          {children}
        </main>
      </body>
    </html>
  );
}
