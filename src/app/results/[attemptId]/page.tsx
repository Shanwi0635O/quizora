import Link from 'next/link';
import { redirect } from 'next/navigation';
import {
  CheckCircle2,
  XCircle,
  MinusCircle,
  Clock,
  RotateCcw,
  LayoutDashboard,
  Award,
  Info,
  Coins,
} from 'lucide-react';
import { getCurrentUserWithProfile } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';
import { AppShell } from '@/components/AppShell';
import { formatReadableDuration } from '@/lib/format';

export const dynamic = 'force-dynamic';

export default async function ResultPage({
  params,
}: {
  params: Promise<{ attemptId: string }>;
}) {
  const { user, profile } = await getCurrentUserWithProfile();
  if (!user || !profile) {
    redirect('/login');
  }

  const { attemptId } = await params;
  const admin = createAdminClient();

  const { data: attempt } = await admin
    .from('quiz_attempts')
    .select('*, quizzes(id, title, passing_percentage, categories(name))')
    .eq('id', attemptId)
    .single();

  if (!attempt || (attempt.user_id !== user.id && profile.role !== 'admin')) {
    redirect('/dashboard');
  }

  if (attempt.status === 'in_progress') {
    redirect(`/quiz/${attempt.quiz_id}`);
  }

  const { data: questions } = await admin
    .from('questions')
    .select('id, question_text, difficulty, order_index, question_options(id, option_text, option_index)')
    .eq('quiz_id', attempt.quiz_id)
    .order('order_index', { ascending: true });

  const questionIds = (questions ?? []).map((q) => q.id);

  const [{ data: answerKeys }, { data: savedAnswers }, { data: rewardRow }] = await Promise.all([
    admin
      .from('answer_keys')
      .select('question_id, correct_option_id, explanation')
      .in('question_id', questionIds),
    admin
      .from('attempt_answers')
      .select('question_id, selected_option_id, is_correct')
      .eq('attempt_id', attemptId),
    admin
      .from('quiz_rewards')
      .select('coins_awarded')
      .eq('attempt_id', attemptId)
      .maybeSingle(),
  ]);

  const coinsAwarded = rewardRow?.coins_awarded ?? 0;

  const keyMap = new Map((answerKeys ?? []).map((k) => [k.question_id, k]));
  const savedMap = new Map((savedAnswers ?? []).map((a) => [a.question_id, a]));

  const scorePct = Number(attempt.score_percentage);
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (scorePct / 100) * circumference;

  const quizMeta = attempt.quizzes as {
    id: string;
    title: string;
    passing_percentage: number;
    categories?: { name: string } | null;
  } | null;

  return (
    <AppShell
      userName={profile.full_name}
      initialCoins={profile.coin_balance ?? 0}
      equippedHatSlug={profile.equipped_hat_slug ?? null}
    >
      <div className="space-y-8">
        {/* Coin Reward Banner */}
        <div className="animate-coin-pop rounded-2xl border border-amber-200 dark:border-amber-400/30 bg-gradient-to-r from-amber-50 to-yellow-50 dark:from-amber-500/15 dark:to-yellow-500/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
          <div className="flex items-center gap-3.5">
            <div className="h-11 w-11 rounded-xl bg-amber-400/20 text-amber-600 dark:text-amber-300 flex items-center justify-center shrink-0">
              <Coins className="h-6 w-6" />
            </div>
            <div>
              {coinsAwarded > 0 ? (
                <>
                  <p className="text-base font-bold text-amber-950 dark:text-amber-200">
                    +{coinsAwarded} Quizora Coins Earned!
                  </p>
                  <p className="text-xs text-amber-800 dark:text-amber-300/80">
                    {attempt.correct_count * 5} for correct answers + 10 completion bonus
                    {scorePct >= 100
                      ? ' + 50 perfect score bonus'
                      : scorePct >= 80
                      ? ' + 20 high-score bonus'
                      : ''}
                  </p>
                </>
              ) : (
                <>
                  <p className="text-base font-bold text-amber-950 dark:text-amber-200">
                    Practice Run Completed
                  </p>
                  <p className="text-xs text-amber-800 dark:text-amber-300/80">
                    You already claimed today&apos;s coin reward for this subject. Come back tomorrow for more!
                  </p>
                </>
              )}
            </div>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center justify-center px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold shadow-xs shrink-0 transition-colors"
          >
            Spend Coins in Hat Shop
          </Link>
        </div>

        {/* Result Summary Card */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
            <div className="flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
              {/* Circular Score Indicator */}
              <div className="relative h-36 w-36 shrink-0">
                <svg className="h-36 w-36 -rotate-90" viewBox="0 0 128 128">
                  <circle
                    cx="64"
                    cy="64"
                    r={radius}
                    fill="none"
                    stroke="#e2e8f0"
                    strokeWidth="12"
                  />
                  <circle
                    cx="64"
                    cy="64"
                    r={radius}
                    fill="none"
                    stroke={attempt.passed ? '#10b981' : '#f43f5e'}
                    strokeWidth="12"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-extrabold text-slate-900">{scorePct}%</span>
                  <span className="text-xs font-medium text-slate-500">
                    {attempt.correct_count}/{attempt.total_questions}
                  </span>
                </div>
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-2">
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                      attempt.passed
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    <Award className="h-3.5 w-3.5" />
                    {attempt.passed ? 'PASSED' : 'FAILED'}
                  </span>
                  <span className="text-xs font-medium text-slate-500">
                    Passing threshold: {quizMeta?.passing_percentage ?? 50}%
                  </span>
                </div>

                <h1 className="text-2xl font-bold text-slate-900">
                  {quizMeta?.title ?? 'Quiz Result'}
                </h1>
                <p className="text-sm text-slate-600 mt-1">
                  {attempt.passed
                    ? 'Great job! Review the detailed explanations below to reinforce your mastery.'
                    : 'Keep practicing! Review the explanations below and retake the quiz to improve.'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
              <Link
                href={`/quiz/${attempt.quiz_id}`}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-semibold shadow-sm hover:opacity-95"
              >
                <RotateCcw className="h-4 w-4" />
                Retake Quiz
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50"
              >
                <LayoutDashboard className="h-4 w-4" />
                Back to Dashboard
              </Link>
            </div>
          </div>

          {/* Metrics Grid */}
          <div className="mt-8 pt-6 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-5 gap-4">
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs font-medium text-slate-500">Final Score</p>
              <p className="text-xl font-bold text-slate-900 mt-1">
                {attempt.correct_count} / {attempt.total_questions}
              </p>
            </div>
            <div className="rounded-xl bg-emerald-50/70 p-4">
              <p className="text-xs font-medium text-emerald-700">Correct</p>
              <p className="text-xl font-bold text-emerald-700 mt-1">{attempt.correct_count}</p>
            </div>
            <div className="rounded-xl bg-rose-50/70 p-4">
              <p className="text-xs font-medium text-rose-700">Incorrect</p>
              <p className="text-xl font-bold text-rose-700 mt-1">{attempt.incorrect_count}</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs font-medium text-slate-500">Unanswered</p>
              <p className="text-xl font-bold text-slate-700 mt-1">{attempt.unanswered_count}</p>
            </div>
            <div className="rounded-xl bg-indigo-50/70 p-4 col-span-2 sm:col-span-1">
              <p className="text-xs font-medium text-indigo-700 flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" /> Time Taken
              </p>
              <p className="text-xl font-bold text-indigo-700 mt-1">
                {formatReadableDuration(attempt.time_taken_seconds)}
              </p>
            </div>
          </div>
        </div>

        {/* Answer Review */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-slate-900">Detailed Answer Review</h2>

          <div className="space-y-4">
            {(questions ?? []).map((q, idx) => {
              const key = keyMap.get(q.id);
              const saved = savedMap.get(q.id);
              const selectedId = saved?.selected_option_id ?? null;
              const correctId = key?.correct_option_id ?? null;
              const isCorrect = Boolean(saved?.is_correct);
              const isUnanswered = !selectedId;

              const sortedOptions = ((q.question_options ?? []) as Array<{
                id: string;
                option_text: string;
                option_index: number;
              }>).sort((a, b) => a.option_index - b.option_index);

              return (
                <div
                  key={q.id}
                  className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <span className="h-7 w-7 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <h3 className="text-base font-semibold text-slate-900 leading-relaxed">
                        {q.question_text}
                      </h3>
                    </div>

                    {isUnanswered ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 shrink-0">
                        <MinusCircle className="h-3.5 w-3.5" /> Unanswered
                      </span>
                    ) : isCorrect ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 shrink-0">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Correct
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-rose-100 text-rose-700 shrink-0">
                        <XCircle className="h-3.5 w-3.5" /> Incorrect
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {sortedOptions.map((opt, optIdx) => {
                      const isThisCorrect = opt.id === correctId;
                      const isThisSelected = opt.id === selectedId;
                      const letter = String.fromCharCode(65 + optIdx);

                      let boxStyle = 'border-slate-200 bg-slate-50/50 text-slate-700';
                      if (isThisCorrect) {
                        boxStyle = 'border-emerald-400 bg-emerald-50 text-emerald-900 font-medium';
                      } else if (isThisSelected && !isThisCorrect) {
                        boxStyle = 'border-rose-400 bg-rose-50 text-rose-900 font-medium';
                      }

                      return (
                        <div
                          key={opt.id}
                          className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border text-sm ${boxStyle}`}
                        >
                          <span className="font-bold text-xs">{letter}.</span>
                          <span className="flex-1">{opt.option_text}</span>
                          {isThisCorrect && (
                            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                          )}
                          {isThisSelected && !isThisCorrect && (
                            <XCircle className="h-4 w-4 text-rose-600 shrink-0" />
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {key?.explanation && (
                    <div className="flex items-start gap-2.5 rounded-xl bg-indigo-50/70 border border-indigo-100 p-3.5 text-sm text-indigo-950">
                      <Info className="h-4 w-4 text-indigo-600 shrink-0 mt-0.5" />
                      <p>
                        <span className="font-semibold">Explanation: </span>
                        {key.explanation}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
