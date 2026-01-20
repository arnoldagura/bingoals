import type { Metadata, Viewport } from "next";
import { Playfair_Display, DM_Sans } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { Providers } from "@/components/providers";
import "./globals.css";

const playfair = Playfair_Display({
  variable: "--font-display",
  subsets: ["latin"],
  display: "swap",
});

const dmSans = DM_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Goal Bingo | Track Your Annual Goals",
  description:
    "A gamified annual goal-tracking app with a beautiful Bingo grid interface. Transform your goals into visual memories.",
  keywords: ["goals", "tracker", "bingo", "annual goals", "vision board", "productivity"],
  authors: [{ name: "Goal Bingo" }],
  openGraph: {
    title: "Goal Bingo | Track Your Annual Goals",
    description: "Transform your goals into visual memories with this gamified tracker.",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#1a1814",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${playfair.variable} ${dmSans.variable} antialiased`}>
        <Providers>
          {children}
          <Toaster richColors position="bottom-center" />
        </Providers>
      </body>
    </html>
  );
}
