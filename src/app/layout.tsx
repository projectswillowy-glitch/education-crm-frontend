import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import { APP_CONFIG } from '@/config/app';
import { Toaster } from 'sonner';

const fontSans = localFont({
  src: './fonts/PlusJakartaSans-Variable.ttf',
  variable: '--font-jakarta-sans',
  weight: '200 800',
  style: 'normal',
  display: 'swap',
});

export const viewport: Viewport = {
  themeColor: '#f5f6f8',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export const metadata: Metadata = {
  title: {
    default: APP_CONFIG.name,
    template: `%s | ${APP_CONFIG.name}`,
  },
  description: APP_CONFIG.description,
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
    ],
    shortcut: '/favicon.svg',
    apple: '/favicon.svg',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={fontSans.variable}>
      <body className="font-sans antialiased">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
