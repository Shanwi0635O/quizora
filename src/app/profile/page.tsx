'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  User,
  Mail,
  Save,
  LogOut,
  Loader2,
  Award,
  ClipboardCheck,
  TrendingUp,
  Coins,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { AvatarWithHat } from '@/components/AvatarWithHat';
import { CoinBadge } from '@/components/CoinBadge';
import { useToast } from '@/components/ToastProvider';
import { createClient } from '@/lib/supabase/client';
import { formatDate, formatDateTime } from '@/lib/format';
import type { CoinTransaction, Profile, QuizAttempt, UserWallet } from '@/types/database';

interface ProfileWithEmail extends Profile {
  email: string;
  equipped_hat_slug?: string | null;
  coin_balance?: number;
}

interface AttemptWithQuiz extends QuizAttempt {
  quizzes?: { title?: string } | null;
}

export default function ProfilePage() {
  const router = useRouter();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState<ProfileWithEmail | null>(null);
  const [attempts, setAttempts] = useState<AttemptWithQuiz[]>([]);
  const [wallet, setWallet] = useState<UserWallet | null>(null);
  const [transactions, setTransactions] = useState<CoinTransaction[]>([]);
  const [fullName, setFullName] = useState('');

  useEffect(() => {
    async function loadProfile() {
      try {
        const [profRes, walletRes] = await Promise.all([
          fetch('/api/profile'),
          fetch('/api/wallet'),
        ]);
        if (profRes.status === 401) {
          router.push('/login');
          return;
        }
        const data = await profRes.json();
        if (profRes.ok && data.profile) {
          setProfile(data.profile);
          setFullName(data.profile.full_name);
          setAttempts(data.attempts ?? []);
        }
        if (walletRes.ok) {
          const wData = await walletRes.json();
          setWallet(wData.wallet ?? null);
          setTransactions(wData.transactions ?? []);
        }
      } finally {
        setLoading(false);
      }
    }
    loadProfile();
  }, [router]);

  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      showToast('Display name must be at least 2 characters.', 'error');
      return;
    }

    setSaving(true);
    try {
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ full_name: fullName.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Failed to update profile.', 'error');
        return;
      }
      setProfile((prev) => (prev ? { ...prev, ...data.profile } : data.profile));
      showToast('Display name updated!', 'success');
      router.refresh();
    } catch {
      showToast('Network error while updating profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    showToast('Signed out successfully.', 'success');
    router.refresh();
    router.replace('/');
  };

  if (loading || !profile) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#090d1a] flex items-center justify-center">
        <Loader2 className="h-8 w-8 text-indigo-600 animate-spin" />
      </div>
    );
  }

  const total = attempts.length;
  const scores = attempts.map((a) => Number(a.score_percentage));
  const avg = total > 0 ? Number((scores.reduce((s, v) => s + v, 0) / total).toFixed(1)) : 0;
  const best = total > 0 ? Math.max(...scores) : 0;

  return (
    <AppShell
      userName={profile.full_name}
      initialCoins={wallet?.balance ?? profile.coin_balance ?? 0}
      equippedHatSlug={profile.equipped_hat_slug ?? null}
    >
      <div className="max-w-4xl space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            My Profile &amp; Wallet
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Customize your avatar, manage your account, and track your coin transactions.
          </p>
        </div>

        {/* Account Card */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-4">
              <AvatarWithHat
                name={profile.full_name}
                hatSlug={profile.equipped_hat_slug ?? null}
                size="lg"
              />
              <div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                    {profile.full_name}
                  </h2>
                  <CoinBadge balance={wallet?.balance ?? 0} />
                </div>
                <p className="text-sm text-slate-500 dark:text-slate-400">{profile.email}</p>
                <Link
                  href="/shop"
                  className="inline-block mt-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  Customize Hat in Shop →
                </Link>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-rose-200 dark:border-rose-500/30 bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-400 text-sm font-semibold hover:bg-rose-100 dark:hover:bg-rose-500/20 transition-colors"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </div>

          <form onSubmit={handleSaveName} className="space-y-4 max-w-md">
            <div>
              <label htmlFor="displayName" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Display Name
              </label>
              <div className="relative">
                <User className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="displayName"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={profile.email}
                  disabled
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-sm text-slate-500 dark:text-slate-400"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 disabled:opacity-60"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save Changes
            </button>
          </form>
        </div>

        {/* Performance & Wallet Summary */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Quizzes</span>
              <ClipboardCheck className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
            </div>
            <p className="mt-2 text-xl font-bold text-slate-900 dark:text-white">{total}</p>
          </div>
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Average</span>
              <TrendingUp className="h-3.5 w-3.5 text-violet-600 dark:text-violet-400" />
            </div>
            <p className="mt-2 text-xl font-bold text-slate-900 dark:text-white">{avg}%</p>
          </div>
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Highest</span>
              <Award className="h-3.5 w-3.5 text-amber-500" />
            </div>
            <p className="mt-2 text-xl font-bold text-slate-900 dark:text-white">{best}%</p>
          </div>
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Balance</span>
              <Coins className="h-3.5 w-3.5 text-amber-500" />
            </div>
            <p className="mt-2 text-xl font-bold text-amber-600 dark:text-amber-400">
              {wallet?.balance ?? 0}
            </p>
          </div>
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Earned</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-emerald-500" />
            </div>
            <p className="mt-2 text-xl font-bold text-emerald-600 dark:text-emerald-400">
              {wallet?.total_earned ?? 0}
            </p>
          </div>
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Spent</span>
              <ArrowDownRight className="h-3.5 w-3.5 text-rose-500" />
            </div>
            <p className="mt-2 text-xl font-bold text-rose-600 dark:text-rose-400">
              {wallet?.total_spent ?? 0}
            </p>
          </div>
        </div>

        {/* Coin Transaction History */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Coin Transaction History
            </h2>
            <Link href="/shop" className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
              Visit Hat Shop
            </Link>
          </div>
          {transactions.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">No coin transactions yet.</p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {transactions.slice(0, 10).map((tx) => (
                <div key={tx.id} className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {tx.description}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {formatDateTime(tx.created_at)}
                    </p>
                  </div>
                  <span
                    className={`text-sm font-bold shrink-0 ${
                      tx.amount >= 0
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {tx.amount >= 0 ? `+${tx.amount}` : tx.amount} coins
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Quiz History */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Recent Quiz History</h2>
            <Link href="/history" className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700">
              View All
            </Link>
          </div>
          {attempts.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">No quiz attempts recorded yet.</p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {attempts.slice(0, 5).map((a) => (
                <div key={a.id} className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {a.quizzes?.title ?? 'Quiz'}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {formatDate(a.submitted_at)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                        a.passed
                          ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300'
                          : 'bg-rose-100 dark:bg-rose-500/20 text-rose-800 dark:text-rose-300'
                      }`}
                    >
                      {Number(a.score_percentage)}%
                    </span>
                    <Link
                      href={`/results/${a.id}`}
                      className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                      Review
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
