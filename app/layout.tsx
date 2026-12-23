/**
 * @file layout.tsx
 * @description layout component/module for YYC3 Customer Care Center
 * @module app.layout
 * @author YYC³ Team
 * @version 1.0.0
 * @created 2026-01-23
 * @updated 2026-01-23
 * @copyright Copyright (c) 2026 YYC³
 * @license MIT
 */

import type React from 'react';
import type { Metadata, Viewport } from 'next';
import { ResponsiveLayoutProvider, ResponsiveLayout } from '@/components/layout/responsive-layout';
import { ThemeProvider } from '@/components/theme-provider';
import { SystemBootstrap } from '@/components/system-bootstrap';
import './globals.css';

const themeInitScript = `(function(){try{var t=localStorage.getItem('yyc3-theme');var d=t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('dark',d);}catch(e){}})();`;

export const metadata: Metadata = {
  metadataBase: new URL('http://localhost:3201'),
  title: '言语云企业管理系统',
  description: 'Created with 言语云',
  generator: 'v0.dev',
  openGraph: {
    images: ['/yyc3-icons/android/mipmap-xxxhdpi/ic_launcher.png'],
  },
  twitter: {
    card: 'summary_large_image',
    images: ['/yyc3-icons/android/mipmap-xxxhdpi/ic_launcher.png'],
    creator: '言语云',
  },
  icons: {
    icon: '/favicon.ico',
    apple: '/apple-touch-icon.png',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="antialiased" suppressHydrationWarning>
        <ThemeProvider defaultTheme="system" enableSystem>
          <SystemBootstrap />
          <ResponsiveLayoutProvider>
            <ResponsiveLayout>{children}</ResponsiveLayout>
          </ResponsiveLayoutProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
