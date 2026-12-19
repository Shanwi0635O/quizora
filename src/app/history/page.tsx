import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Clock, Eye, BookOpen } from 'lucide-react';
import { getCurrentUserWithProfile } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';
import { AppShell } from '@/components/AppShell';
import { formatDateTime, formatReadableDuration } from '@/lib/format';

export const dynamic = 'force-dynamic';

export default async function HistoryPage() {
  const { user, profile } = await getCurrentUserWithProfile();
  if (!user || !profile) {
    redirect('/login');
  }

  const admin = createAdminClient();
  const { data: attempts } = await admin
    .from('quiz_attempts')
    .select('*, quizzes(id, title, categories(name))')
    .eq('user_id', user.id)
    .in('status', ['submitted', 'expired'])
    .order('submitted_at', { ascending: false });

  const list = attempts ?? [];

  return (
    <AppShell
      userName={profile.full_name}
      initialCoins={profile.coin_balance ?? 0}
      equippedHatSlug={profile.equipped_hat_slug ?? null}
    >
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Quiz History
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Review all your completed quiz attempts and detailed answer breakdowns.
            </p>
          </div>
          <Link
            href="/quizzes"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700"
          >
            <BookOpen className="h-4 w-4" />
            Take Another Quiz
          </Link>
        </div>

        {list.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center shadow-sm">
            <p className="text-base font-semibold text-slate-900 dark:text-white">No completed quizzes yet</p>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Once you submit a quiz, your score and review will appear here.
            </p>
            <Link
              href="/quizzes"
              className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700"
            >
              Browse Quizzes
            </Link>
          </div>
        ) : (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <th className="py-3.5 px-5">Quiz</th>
                    <th className="py-3.5 px-4">Score</th>
                    <th className="py-3.5 px-4">Result</th>
                    <th className="py-3.5 px-4">Time Taken</th>
                    <th className="py-3.5 px-4">Submitted</th>
                    <th className="py-3.5 px-5 text-right">Review</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                  {list.map((attempt) => {
                    const quiz = attempt.quizzes as {
                      title?: string;
                      categories?: { name?: string } | null;
                    } | null;

                    return (
                      <tr key={attempt.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="py-4 px-5">
                          <p className="font-semibold text-slate-900 dark:text-white">
                            {quiz?.title ?? 'Quiz'}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {quiz?.categories?.name ?? 'General'}
                          </p>
                        </td>
                        <td className="py-4 px-4 font-bold text-slate-900 dark:text-white">
                          {Number(attempt.score_percentage)}%{' '}
                          <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                            ({attempt.correct_count}/{attempt.total_questions})
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          <span
                            className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                              attempt.passed
                                ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300'
                                : 'bg-rose-100 dark:bg-rose-500/20 text-rose-800 dark:text-rose-300'
                            }`}
                          >
                            {attempt.passed ? 'Passed' : 'Failed'}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-slate-600 dark:text-slate-300">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5 text-slate-400" />
                            {formatReadableDuration(attempt.time_taken_seconds)}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-slate-600 dark:text-slate-300">
                          {formatDateTime(attempt.submitted_at)}
                        </td>
                        <td className="py-4 px-5 text-right">
                          <Link
                            href={`/results/${attempt.id}`}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 text-xs font-semibold hover:bg-indigo-100 dark:hover:bg-indigo-500/25"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            View
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
