import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Lato } from 'next/font/google';
import './globals.css';

const lato = Lato({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-lato',
});

export const metadata: Metadata = {
  title: 'AI Visibility Tracker',
};

export default function RootLayout(props: { children: ReactNode }) {
  return (
    <html lang="en" className={lato.variable}>
      <body className="font-sans antialiased">{props.children}</body>
    </html>
  );
}
