import type { Metadata } from "next";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const minecraftFont = localFont({
  src: "../../public/fonts/minecraft.woff2",
  variable: "--font-minecraft",
});

export const metadata: Metadata = {
  title: "Minecraft Conexo",
  description:
    "A daily Minecraft puzzle game. Find the 4 hidden groups of 4 items that share a common theme.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={minecraftFont.variable}>
      <body className="min-h-full flex flex-col pb-8">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
