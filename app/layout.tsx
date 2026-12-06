// app/layout.tsx
import type { Metadata, Viewport } from 'next';
import { Suspense } from 'react';
import './globals.css';
import { CartProvider } from '@/context/CartContext';
import { LanguageProvider } from '@/context/LanguageContext';
import { WishlistProvider } from '@/context/WishlistContext';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { CartDrawer } from '@/components/cart/CartDrawer';
import { LeftCategorySidebar } from '@/components/common/LeftCategorySidebar';
import { WhatsAppButton } from '@/components/common/WhatsAppButton';
import { SITE_URL } from '@/lib/site';

const SITE_TITLE = 'LUMIÈRE | Natural Cosmetics';
const SITE_DESCRIPTION = 'Natural, science-backed cosmetics and skincare for radiant skin.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  openGraph: {
    type: 'website',
    siteName: 'LUMIÈRE',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    locale: 'en_ET',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#10251D',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className="scroll-smooth">
      {/* suppressHydrationWarning: browser extensions (e.g. ColorZilla) add attributes to <body> */}
      <body
        suppressHydrationWarning
        className="flex min-h-screen flex-col bg-[#F8F2E9] font-sans text-[#18352B] antialiased"
      >
        {/* Keyboard users: first Tab press reveals this link */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-100 focus:rounded-full focus:bg-rose-500 focus:px-5 focus:py-3 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
        >
          Skip to main content
        </a>

        <LanguageProvider>
          <CartProvider>
            <WishlistProvider>
              {/* The Navbar reads the current path, so it sits in Suspense. The fallback matches its look. */}
              <Suspense
                fallback={<div aria-hidden="true" className="h-20 border-b border-white/10 bg-neutral-950" />}
              >
                <Navbar />
              </Suspense>

              <LeftCategorySidebar />

              <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
                {children}
              </main>

              <Footer />
              <CartDrawer />
              <Suspense fallback={null}>
                <WhatsAppButton />
              </Suspense>
            </WishlistProvider>
          </CartProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}