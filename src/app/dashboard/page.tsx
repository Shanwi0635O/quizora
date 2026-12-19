import Link from 'next/link';
import { redirect } from 'next/navigation';
import {
  CheckCircle2,
  Award,
  TrendingUp,
  ClipboardCheck,
  ArrowRight,
  Clock,
} from 'lucide-react';
import { getCurrentUserWithProfile } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';
import { AppShell } from '@/components/AppShell';
import { PerformanceChart } from '@/components/PerformanceChart';
import { QuizBrowserClient } from '@/components/QuizBrowserClient';
import { AvatarWithHat } from '@/components/AvatarWithHat';
import { CoinBadge } from '@/components/CoinBadge';
import { formatDate, formatReadableDuration } from '@/lib/format';
import type { Category, Quiz } from '@/types/database';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const { user, profile } = await getCurrentUserWithProfile();
  if (!user || !profile) {
    redirect('/login');
  }

  const admin = createAdminClient();
  let completedAttempts: Array<{
    id: string;
    score_percentage: number;
    passed: boolean;
    submitted_at: string | null;
    time_taken_seconds: number;
    quizzes?: { title?: string } | null;
  }> = [];
  let quizzesData: Array<Quiz & { questions?: { id: string }[] }> = [];
  let categoriesData: Category[] = [];

  try {
    const [{ data: attempts }, { data: quizzes }, { data: categories }] = await Promise.all([
      admin
        .from('quiz_attempts')
        .select('*, quizzes(title, categories(name))')
        .eq('user_id', user.id)
        .in('status', ['submitted', 'expired'])
        .order('submitted_at', { ascending: false }),
      admin
        .from('quizzes')
        .select('*, categories(*), questions(id)')
        .eq('is_published', true)
        .eq('is_archived', false)
        .order('created_at', { ascending: true }),
      admin.from('categories').select('*').order('name', { ascending: true }),
    ]);
    completedAttempts = (attempts ?? []) as typeof completedAttempts;
    quizzesData = (quizzes ?? []) as typeof quizzesData;
    categoriesData = (categories ?? []) as Category[];
  } catch {
    // Graceful fallback if grants haven't been executed yet
  }
  const totalAttempted = completedAttempts.length;
  const scores = completedAttempts.map((a) => Number(a.score_percentage));
  const avgScore =
    totalAttempted > 0
      ? Number((scores.reduce((sum, s) => sum + s, 0) / totalAttempted).toFixed(1))
      : 0;
  const highestScore = totalAttempted > 0 ? Math.max(...scores) : 0;
  const passedCount = completedAttempts.filter((a) => a.passed).length;

  const chartData = [...completedAttempts]
    .slice(0, 8)
    .reverse()
    .map((a, idx) => ({
      name: `#${idx + 1}`,
      score: Number(a.score_percentage),
      quiz: (a.quizzes as { title?: string } | null)?.title ?? 'Quiz',
    }));

  const formattedQuizzes: Quiz[] = quizzesData.map((q) => ({
    ...q,
    question_count: Array.isArray(q.questions) ? q.questions.length : 0,
    questions: undefined,
  }));

  return (
    <AppShell
      userName={profile.full_name}
      initialCoins={profile.coin_balance ?? 0}
      equippedHatSlug={profile.equipped_hat_slug ?? null}
    >
      <div className="space-y-8">
        {/* Welcome Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-4">
            <AvatarWithHat
              name={profile.full_name}
              hatSlug={profile.equipped_hat_slug ?? null}
              size="md"
            />
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                  Welcome back, {profile.full_name}
                </h1>
                <CoinBadge balance={profile.coin_balance ?? 0} />
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                Track your quiz progress.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/shop"
              className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              Hat Shop
            </Link>
            <Link
              href="/quizzes"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-semibold shadow-sm hover:opacity-95 transition-opacity"
            >
              Browse All Quizzes
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Quizzes Attempted</span>
              <span className="h-9 w-9 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                <ClipboardCheck className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 text-3xl font-bold text-slate-900 dark:text-white">{totalAttempted}</p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Completed assessments</p>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Average Score</span>
              <span className="h-9 w-9 rounded-xl bg-violet-50 dark:bg-violet-500/15 text-violet-600 dark:text-violet-400 flex items-center justify-center">
                <TrendingUp className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 text-3xl font-bold text-slate-900 dark:text-white">{avgScore}%</p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Across all attempts</p>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Highest Score</span>
              <span className="h-9 w-9 rounded-xl bg-amber-50 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                <Award className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 text-3xl font-bold text-slate-900 dark:text-white">{highestScore}%</p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Personal best result</p>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Quizzes Passed</span>
              <span className="h-9 w-9 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <CheckCircle2 className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 text-3xl font-bold text-slate-900 dark:text-white">{passedCount}</p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">50% passing threshold</p>
          </div>
        </div>

        {/* Performance Chart & Recent Attempts */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="lg:col-span-3 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">Performance History</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">Score trend across your recent quizzes</p>
              </div>
              <Link
                href="/history"
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700"
              >
                View Full History
              </Link>
            </div>
            <PerformanceChart data={chartData} />
          </div>

          <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Recent Attempts</h2>
              <Link
                href="/history"
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700"
              >
                See all
              </Link>
            </div>

            {completedAttempts.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-8">
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300">No quizzes attempted yet</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Pick a quiz below to record your first score!
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {completedAttempts.slice(0, 4).map((attempt) => {
                  const quizTitle =
                    (attempt.quizzes as { title?: string } | null)?.title ?? 'Quiz';
                  return (
                    <Link
                      key={attempt.id}
                      href={`/results/${attempt.id}`}
                      className="block rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 hover:border-indigo-200 dark:hover:border-indigo-500/40 hover:bg-slate-50/70 dark:hover:bg-slate-800/60 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{quizTitle}</p>
                        <span
                          className={`text-xs font-bold px-2 py-0.5 rounded-full shrink-0 ${
                            attempt.passed
                              ? 'bg-emerald-50 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                              : 'bg-rose-50 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300'
                          }`}
                        >
                          {Number(attempt.score_percentage)}%
                        </span>
                      </div>
                      <div className="mt-1.5 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                        <span>{formatDate(attempt.submitted_at)}</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {formatReadableDuration(attempt.time_taken_seconds)}
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Available Quizzes Section */}
        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Available Quizzes</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Search and filter by subject category to start a new assessment.
            </p>
          </div>
          <QuizBrowserClient
            quizzes={formattedQuizzes}
            categories={categoriesData}
          />
        </section>
      </div>
    </AppShell>
  );
}
