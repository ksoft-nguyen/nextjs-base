import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import '@/app/assets/css/index.css';
import AuthProvider from './SessionProvider';
import StoreProvider from './StoreProvider';
import WrapperLayout from './layout/WrapperLayout';
import { CartProvider } from './context/cartContext';
import { LoadingProvider } from './context';
import { Toaster } from 'react-hot-toast';
import { initializeServer } from '@/app/libs/init-server';
initializeServer();
const inter = Inter({
  subsets: ['latin'],
  weight: ['100', '300', '400', '500', '700', '900'],
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: {
    template: '%s | ',
    default: '',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang='en' suppressHydrationWarning>
      <body className={`${inter.variable} antialiased`}>
        <LoadingProvider>
          <StoreProvider>
            <AuthProvider>
              <CartProvider>
                <WrapperLayout>
                  {children}

                  <Toaster
                    position='top-center'
                    toastOptions={{
                      style: {
                        zIndex: 9999,
                        maxWidth: 400,
                      },
                    }}
                  />
                </WrapperLayout>
              </CartProvider>
            </AuthProvider>
          </StoreProvider>
        </LoadingProvider>
      </body>
    </html>
  );
}
