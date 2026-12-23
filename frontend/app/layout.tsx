import type { Metadata, Viewport } from "next";
import "./globals.css";
import Shell from "./components/Shell";
import { LanguageProvider } from "./components/LanguageProvider";

export const metadata: Metadata = {
  title: {
    default: "CryptoNova | Crypto Learning & Trading",
    template: "%s | CryptoNova",
  },
  description:
    "Explore cryptocurrency markets, learn technical analysis and practice trading in a simulated environment with CryptoNova.",
  applicationName: "CryptoNova",
  keywords: [
    "CryptoNova",
    "Cryptocurrency",
    "Crypto Education",
    "Trading Simulator",
    "Technical Analysis",
    "Bitcoin",
    "Ethereum",
  ],
  authors: [{ name: "CryptoNova" }],
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#080f19",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-[#080f19] text-white antialiased">
        <LanguageProvider>
          <Shell>{children}</Shell>
        </LanguageProvider>
      </body>
    </html>
  );
}
