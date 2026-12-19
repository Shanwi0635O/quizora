'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  BookOpen,
  History,
  Trophy,
  User,
  ShoppingBag,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { Logo } from '@/components/Logo';
import { ThemeToggle } from '@/components/ThemeToggle';
import { CoinBadge } from '@/components/CoinBadge';
import { AvatarWithHat } from '@/components/AvatarWithHat';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/components/ToastProvider';
import type { UserRole } from '@/types/database';

interface AppShellProps {
  children: React.ReactNode;
  userName: string;
  userRole?: UserRole;
  initialCoins?: number;
  equippedHatSlug?: string | null;
}

export function AppShell({
  children,
  userName,
  initialCoins,
  equippedHatSlug,
}: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { showToast } = useToast();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [navigatingTo, setNavigatingTo] = useState<string | null>(null);
  const [coinBalance, setCoinBalance] = useState<number>(initialCoins ?? 0);
  const [hatSlug, setHatSlug] = useState<string | null>(equippedHatSlug ?? null);

  useEffect(() => {
    setNavigatingTo(null);
  }, [pathname]);

  useEffect(() => {
    if (typeof initialCoins === 'number') setCoinBalance(initialCoins);
  }, [initialCoins]);

  useEffect(() => {
    if (equippedHatSlug !== undefined) setHatSlug(equippedHatSlug);
  }, [equippedHatSlug]);

  useEffect(() => {
    let active = true;
    async function syncWalletAndAvatar() {
      try {
        const [walletRes, profRes] = await Promise.all([
          fetch('/api/wallet'),
          fetch('/api/profile'),
        ]);
        if (!active) return;
        if (walletRes.ok) {
          const w = await walletRes.json();
          if (typeof w?.wallet?.balance === 'number') {
            setCoinBalance(w.wallet.balance);
          }
        }
        if (profRes.ok) {
          const p = await profRes.json();
          if (p?.profile?.equipped_hat_slug !== undefined) {
            setHatSlug(p.profile.equipped_hat_slug);
          }
        }
      } catch {
        // Ignore transient errors
      }
    }

    // Only fetch on mount if initial values were NOT supplied by the Server Component
    if (initialCoins === undefined || equippedHatSlug === undefined) {
      syncWalletAndAvatar();
    }

    const handleWalletEvent = () => syncWalletAndAvatar();
    window.addEventListener('quizora-wallet-updated', handleWalletEvent);
    return () => {
      active = false;
      window.removeEventListener('quizora-wallet-updated', handleWalletEvent);
    };
  }, [initialCoins, equippedHatSlug]);

  const studentLinks = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/quizzes', label: 'Browse Quizzes', icon: BookOpen },
    { href: '/shop', label: 'Hat Shop', icon: ShoppingBag },
    { href: '/history', label: 'Quiz History', icon: History },
    { href: '/leaderboard', label: 'Leaderboard', icon: Trophy },
    { href: '/profile', label: 'Profile', icon: User },
  ];

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      showToast('Logged out successfully.', 'success');
      router.refresh();
      router.replace('/');
    } catch {
      showToast('Failed to log out.', 'error');
      setLoggingOut(false);
    }
  };

  const isActive = (href: string) => {
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const navContent = (
    <div className="flex flex-col h-full">
      <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
        <Logo href="/" />
        <ThemeToggle />
      </div>

      <div className="px-4 pt-4">
        <Link
          href="/shop"
          onClick={() => setMobileOpen(false)}
          className="flex items-center justify-between rounded-xl bg-amber-50/80 dark:bg-amber-500/10 border border-amber-200/80 dark:border-amber-400/20 px-3.5 py-2.5 hover:bg-amber-100/70 dark:hover:bg-amber-500/20 transition-colors"
        >
          <span className="text-xs font-semibold text-amber-900 dark:text-amber-200">
            Coin Wallet
          </span>
          <CoinBadge balance={coinBalance} className="py-0.5 px-2" />
        </Link>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-6 overflow-y-auto">
        <div>
          <p className="px-3 mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Learning
          </p>
          <div className="space-y-1">
            {studentLinks.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch={true}
                  onClick={() => {
                    if (pathname !== item.href) setNavigatingTo(item.href);
                    setMobileOpen(false);
                  }}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    active
                      ? 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300'
                      : navigatingTo === item.href
                      ? 'bg-slate-100 dark:bg-slate-800/80 text-indigo-600 dark:text-indigo-400'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 ${
                      active ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400 dark:text-slate-500'
                    }`}
                  />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
      </nav>

      <div className="p-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
        <Link
          href="/profile"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-3 px-2 py-1 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors"
        >
          <AvatarWithHat name={userName} hatSlug={hatSlug} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
              {userName}
            </p>
            <span className="inline-block text-[11px] font-medium px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300">
              Student
            </span>
          </div>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-sm font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors disabled:opacity-50"
        >
          <LogOut className="h-4 w-4" />
          {loggingOut ? 'Logging out...' : 'Logout'}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#090d1a] flex">
      {/* Immediate Navigation Progress Feedback */}
      {navigatingTo && (
        <div className="fixed top-0 inset-x-0 z-50 h-0.5 bg-indigo-100 dark:bg-indigo-950 overflow-hidden">
          <div className="h-full w-1/2 bg-gradient-to-r from-indigo-600 to-violet-600 animate-pulse" />
        </div>
      )}
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-white dark:bg-[#0c1224] border-r border-slate-200 dark:border-slate-800">
        {navContent}
      </aside>

      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 inset-x-0 z-30 h-16 bg-white/95 dark:bg-[#0c1224]/95 backdrop-blur border-b border-slate-200 dark:border-slate-800 px-4 flex items-center justify-between gap-2">
        <Logo href="/" size="sm" />
        <div className="flex items-center gap-2">
          <CoinBadge balance={coinBalance} />
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle navigation menu"
            className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-72 max-w-[80vw] bg-white dark:bg-[#0c1224] h-full shadow-xl z-50">
            {navContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 lg:pl-64 pt-16 lg:pt-0 min-w-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {children}
        </div>
      </main>
    </div>
  );
}
