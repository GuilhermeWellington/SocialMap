import type { Metadata } from 'next';
import '../styles/globals.css';
import QueryProvider from '@/lib/query-provider';
import { ToastProvider } from '@/components/toast';

export const metadata: Metadata = {
  title: 'BGT - Painel Administrativo',
  description: 'Plataforma de Bares, Gastronomia e Turismo',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <QueryProvider>
          <ToastProvider>{children}</ToastProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
