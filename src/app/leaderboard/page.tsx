import Link from 'next/link';
import { getCurrentUserWithProfile } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';
import { AppShell } from '@/components/AppShell';
import { Logo } from '@/components/Logo';
import { ThemeToggle } from '@/components/ThemeToggle';
import { LeaderboardClient } from '@/components/LeaderboardClient';
import type { LeaderboardEntry } from '@/types/database';

export const dynamic = 'force-dynamic';

export default async function LeaderboardPage() {
  let user: { id: string; email: string } | null = null;
  let profile: Awaited<ReturnType<typeof getCurrentUserWithProfile>>['profile'] = null;
  let entries: LeaderboardEntry[] = [];
  let quizzes: { id: string; title: string }[] = [];

  try {
    const auth = await getCurrentUserWithProfile();
    user = auth.user;
    profile = auth.profile;

    const admin = createAdminClient();
    const [{ data: attemptRows }, { data: quizRows }] = await Promise.all([
      admin
        .from('quiz_attempts')
        .select('id, user_id, quiz_id, score_percentage, time_taken_seconds, submitted_at, profiles(full_name, equipped_hat_id, hats(slug)), quizzes(title)')
        .in('status', ['submitted', 'expired'])
        .order('score_percentage', { ascending: false })
        .order('time_taken_seconds', { ascending: true }),
      admin
        .from('quizzes')
        .select('id, title')
        .eq('is_published', true)
        .eq('is_archived', false)
        .order('title', { ascending: true }),
    ]);

    quizzes = quizRows ?? [];
    const bestMap = new Map<string, LeaderboardEntry>();

    for (const row of attemptRows ?? []) {
      const key = `${row.user_id}:${row.quiz_id}`;
      const prof = row.profiles as unknown as {
        full_name?: string;
        hats?: { slug?: string } | null;
      } | null;
      const quiz = row.quizzes as unknown as { title?: string } | null;

      if (!bestMap.has(key)) {
        bestMap.set(key, {
          rank: 0,
          user_id: row.user_id,
          student_name: prof?.full_name ?? 'Student',
          equipped_hat_slug: prof?.hats?.slug ?? null,
          quiz_id: row.quiz_id,
          quiz_title: quiz?.title ?? 'Quiz',
          score_percentage: Number(row.score_percentage),
          time_taken_seconds: row.time_taken_seconds,
          submitted_at: row.submitted_at ?? '',
        });
      }
    }

    entries = Array.from(bestMap.values())
      .sort((a, b) => {
        if (b.score_percentage !== a.score_percentage) {
          return b.score_percentage - a.score_percentage;
        }
        return a.time_taken_seconds - b.time_taken_seconds;
      })
      .slice(0, 50)
      .map((item, idx) => ({ ...item, rank: idx + 1 }));
  } catch {
    // Graceful fallback if env not configured yet
  }

  const content = (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Leaderboard
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Top performers across Quizora assessments.
        </p>
      </div>
      <LeaderboardClient initialEntries={entries} quizzes={quizzes} />
    </div>
  );

  if (user && profile) {
    return (
      <AppShell
        userName={profile.full_name}
        initialCoins={profile.coin_balance ?? 0}
        equippedHatSlug={profile.equipped_hat_slug ?? null}
      >
        {content}
      </AppShell>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#090d1a] flex flex-col">
      <header className="bg-white dark:bg-[#0c1224] border-b border-slate-200 dark:border-slate-800 h-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center justify-between">
          <Logo href="/" />
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link
              href="/login"
              className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700"
            >
              Sign Up
            </Link>
          </div>
        </div>
      </header>
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {content}
      </main>
    </div>
  );
}
