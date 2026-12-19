import { NextRequest, NextResponse } from 'next/server';
import { requireApiUser } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';
import { finalizeQuizAttempt } from '@/lib/quiz-grading';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ attemptId: string }> }
) {
  try {
    const { user, errorResponse } = await requireApiUser();
    if (errorResponse || !user) return errorResponse!;

    const { attemptId } = await params;
    const body = await request.json();
    const { questionId, selectedOptionId } = body as {
      questionId?: string;
      selectedOptionId?: string | null;
    };

    if (!questionId) {
      return NextResponse.json({ error: 'questionId is required.' }, { status: 400 });
    }

    const admin = createAdminClient();

    // Verify attempt ownership and status
    const { data: attempt, error: attemptError } = await admin
      .from('quiz_attempts')
      .select('id, quiz_id, user_id, status, expires_at')
      .eq('id', attemptId)
      .single();

    if (attemptError || !attempt) {
      return NextResponse.json({ error: 'Attempt not found.' }, { status: 404 });
    }

    if (attempt.user_id !== user.id) {
      return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
    }

    if (attempt.status !== 'in_progress') {
      return NextResponse.json(
        { error: 'This quiz attempt has already been submitted.', alreadySubmitted: true },
        { status: 409 }
      );
    }

    // Enforce server-side deadline (with 5-second network grace)
    const now = Date.now();
    const expiresAt = new Date(attempt.expires_at).getTime();
    if (now > expiresAt + 5000) {
      const finalized = await finalizeQuizAttempt(attemptId, { markExpired: true });
      return NextResponse.json(
        {
          error: 'Time expired. Your quiz has been automatically submitted.',
          expired: true,
          attempt: finalized,
        },
        { status: 409 }
      );
    }

    // Verify question belongs to this quiz
    const { data: question } = await admin
      .from('questions')
      .select('id')
      .eq('id', questionId)
      .eq('quiz_id', attempt.quiz_id)
      .single();

    if (!question) {
      return NextResponse.json({ error: 'Invalid question for this quiz.' }, { status: 400 });
    }

    // Verify option belongs to this question if provided
    if (selectedOptionId) {
      const { data: option } = await admin
        .from('question_options')
        .select('id')
        .eq('id', selectedOptionId)
        .eq('question_id', questionId)
        .single();

      if (!option) {
        return NextResponse.json({ error: 'Invalid option for this question.' }, { status: 400 });
      }
    }

    const { error: upsertError } = await admin
      .from('attempt_answers')
      .upsert(
        {
          attempt_id: attemptId,
          question_id: questionId,
          selected_option_id: selectedOptionId ?? null,
        },
        { onConflict: 'attempt_id,question_id' }
      );

    if (upsertError) {
      return NextResponse.json({ error: upsertError.message }, { status: 500 });
    }

    return NextResponse.json({ saved: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to save answer' },
      { status: 500 }
    );
  }
}
