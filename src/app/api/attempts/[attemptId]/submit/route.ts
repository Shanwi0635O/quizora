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
    const admin = createAdminClient();

    const { data: attempt, error: attemptError } = await admin
      .from('quiz_attempts')
      .select('id, user_id, status')
      .eq('id', attemptId)
      .single();

    if (attemptError || !attempt) {
      return NextResponse.json({ error: 'Quiz attempt not found.' }, { status: 404 });
    }

    if (attempt.user_id !== user.id) {
      return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
    }

    if (attempt.status !== 'in_progress') {
      return NextResponse.json(
        { error: 'Quiz attempt has already been submitted.', attemptId, alreadySubmitted: true },
        { status: 409 }
      );
    }

    // Optional: allow client to pass final answers map in case a click happened right before submit
    let isAutoExpired = false;
    try {
      const body = await request.json();
      isAutoExpired = Boolean(body?.autoExpired);
    } catch {
      // Empty body is fine
    }

    const finalized = await finalizeQuizAttempt(attemptId, {
      markExpired: isAutoExpired,
    });

    return NextResponse.json({ attempt: finalized });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to submit quiz' },
      { status: 500 }
    );
  }
}
