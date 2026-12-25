import type { Metadata } from 'next';
import { Instrument_Serif, Outfit } from 'next/font/google';
import './globals.css';

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-outfit',
  display: 'swap',
});

const instrument = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  variable: '--font-instrument',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Lumina — AI Document Assistant',
  description: 'Ask questions across your documents. Answers stay tied to the passages they came from.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`dark h-full ${outfit.variable} ${instrument.variable}`}>
      <body className={`${outfit.className} h-full overflow-hidden`}>{children}</body>
    </html>
  );
}
