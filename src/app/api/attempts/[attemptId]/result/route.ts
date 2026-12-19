import { NextRequest, NextResponse } from 'next/server';
import { requireApiUser } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ attemptId: string }> }
) {
  try {
    const { user, profile, errorResponse } = await requireApiUser();
    if (errorResponse || !user || !profile) return errorResponse!;

    const { attemptId } = await params;
    const admin = createAdminClient();

    const { data: attempt, error: attemptError } = await admin
      .from('quiz_attempts')
      .select('*, quizzes(id, title, description, difficulty, time_limit_seconds, passing_percentage, categories(name, slug))')
      .eq('id', attemptId)
      .single();

    if (attemptError || !attempt) {
      return NextResponse.json({ error: 'Result not found.' }, { status: 404 });
    }

    if (attempt.user_id !== user.id && profile.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
    }

    // Never expose correct answers while attempt is still in progress
    if (attempt.status === 'in_progress') {
      return NextResponse.json(
        { error: 'Quiz attempt is still in progress. Submit it first to view results.' },
        { status: 400 }
      );
    }

    const { data: questions, error: qError } = await admin
      .from('questions')
      .select('id, quiz_id, question_text, difficulty, order_index, question_options(id, question_id, option_text, option_index)')
      .eq('quiz_id', attempt.quiz_id)
      .order('order_index', { ascending: true });

    if (qError || !questions) {
      return NextResponse.json({ error: 'Failed to load questions.' }, { status: 500 });
    }

    const questionIds = questions.map((q) => q.id);

    const [{ data: answerKeys }, { data: savedAnswers }] = await Promise.all([
      admin
        .from('answer_keys')
        .select('question_id, correct_option_id, explanation')
        .in('question_id', questionIds),
      admin
        .from('attempt_answers')
        .select('question_id, selected_option_id, is_correct')
        .eq('attempt_id', attemptId),
    ]);

    const keyMap = new Map((answerKeys ?? []).map((k) => [k.question_id, k]));
    const savedMap = new Map((savedAnswers ?? []).map((a) => [a.question_id, a]));

    const review = questions.map((q) => {
      const key = keyMap.get(q.id);
      const saved = savedMap.get(q.id);
      return {
        id: q.id,
        quiz_id: q.quiz_id,
        question_text: q.question_text,
        difficulty: q.difficulty,
        order_index: q.order_index,
        options: ((q.question_options ?? []) as Array<{
          id: string;
          question_id: string;
          option_text: string;
          option_index: number;
        }>).sort((a, b) => a.option_index - b.option_index),
        selected_option_id: saved?.selected_option_id ?? null,
        correct_option_id: key?.correct_option_id ?? null,
        is_correct: Boolean(saved?.is_correct),
        explanation: key?.explanation ?? '',
      };
    });

    return NextResponse.json({
      attempt,
      quiz: attempt.quizzes,
      review,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to load result' },
      { status: 500 }
    );
  }
}
