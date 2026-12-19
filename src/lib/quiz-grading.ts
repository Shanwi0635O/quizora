import { createAdminClient } from '@/lib/supabase/admin';
import type { QuizAttempt } from '@/types/database';

/**
 * Grades a quiz attempt on the server using the protected answer_keys table.
 * Enforces server-side time limits and prevents duplicate grading.
 */
export async function finalizeQuizAttempt(
  attemptId: string,
  options: { markExpired?: boolean } = {}
): Promise<QuizAttempt> {
  const admin = createAdminClient();

  const { data: attempt, error: attemptError } = await admin
    .from('quiz_attempts')
    .select('*, quizzes(time_limit_seconds, passing_percentage)')
    .eq('id', attemptId)
    .single();

  if (attemptError || !attempt) {
    throw new Error('Quiz attempt not found');
  }

  // Idempotent return if already finalized
  if (attempt.status !== 'in_progress') {
    return attempt as QuizAttempt;
  }

  const quizConfig = attempt.quizzes as {
    time_limit_seconds: number;
    passing_percentage: number;
  };

  // Fetch all questions for this quiz
  const { data: questions, error: qError } = await admin
    .from('questions')
    .select('id')
    .eq('quiz_id', attempt.quiz_id);

  if (qError || !questions) {
    throw new Error('Failed to load quiz questions for grading');
  }

  const questionIds = questions.map((q) => q.id);

  // Fetch answer keys (server-only via admin client)
  const { data: answerKeys, error: akError } = await admin
    .from('answer_keys')
    .select('question_id, correct_option_id')
    .in('question_id', questionIds);

  if (akError || !answerKeys) {
    throw new Error('Failed to load answer keys');
  }

  const keyMap = new Map<string, string>(
    answerKeys.map((k) => [k.question_id, k.correct_option_id])
  );

  // Fetch student's saved answers
  const { data: savedAnswers, error: ansError } = await admin
    .from('attempt_answers')
    .select('id, question_id, selected_option_id')
    .eq('attempt_id', attemptId);

  if (ansError) {
    throw new Error('Failed to load attempt answers');
  }

  const answerMap = new Map(
    (savedAnswers ?? []).map((a) => [a.question_id, a])
  );

  let correctCount = 0;
  let incorrectCount = 0;
  let unansweredCount = 0;

  // Grade each question and update attempt_answers.is_correct
  for (const qId of questionIds) {
    const saved = answerMap.get(qId);
    const correctOptionId = keyMap.get(qId);

    if (!saved || !saved.selected_option_id) {
      unansweredCount++;
      continue;
    }

    const isCorrect = Boolean(correctOptionId && saved.selected_option_id === correctOptionId);
    if (isCorrect) {
      correctCount++;
    } else {
      incorrectCount++;
    }

    await admin
      .from('attempt_answers')
      .update({ is_correct: isCorrect })
      .eq('id', saved.id);
  }

  const totalQuestions = questionIds.length;
  const scorePercentage =
    totalQuestions > 0
      ? Number(((correctCount / totalQuestions) * 100).toFixed(2))
      : 0;
  const passed = scorePercentage >= (quizConfig?.passing_percentage ?? 50);

  const now = new Date();
  const startedAt = new Date(attempt.started_at);
  const expiresAt = new Date(attempt.expires_at);
  const maxSeconds = quizConfig?.time_limit_seconds ?? 600;
  const rawElapsedSeconds = Math.max(
    0,
    Math.round((Math.min(now.getTime(), expiresAt.getTime()) - startedAt.getTime()) / 1000)
  );
  const timeTakenSeconds = Math.min(rawElapsedSeconds, maxSeconds);

  const finalStatus =
    options.markExpired || now.getTime() > expiresAt.getTime() + 5000
      ? 'expired'
      : 'submitted';

  const { data: updatedAttempt, error: updateError } = await admin
    .from('quiz_attempts')
    .update({
      status: finalStatus,
      submitted_at: now.toISOString(),
      total_questions: totalQuestions,
      correct_count: correctCount,
      incorrect_count: incorrectCount,
      unanswered_count: unansweredCount,
      score_percentage: scorePercentage,
      passed,
      time_taken_seconds: timeTakenSeconds,
    })
    .eq('id', attemptId)
    .eq('status', 'in_progress')
    .select('*')
    .single();

  if (updateError || !updatedAttempt) {
    // Handle race condition if another concurrent request finalized it
    const { data: existing } = await admin
      .from('quiz_attempts')
      .select('*')
      .eq('id', attemptId)
      .single();
    if (existing) {
      return existing as QuizAttempt;
    }
    throw new Error('Failed to finalize quiz attempt');
  }

  // Award coins atomically on the server (1 rewarded completion per subject per day)
  try {
    await admin.rpc('award_quiz_coins', {
      p_user_id: attempt.user_id,
      p_attempt_id: attemptId,
    });
  } catch {
    // Graceful fallback if gamification SQL has not been executed yet
  }

  return updatedAttempt as QuizAttempt;
}
