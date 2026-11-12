import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'PakValuate Pro | Down to the exact panel.',
  description: 'Apple-inspired data-driven vehicle valuation platform for the Pakistani market with 15-panel body condition inspection.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark scroll-smooth">
      <body className="bg-black text-[#f5f5f7] antialiased selection:bg-[#0071e3] selection:text-white">
        {children}
      </body>
    </html>
  );
}

