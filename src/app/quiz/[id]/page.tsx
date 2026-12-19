'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Clock,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Send,
  ArrowLeft,
} from 'lucide-react';
import { Logo } from '@/components/Logo';
import { useToast } from '@/components/ToastProvider';
import { formatDuration } from '@/lib/format';
import type { Question, QuizAttempt } from '@/types/database';

interface QuizMeta {
  id: string;
  title: string;
  description: string;
  difficulty: string;
  time_limit_seconds: number;
  passing_percentage: number;
  category?: { name: string } | null;
}

export default function QuizEnginePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { showToast } = useToast();
  const quizId = params.id;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState<QuizAttempt | null>(null);
  const [quiz, setQuiz] = useState<QuizMeta | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState<number>(600);
  const [savingQuestionId, setSavingQuestionId] = useState<string | null>(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const submittedLockRef = useRef(false);
  const expiresAtMsRef = useRef<number>(0);

  // Start or resume quiz attempt
  useEffect(() => {
    let active = true;
    async function initQuiz() {
      setLoading(true);
      setError('');
      try {
        const res = await fetch(`/api/quizzes/${quizId}/start`, {
          method: 'POST',
        });
        const data = await res.json();

        if (!res.ok) {
          if (res.status === 401) {
            router.push(`/login?redirect=/quiz/${quizId}`);
            return;
          }
          throw new Error(data.error || 'Failed to start quiz.');
        }

        if (!active) return;

        setAttempt(data.attempt);
        setQuiz(data.quiz);
        setQuestions(data.questions ?? []);
        setSelectedAnswers(data.savedAnswers ?? {});

        // Sync countdown with server clock offset
        const serverNowMs = new Date(data.serverNow).getTime();
        const clientNowMs = Date.now();
        const clockOffset = serverNowMs - clientNowMs;
        const expiresMs = new Date(data.attempt.expires_at).getTime() - clockOffset;
        expiresAtMsRef.current = expiresMs;

        const initialRemaining = Math.max(0, Math.floor((expiresMs - Date.now()) / 1000));
        setSecondsLeft(initialRemaining);
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Unable to load quiz.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    initQuiz();
    return () => {
      active = false;
    };
  }, [quizId, router]);

  const submitQuiz = useCallback(
    async (autoExpired = false) => {
      if (!attempt || submittedLockRef.current) return;
      submittedLockRef.current = true;
      setSubmitting(true);
      setShowConfirmModal(false);

      try {
        const res = await fetch(`/api/attempts/${attempt.id}/submit`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ autoExpired }),
        });
        const data = await res.json();

        if (!res.ok && !data.alreadySubmitted) {
          submittedLockRef.current = false;
          setSubmitting(false);
          showToast(data.error || 'Failed to submit quiz.', 'error');
          return;
        }

        showToast(
          autoExpired ? 'Time expired! Quiz submitted automatically.' : 'Quiz submitted successfully!',
          autoExpired ? 'info' : 'success'
        );
        router.replace(`/results/${attempt.id}`);
      } catch {
        submittedLockRef.current = false;
        setSubmitting(false);
        showToast('Network error while submitting quiz.', 'error');
      }
    },
    [attempt, router, showToast]
  );

  // Countdown timer
  useEffect(() => {
    if (loading || !attempt || error) return;

    const timer = setInterval(() => {
      const remaining = Math.max(0, Math.floor((expiresAtMsRef.current - Date.now()) / 1000));
      setSecondsLeft(remaining);

      if (remaining <= 0 && !submittedLockRef.current) {
        clearInterval(timer);
        submitQuiz(true);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [loading, attempt, error, submitQuiz]);

  const handleSelectOption = async (questionId: string, optionId: string) => {
    if (!attempt || submitting) return;

    // Optimistic update
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: optionId }));
    setSavingQuestionId(questionId);

    try {
      const res = await fetch(`/api/attempts/${attempt.id}/answer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questionId, selectedOptionId: optionId }),
      });
      const data = await res.json();

      if (data.expired || data.alreadySubmitted) {
        submittedLockRef.current = true;
        showToast('Time expired. Redirecting to your results...', 'info');
        router.replace(`/results/${attempt.id}`);
        return;
      }

      if (!res.ok) {
        showToast(data.error || 'Could not save answer.', 'error');
      }
    } catch {
      showToast('Connection issue while saving answer.', 'error');
    } finally {
      setSavingQuestionId((curr) => (curr === questionId ? null : curr));
    }
  };

  const answeredCount = useMemo(
    () => questions.filter((q) => Boolean(selectedAnswers[q.id])).length,
    [questions, selectedAnswers]
  );

  const unansweredCount = questions.length - answeredCount;
  const currentQuestion = questions[currentIndex];
  const progressPct =
    questions.length > 0 ? Math.round((answeredCount / questions.length) * 100) : 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <Loader2 className="h-9 w-9 text-indigo-600 animate-spin mb-3" />
        <p className="text-sm font-medium text-slate-600">Preparing your quiz session...</p>
      </div>
    );
  }

  if (error || !quiz || questions.length === 0) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 max-w-md w-full text-center shadow-sm">
          <AlertTriangle className="h-10 w-10 text-amber-500 mx-auto mb-3" />
          <h1 className="text-lg font-bold text-slate-900">Unable to Start Quiz</h1>
          <p className="text-sm text-slate-600 mt-2">{error || 'No questions available.'}</p>
          <Link
            href="/dashboard"
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const isLowTime = secondsLeft <= 60;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#090d1a] flex flex-col">
      {/* Sticky Quiz Header */}
      <header className="sticky top-0 z-30 bg-white dark:bg-[#0c1224] border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <Logo href="/dashboard" size="sm" />
            <div className="hidden sm:block h-5 w-px bg-slate-200 dark:bg-slate-700" />
            <div className="min-w-0">
              <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{quiz.title}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {quiz.category?.name ?? 'Assessment'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl font-mono text-sm font-bold border ${
                isLowTime
                  ? 'bg-rose-50 border-rose-200 text-rose-700 animate-pulse'
                  : 'bg-indigo-50 border-indigo-200 text-indigo-700'
              }`}
            >
              <Clock className="h-4 w-4" />
              {formatDuration(secondsLeft)}
            </div>

            <button
              type="button"
              onClick={() => setShowConfirmModal(true)}
              disabled={submitting}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-semibold shadow-sm hover:opacity-95 disabled:opacity-60"
            >
              <Send className="h-3.5 w-3.5" />
              Submit
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="h-1.5 w-full bg-slate-100">
          <div
            className="h-full bg-gradient-to-r from-indigo-600 to-violet-600 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </header>

      {/* Main Quiz Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Question Card */}
          <div className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm">
            <div className="flex items-center justify-between gap-3 mb-5">
              <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-500/15 px-3 py-1 rounded-full">
                Question {currentIndex + 1} of {questions.length}
              </span>
              <div className="flex items-center gap-2">
                {savingQuestionId === currentQuestion.id && (
                  <span className="text-xs text-slate-400">Saving...</span>
                )}
                <span className="text-xs font-medium capitalize px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                  {currentQuestion.difficulty}
                </span>
              </div>
            </div>

            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-relaxed">
              {currentQuestion.question_text}
            </h2>

            {/* Options */}
            <div className="mt-6 space-y-3">
              {currentQuestion.options.map((opt, idx) => {
                const isSelected = selectedAnswers[currentQuestion.id] === opt.id;
                const letter = String.fromCharCode(65 + idx);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSelectOption(currentQuestion.id, opt.id)}
                    className={`w-full text-left flex items-start gap-3.5 p-4 rounded-xl border-2 transition-all ${
                      isSelected
                        ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-500/15 text-indigo-950 dark:text-white shadow-xs'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/70 text-slate-800 dark:text-slate-200'
                    }`}
                  >
                    <span
                      className={`h-7 w-7 rounded-lg text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 ${
                        isSelected
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {letter}
                    </span>
                    <span className="text-sm sm:text-base font-medium leading-relaxed flex-1">
                      {opt.option_text}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Navigation Buttons */}
            <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                disabled={currentIndex === 0}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </button>

              {currentIndex < questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700"
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowConfirmModal(true)}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-semibold hover:opacity-95"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Finish &amp; Submit
                </button>
              )}
            </div>
          </div>

          {/* Question Navigation Palette */}
          <aside className="lg:col-span-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-5">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Question Palette</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {answeredCount} of {questions.length} answered
              </p>
            </div>

            <div className="grid grid-cols-5 gap-2.5">
              {questions.map((q, idx) => {
                const isAnswered = Boolean(selectedAnswers[q.id]);
                const isCurrent = idx === currentIndex;
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setCurrentIndex(idx)}
                    className={`h-10 rounded-xl text-sm font-bold transition-all ${
                      isCurrent ? 'ring-2 ring-indigo-600 ring-offset-2 ' : ''
                    }${
                      isAnswered
                        ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <div className="pt-4 border-t border-slate-100 space-y-2 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <span className="h-3.5 w-3.5 rounded bg-indigo-600 inline-block" />
                <span>Answered ({answeredCount})</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-3.5 w-3.5 rounded bg-slate-200 inline-block" />
                <span>Unanswered ({unansweredCount})</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowConfirmModal(true)}
              disabled={submitting}
              className="w-full py-2.5 px-4 rounded-xl border border-indigo-200 bg-indigo-50 text-indigo-700 text-sm font-semibold hover:bg-indigo-100 transition-colors"
            >
              Submit Quiz Now
            </button>
          </aside>
        </div>
      </main>

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 shadow-xl">
            <h3 className="text-lg font-bold text-slate-900">Submit Quiz?</h3>
            <p className="mt-2 text-sm text-slate-600">
              You have answered <span className="font-semibold text-slate-900">{answeredCount}</span>{' '}
              out of <span className="font-semibold text-slate-900">{questions.length}</span>{' '}
              questions.
              {unansweredCount > 0 && (
                <span className="block mt-1 text-amber-700 font-medium">
                  {unansweredCount} question{unansweredCount > 1 ? 's' : ''} remain unanswered.
                </span>
              )}
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                disabled={submitting}
                className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Continue Quiz
              </button>
              <button
                type="button"
                onClick={() => submitQuiz(false)}
                disabled={submitting}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-semibold hover:opacity-95 disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  'Confirm Submit'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
