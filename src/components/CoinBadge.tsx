'use client';

import { Coins } from 'lucide-react';

export function CoinBadge({ balance, className = '' }: { balance: number; className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-400/30 text-amber-800 dark:text-amber-300 text-xs font-bold ${className}`}
      title="Quizora Coin Balance"
    >
      <Coins className="h-3.5 w-3.5 text-amber-500 dark:text-amber-400 shrink-0" />
      <span>{balance.toLocaleString()}</span>
    </span>
  );
}
