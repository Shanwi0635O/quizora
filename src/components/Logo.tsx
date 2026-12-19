import Link from 'next/link';
import { Sparkles } from 'lucide-react';

export function Logo({ href = '/', size = 'md' }: { href?: string; size?: 'sm' | 'md' | 'lg' }) {
  const iconBox =
    size === 'sm' ? 'h-8 w-8 rounded-lg' : size === 'lg' ? 'h-11 w-11 rounded-xl' : 'h-9 w-9 rounded-xl';
  const iconSize = size === 'sm' ? 'h-4 w-4' : size === 'lg' ? 'h-6 w-6' : 'h-5 w-5';
  const textSize = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <Link href={href} className="inline-flex items-center gap-2.5 group focus:outline-none">
      <span
        className={`${iconBox} bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center shadow-sm group-hover:shadow-md transition-shadow`}
      >
        <Sparkles className={iconSize} />
      </span>
      <span className={`${textSize} font-bold tracking-tight text-slate-900 dark:text-white`}>
        Quiz<span className="text-indigo-600 dark:text-indigo-400">ora</span>
      </span>
    </Link>
  );
}
