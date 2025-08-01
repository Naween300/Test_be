import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { ThemeProvider } from '@/components/theme';
import { AuthProvider } from '@/lib/auth';
import { TemplateProvider } from '@/contexts/TemplateContext';
import { Toaster } from '@/components/ui/toaster';
import { Toaster as SonnerToaster } from 'sonner';
import { config } from '@/lib/config';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: `${config.app.name} - ${config.app.description}`,
  description: 'Transform your business presence with intelligent content generation, competitive insights, and data-driven strategies.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className} suppressHydrationWarning>
        <ThemeProvider>
          <AuthProvider>
            <TemplateProvider>
              {children}
              <Toaster />
              <SonnerToaster />
            </TemplateProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
