import type { Metadata } from 'next';
import localFont from 'next/font/local';
import './globals.css';

const archivo = localFont({
  src: [
    { path: './fonts/Archivo-Regular.ttf', weight: '400', style: 'normal' },
    { path: './fonts/Archivo-Medium.ttf', weight: '500', style: 'normal' },
    { path: './fonts/Archivo-Bold.ttf', weight: '700', style: 'normal' },
    { path: './fonts/Archivo-Black.ttf', weight: '900', style: 'normal' },
  ],
  variable: '--font-archivo',
  display: 'swap',
  fallback: ['system-ui', 'Segoe UI', 'sans-serif'],
});

export const metadata: Metadata = {
  title: {
    default: 'JapaPilot Content Admin',
    template: '%s · JapaPilot Admin',
  },
  description:
    'Review, approve and publish the JapaPilot country, route, fee, school, link and roadmap catalogues.',
  robots: { index: false, follow: false },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${archivo.variable} min-h-dvh font-sans`}>
        {children}
      </body>
    </html>
  );
}
