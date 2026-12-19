import { NextRequest, NextResponse } from 'next/server';
import { requireApiUser } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';
import { finalizeQuizAttempt } from '@/lib/quiz-grading';

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { user, errorResponse } = await requireApiUser();
    if (errorResponse || !user) return errorResponse!;

    const { id: quizId } = await params;
    const admin = createAdminClient();

    // 1. Verify quiz exists, is published, and is not archived
    const { data: quiz, error: quizError } = await admin
      .from('quizzes')
      .select('*, categories(id, name, slug)')
      .eq('id', quizId)
      .eq('is_published', true)
      .eq('is_archived', false)
      .single();

    if (quizError || !quiz) {
      return NextResponse.json({ error: 'Quiz not found or unavailable.' }, { status: 404 });
    }

    // 2. Load questions and options (NEVER answer_keys)
    const { data: questions, error: qError } = await admin
      .from('questions')
      .select('id, quiz_id, question_text, difficulty, order_index, question_options(id, question_id, option_text, option_index)')
      .eq('quiz_id', quizId)
      .order('order_index', { ascending: true });

    if (qError || !questions || questions.length === 0) {
      return NextResponse.json(
        { error: 'This quiz does not have any questions yet.' },
        { status: 400 }
      );
    }

    const formattedQuestions = questions.map((q) => ({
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
    }));

    // 3. Check for an existing in_progress attempt for this user & quiz
    const { data: existingAttempts } = await admin
      .from('quiz_attempts')
      .select('*')
      .eq('quiz_id', quizId)
      .eq('user_id', user.id)
      .eq('status', 'in_progress')
      .order('created_at', { ascending: false })
      .limit(1);

    let activeAttempt = existingAttempts?.[0] ?? null;

    if (activeAttempt) {
      const now = Date.now();
      const expiresAt = new Date(activeAttempt.expires_at).getTime();

      if (now > expiresAt) {
        // Auto-finalize the expired attempt and start a fresh one
        await finalizeQuizAttempt(activeAttempt.id, { markExpired: true });
        activeAttempt = null;
      }
    }

    // 4. Create a new attempt if none is active
    if (!activeAttempt) {
      const now = new Date();
      const expiresAt = new Date(now.getTime() + quiz.time_limit_seconds * 1000);

      const { data: newAttempt, error: createError } = await admin
        .from('quiz_attempts')
        .insert({
          quiz_id: quizId,
          user_id: user.id,
          status: 'in_progress',
          started_at: now.toISOString(),
          expires_at: expiresAt.toISOString(),
          total_questions: formattedQuestions.length,
        })
        .select('*')
        .single();

      if (createError || !newAttempt) {
        return NextResponse.json(
          { error: createError?.message ?? 'Failed to start quiz attempt.' },
          { status: 500 }
        );
      }
      activeAttempt = newAttempt;
    }

    // 5. Load any saved answers for this attempt (supports page refresh restoration)
    const { data: savedAnswers } = await admin
      .from('attempt_answers')
      .select('question_id, selected_option_id')
      .eq('attempt_id', activeAttempt.id);

    const answersMap: Record<string, string> = {};
    for (const ans of savedAnswers ?? []) {
      if (ans.selected_option_id) {
        answersMap[ans.question_id] = ans.selected_option_id;
      }
    }

    return NextResponse.json({
      attempt: activeAttempt,
      quiz: {
        id: quiz.id,
        title: quiz.title,
        description: quiz.description,
        difficulty: quiz.difficulty,
        time_limit_seconds: quiz.time_limit_seconds,
        passing_percentage: quiz.passing_percentage,
        category: quiz.categories,
      },
      questions: formattedQuestions,
      savedAnswers: answersMap,
      serverNow: new Date().toISOString(),
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to start quiz' },
      { status: 500 }
    );
  }
}
