import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

export const viewport: Viewport = {
  themeColor: '#000000',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export const metadata: Metadata = {
  title: 'PakValuate Pro | Down to the exact panel.',
  description:
    'Apple-inspired data-driven vehicle valuation platform for the Pakistani market with certified 15-panel body condition inspection, TreeSHAP attributions, and live PakWheels & OLX comparable market data.',
  keywords: [
    'Car valuation Pakistan',
    'PakWheels car prices',
    'OLX Pakistan cars',
    'Used car price predictor',
    'PakValuate Pro',
    'Used car inspection Pakistan',
  ],
  authors: [{ name: 'PakValuate Pro Team' }],
  openGraph: {
    title: 'PakValuate Pro — Precision Automotive Valuation',
    description:
      'Know the true value of your car in Pakistan down to the exact body panel with XGBoost machine learning.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`dark scroll-smooth ${inter.variable}`}>
      <body className="bg-black text-[#f5f5f7] antialiased selection:bg-[#0071e3] selection:text-white font-sans min-h-screen">
        {children}
      </body>
    </html>
  );
}
