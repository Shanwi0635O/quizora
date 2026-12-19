import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import type { LeaderboardEntry } from '@/types/database';

export async function GET(request: NextRequest) {
  try {
    const admin = createAdminClient();
    const { searchParams } = new URL(request.url);
    const quizId = searchParams.get('quizId');

    let query = admin
      .from('quiz_attempts')
      .select('id, user_id, quiz_id, score_percentage, time_taken_seconds, submitted_at, profiles(full_name, equipped_hat_id, hats(slug)), quizzes(title)')
      .in('status', ['submitted', 'expired'])
      .order('score_percentage', { ascending: false })
      .order('time_taken_seconds', { ascending: true });

    if (quizId && quizId !== 'all') {
      query = query.eq('quiz_id', quizId);
    }

    const { data, error } = await query;

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Best attempt per (user_id, quiz_id) so each student appears once per quiz with their best run
    const bestMap = new Map<string, LeaderboardEntry>();

    for (const row of data ?? []) {
      const key = quizId && quizId !== 'all' ? row.user_id : `${row.user_id}:${row.quiz_id}`;
      const profile = row.profiles as unknown as {
        full_name?: string;
        hats?: { slug?: string } | null;
      } | null;
      const quiz = row.quizzes as unknown as { title?: string } | null;

      if (!bestMap.has(key)) {
        bestMap.set(key, {
          rank: 0,
          user_id: row.user_id,
          student_name: profile?.full_name ?? 'Student',
          equipped_hat_slug: profile?.hats?.slug ?? null,
          quiz_id: row.quiz_id,
          quiz_title: quiz?.title ?? 'Quiz',
          score_percentage: Number(row.score_percentage),
          time_taken_seconds: row.time_taken_seconds,
          submitted_at: row.submitted_at ?? '',
        });
      }
    }

    const sorted = Array.from(bestMap.values())
      .sort((a, b) => {
        if (b.score_percentage !== a.score_percentage) {
          return b.score_percentage - a.score_percentage;
        }
        return a.time_taken_seconds - b.time_taken_seconds;
      })
      .slice(0, 50)
      .map((entry, idx) => ({
        ...entry,
        rank: idx + 1,
      }));

    return NextResponse.json({ leaderboard: sorted });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to load leaderboard' },
      { status: 500 }
    );
  }
}
