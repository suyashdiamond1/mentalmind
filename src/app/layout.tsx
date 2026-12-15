import type { Metadata, Viewport } from 'next';
import '../styles/index.css';
import { AuthProvider } from '@/contexts/AuthContext';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#faf9f3',
};

const title = 'MentalMind | Mental wellbeing for students';
const description =
  'Talk things through in a temporary AI chat, check in with your mood and explore wellbeing resources for student life.';
export const metadata: Metadata = {
  metadataBase: new URL('https://mentalmind.in'),
  title,
  description,
  authors: [{ name: 'MentalMind Foundation' }],
  openGraph: { title, description, type: 'website', siteName: 'MentalMind', locale: 'en_IN' },
  twitter: { card: 'summary', title, description },
  icons: { icon: '/images/imprint.svg', apple: '/assets/images/logo.png' },
  manifest: '/manifest.json',
};

const organization = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'MentalMind Foundation',
  url: 'https://mentalmind.in',
  logo: 'https://mentalmind.in/images/imprint.svg',
  description,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link
          rel="preload"
          href="/fonts/dm-sans/dm-sans-latin-standard-normal.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="/fonts/fraunces/fraunces-latin-standard-normal.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organization) }}
        />
      </head>
      <body className="flex min-h-screen flex-col">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
