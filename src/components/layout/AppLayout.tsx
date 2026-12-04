'use client';

import React, { useState, useEffect } from 'react';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import { usePathname, useRouter } from 'next/navigation';
import { authFetch } from '@/lib/clientAuth';

export function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // If public pages like /login or /verifikasi/... don't show full dashboard layout
  const isPublicPage = pathname === '/login' || pathname.startsWith('/verifikasi');

  // Check auth
  useEffect(() => {
    async function loadUser() {
      try {
        const res = await authFetch('/api/auth/me');
        if (res.ok) {
          const json = await res.json();
          setCurrentUser(json.user);
        } else if (!isPublicPage) {
          router.push('/login');
        }
      } catch (err) {
        console.error('Failed loading user session:', err);
        if (!isPublicPage) {
          router.push('/login');
        }
      } finally {
        setLoading(false);
      }
    }
    loadUser();
  }, [pathname, isPublicPage]);

  if (isPublicPage) {
    return <main className="min-h-screen bg-slate-50">{children}</main>;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar
        currentUser={currentUser}
        onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
      />

      <div className="flex-1 flex">
        <Sidebar
          role={currentUser?.role || 'PEGAWAI'}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        <main className="flex-1 lg:pl-64 flex flex-col min-h-[calc(100vh-4rem)]">
          <div className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

export default AppLayout;
