import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'QR Analytics',
  description: 'Premium QR Code Generator and Analytics',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <main className="container">{children}</main>
      </body>
    </html>
  );
}
