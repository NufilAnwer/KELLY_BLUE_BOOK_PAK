import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

export const viewport: Viewport = {
  themeColor: '#ffffff',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export const metadata: Metadata = {
  title: 'PakValuate Pro | Down to the exact panel.',
  description:
    'Apple-inspired data-driven vehicle valuation platform for the Pakistani market with certified 15-panel body condition inspection, TreeSHAP attributions, and live PakWheels & OLX comparable market data.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`scroll-smooth ${inter.variable}`}>
      <body className="bg-[#fbfbfd] text-[#1d1d1f] antialiased selection:bg-[#0071e3] selection:text-white font-sans min-h-screen">
        {children}
      </body>
    </html>
  );
}
