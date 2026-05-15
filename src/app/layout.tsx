import type { Metadata, Viewport } from 'next';
import { Poppins } from 'next/font/google';
import { AuthProvider } from '@/contexts/AuthContext';
import './globals.css';

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-poppins',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  title: 'Mesaja | WhatsApp AI Asistan',
  description: 'Yapay zeka destekli WhatsApp asistanı ile müşteri sorularını otomatik yanıtlayın. E-ticaret işletmeleri için tasarlandı.',
  keywords: ['whatsapp', 'ai', 'chatbot', 'müşteri hizmetleri', 'otomasyon', 'e-ticaret'],
  authors: [{ name: 'Mesaja' }],
  openGraph: {
    title: 'Mesaja | WhatsApp AI Asistan',
    description: 'Yapay zeka destekli WhatsApp asistanı ile 7/24 müşteri desteği',
    type: 'website',
    locale: 'tr_TR',
  },
  robots: 'index, follow',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" className={`${poppins.variable} dark`}>
      <body className={`${poppins.className} antialiased`}>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
