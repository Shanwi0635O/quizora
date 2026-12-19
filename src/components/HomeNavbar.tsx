'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShoppingBag, LayoutDashboard, LogOut } from 'lucide-react';
import { Logo } from '@/components/Logo';
import { ThemeToggle } from '@/components/ThemeToggle';
import { CoinBadge } from '@/components/CoinBadge';
import { AvatarWithHat } from '@/components/AvatarWithHat';
import type { AuthChangeEvent, Session } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/components/ToastProvider';

interface InitialUser {
  id: string;
  name: string;
  coinBalance: number;
  equippedHatSlug: string | null;
}

export function HomeNavbar({ initialUser }: { initialUser: InitialUser | null }) {
  const router = useRouter();
  const { showToast } = useToast();
  const [user, setUser] = useState<InitialUser | null>(initialUser);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    setUser(initialUser);
  }, [initialUser]);

  useEffect(() => {
    const supabase = createClient();

    // Sync client-side auth state without ever triggering automatic logout
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      async (event: AuthChangeEvent, session: Session | null) => {
      if (event === 'SIGNED_OUT') {
        setUser(null);
      } else if (session?.user && (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED')) {
        try {
          const [profRes, walletRes] = await Promise.all([
            fetch('/api/profile'),
            fetch('/api/wallet'),
          ]);
          const profJson = profRes.ok ? await profRes.json() : null;
          const walletJson = walletRes.ok ? await walletRes.json() : null;
          setUser({
            id: session.user.id,
            name:
              profJson?.profile?.full_name ||
              session.user.user_metadata?.full_name ||
              'Student',
            coinBalance: walletJson?.wallet?.balance ?? 0,
            equippedHatSlug: profJson?.profile?.equipped_hat_slug ?? null,
          });
        } catch {
          // Keep existing state if fetch fails
        }
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      setUser(null);
      showToast('Logged out successfully.', 'success');
      router.refresh();
    } catch {
      showToast('Failed to log out.', 'error');
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-white/90 dark:bg-[#0c1224]/90 backdrop-blur border-b border-slate-200/80 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        <Logo href="/" />

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
          <a href="#categories" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
            Categories
          </a>
          <a href="#how-it-works" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
            How It Works
          </a>
          <a href="#features" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
            Features
          </a>
          <Link href="/leaderboard" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
            Leaderboard
          </Link>
        </nav>

        <div className="flex items-center gap-2 sm:gap-2.5">
          <ThemeToggle />

          {user ? (
            <>
              <CoinBadge balance={user.coinBalance} />

              <Link
                href="/shop"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <ShoppingBag className="h-4 w-4 text-violet-600 dark:text-violet-400" />
                Shop
              </Link>

              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-semibold shadow-sm hover:opacity-95 transition-opacity"
              >
                <LayoutDashboard className="h-4 w-4" />
                <span className="hidden sm:inline">Dashboard</span>
              </Link>

              <Link
                href="/profile"
                aria-label="Profile"
                className="p-0.5 rounded-full hover:ring-2 hover:ring-indigo-500 transition-all"
              >
                <AvatarWithHat name={user.name} hatSlug={user.equippedHatSlug} size="xs" />
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors disabled:opacity-50"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden md:inline">{loggingOut ? 'Logging out...' : 'Logout'}</span>
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="px-3.5 py-2 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-semibold shadow-sm hover:opacity-95 transition-opacity"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
