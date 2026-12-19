import { redirect } from 'next/navigation';
import { getCurrentUserWithProfile } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';
import { AppShell } from '@/components/AppShell';
import { QuizBrowserClient } from '@/components/QuizBrowserClient';
import type { Category, Quiz } from '@/types/database';

export const dynamic = 'force-dynamic';

export default async function QuizzesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { user, profile } = await getCurrentUserWithProfile();
  if (!user || !profile) {
    redirect('/login');
  }

  const resolvedParams = await searchParams;
  const admin = createAdminClient();

  const [{ data: quizzes }, { data: categories }] = await Promise.all([
    admin
      .from('quizzes')
      .select('*, categories(*), questions(id)')
      .eq('is_published', true)
      .eq('is_archived', false)
      .order('created_at', { ascending: true }),
    admin.from('categories').select('*').order('name', { ascending: true }),
  ]);

  const formattedQuizzes: Quiz[] = (quizzes ?? []).map((q) => ({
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
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Browse Quizzes
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Select any quiz below to begin a 10-minute timed challenge.
          </p>
        </div>

        <QuizBrowserClient
          quizzes={formattedQuizzes}
          categories={(categories ?? []) as Category[]}
          initialCategory={resolvedParams.category || 'all'}
        />
      </div>
    </AppShell>
  );
}
