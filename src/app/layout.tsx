import type { Metadata } from 'next';
import './globals.css';
import AppLayout from '@/components/layout/AppLayout';

export const metadata: Metadata = {
  title: 'SIPERIZIN BAPENDA Provinsi Lampung',
  description: 'Sistem Informasi Pengelolaan Perizinan Internal & Persetujuan Berjenjang BAPENDA Lampung',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body className="antialiased bg-slate-50 min-h-screen text-slate-900">
        <AppLayout>{children}</AppLayout>
      </body>
    </html>
  );
}

