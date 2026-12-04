'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { QuickRoleSwitcher } from './QuickRoleSwitcher';
import { NotificationBell } from './NotificationBell';
import { LogOut, User, Menu, Shield } from 'lucide-react';
import { removeStoredToken } from '@/lib/clientAuth';

interface NavbarProps {
  currentUser?: {
    id: string;
    username: string;
    role: string;
    roleName: string;
    employee?: {
      name: string;
      nip: string;
      position: string;
    };
  } | null;
  onToggleSidebar?: () => void;
}

export function Navbar({ currentUser, onToggleSidebar }: NavbarProps) {
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      removeStoredToken();
      window.location.href = '/login';
    } catch (err) {
      console.error(err);
      window.location.href = '/login';
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 shadow-sm shadow-slate-900/5 backdrop-blur-xl">
      <div className="flex items-center justify-between px-4 sm:px-6 h-16">
        {/* Left: Mobile Toggle & Brand Identity */}
        <div className="flex items-center gap-3">
          <button
            onClick={onToggleSidebar}
            className="lg:hidden p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg"
            aria-label="Toggle Navigation"
          >
            <Menu className="w-5 h-5" />
          </button>

          <Link href="/dashboard" className="flex items-center gap-3">
            {/* Official BAPENDA Lampung Logo */}
            <div className="h-10 px-2.5 rounded-xl bg-white border border-slate-200 flex items-center justify-center shadow-sm">
              <img
                src="/images/logo-bapenda.jpg"
                alt="Logo BAPENDA Provinsi Lampung"
                className="h-7 w-auto object-contain"
              />
            </div>
            <div className="hidden sm:block">
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-bapenda-navy-900 tracking-tight text-base">
                  SIPERIZIN
                </span>
                <span className="text-[10px] font-semibold bg-amber-100 text-amber-900 px-1.5 py-0.5 rounded border border-amber-300">
                  BAPENDA
                </span>
              </div>
              <p className="text-[11px] text-slate-500 leading-none">
                Provinsi Lampung
              </p>
            </div>
          </Link>
        </div>

        {/* Right: Actions, Simulation Switcher, Notifications, Profile */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Quick Role Switcher for instant workflow evaluation */}
          <QuickRoleSwitcher currentUsername={currentUser?.username} />

          {/* Notifications */}
          <NotificationBell />

          {/* Divider */}
          <div className="h-6 w-px bg-slate-200 hidden sm:block" />

          {/* User Profile Pill */}
          {currentUser ? (
            <div className="flex items-center gap-2 pl-1">
              <div className="hidden md:block text-right">
                <div className="text-xs font-bold text-slate-800 leading-tight">
                  {currentUser.employee?.name || currentUser.username}
                </div>
                <div className="text-[10px] text-slate-500 flex items-center justify-end gap-1">
                  <Shield className="w-2.5 h-2.5 text-bapenda-navy-600" />
                  {currentUser.roleName}
                </div>
              </div>

              <div className="w-8 h-8 rounded-full bg-bapenda-navy-900 text-amber-400 flex items-center justify-center text-xs font-bold ring-2 ring-amber-400/30">
                {currentUser.employee?.name?.charAt(0) || currentUser.username.charAt(0).toUpperCase()}
              </div>

              <button
                onClick={handleLogout}
                className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors ml-1"
                title="Keluar dari Sistem"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="text-xs font-semibold bg-bapenda-navy-900 text-white px-3 py-1.5 rounded-lg hover:bg-bapenda-navy-800 transition"
            >
              Masuk
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

export default Navbar;
