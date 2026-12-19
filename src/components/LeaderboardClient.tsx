'use client';

import React, { useEffect, useState } from 'react';
import { Trophy, Medal, Clock, Filter, Loader2 } from 'lucide-react';
import { AvatarWithHat } from '@/components/AvatarWithHat';
import { formatReadableDuration } from '@/lib/format';
import type { LeaderboardEntry } from '@/types/database';

interface QuizOption {
  id: string;
  title: string;
}

export function LeaderboardClient({
  initialEntries,
  quizzes,
}: {
  initialEntries: LeaderboardEntry[];
  quizzes: QuizOption[];
}) {
  const [entries, setEntries] = useState<LeaderboardEntry[]>(initialEntries);
  const [selectedQuiz, setSelectedQuiz] = useState('all');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (selectedQuiz === 'all') {
      setEntries(initialEntries);
      return;
    }

    let active = true;
    async function loadFiltered() {
      setLoading(true);
      try {
        const res = await fetch(`/api/leaderboard?quizId=${encodeURIComponent(selectedQuiz)}`);
        const data = await res.json();
        if (active && res.ok) {
          setEntries(data.leaderboard ?? []);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadFiltered();
    return () => {
      active = false;
    };
  }, [selectedQuiz, initialEntries]);

  const topThree = entries.slice(0, 3);

  const podiumColors = [
    'from-amber-400 to-amber-500 text-white border-amber-200 bg-amber-50/40',
    'from-slate-400 to-slate-500 text-white border-slate-200 bg-slate-50/60',
    'from-orange-400 to-orange-500 text-white border-orange-200 bg-orange-50/40',
  ];

  return (
    <div className="space-y-6">
      {/* Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
        <div className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-300">
          <Trophy className="h-4 w-4 text-amber-500" />
          <span>Ranked by highest percentage, then fastest completion time</span>
        </div>

        <div className="relative sm:w-72">
          <Filter className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <select
            value={selectedQuiz}
            onChange={(e) => setSelectedQuiz(e.target.value)}
            aria-label="Filter leaderboard by quiz"
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="all">All Quizzes</option>
            {quizzes.map((q) => (
              <option key={q.id} value={q.id}>
                {q.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-12 flex items-center justify-center">
          <Loader2 className="h-6 w-6 text-indigo-600 animate-spin" />
        </div>
      ) : entries.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center shadow-sm">
          <p className="text-base font-semibold text-slate-900 dark:text-white">No leaderboard entries yet</p>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Be the first student to complete this quiz and claim the #1 rank!
          </p>
        </div>
      ) : (
        <>
          {/* Top 3 Podium Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {topThree.map((entry, idx) => (
              <div
                key={`${entry.user_id}-${entry.quiz_id}-${entry.rank}`}
                className={`rounded-2xl border p-5 shadow-sm dark:bg-slate-900 dark:border-slate-800 ${podiumColors[idx]
                  .split(' ')
                  .slice(3)
                  .join(' ')}`}
              >
                <div className="flex items-center justify-between mb-3">
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-gradient-to-r ${podiumColors[idx]
                      .split(' ')
                      .slice(0, 3)
                      .join(' ')}`}
                  >
                    <Medal className="h-3.5 w-3.5" />
                    Rank #{entry.rank}
                  </span>
                  <span className="text-xl font-extrabold text-slate-900 dark:text-white">
                    {entry.score_percentage}%
                  </span>
                </div>
                <div className="flex items-center gap-3 mt-1">
                  <AvatarWithHat
                    name={entry.student_name}
                    hatSlug={entry.equipped_hat_slug ?? null}
                    size="sm"
                  />
                  <div className="min-w-0">
                    <p className="text-base font-bold text-slate-900 dark:text-white truncate">{entry.student_name}</p>
                    <p className="text-xs text-slate-600 dark:text-slate-400 truncate mt-0.5">{entry.quiz_title}</p>
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t border-slate-200/70 dark:border-slate-800 flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
                  <Clock className="h-3.5 w-3.5 text-slate-400" />
                  <span>Completed in {formatReadableDuration(entry.time_taken_seconds)}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Full Table */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <th className="py-3.5 px-5">Rank</th>
                    <th className="py-3.5 px-4">Student</th>
                    <th className="py-3.5 px-4">Quiz</th>
                    <th className="py-3.5 px-4">Best Score</th>
                    <th className="py-3.5 px-5 text-right">Time Taken</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                  {entries.map((entry) => (
                    <tr
                      key={`${entry.user_id}-${entry.quiz_id}-${entry.rank}`}
                      className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40"
                    >
                      <td className="py-3.5 px-5 font-bold text-slate-900 dark:text-white">#{entry.rank}</td>
                      <td className="py-3.5 px-4 font-semibold text-slate-900 dark:text-white">
                        <div className="flex items-center gap-2.5">
                          <AvatarWithHat
                            name={entry.student_name}
                            hatSlug={entry.equipped_hat_slug ?? null}
                            size="xs"
                          />
                          <span>{entry.student_name}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">{entry.quiz_title}</td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-50 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300">
                          {entry.score_percentage}%
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-right text-slate-600 dark:text-slate-300">
                        {formatReadableDuration(entry.time_taken_seconds)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
