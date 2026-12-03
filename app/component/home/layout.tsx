
import type { Metadata } from "next";
import { Inter, Space_Mono } from "next/font/google";
import "./globals.css";
import GlobalCursor from "../home/GlobalCursor";

const sans = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

const mono = Space_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "DW — Digital marketing that’s unskippable",
  description:
    "Performance marketing agency: SEO, paid media, social and content.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${sans.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <body className="bg-[#07050d] font-[family-name:var(--font-sans)] antialiased [@media(pointer:fine)]:[&_*]:cursor-none">
        {children}
        <GlobalCursor />
      </body>
    </html>
  );
}
