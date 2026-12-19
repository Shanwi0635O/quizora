'use client';

import React from 'react';
import { HatIllustration } from '@/components/HatIllustration';

interface AvatarWithHatProps {
  name?: string;
  hatSlug?: string | null;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AvatarWithHatProps['size']>, string> = {
  xs: 'h-8 w-8',
  sm: 'h-10 w-10',
  md: 'h-14 w-14',
  lg: 'h-20 w-20',
  xl: 'h-28 w-28',
};

/**
 * Per-hat percentage positioning inside the square avatar box (viewBox 0..100).
 * Hairline sits at y ≈ 27%–31%, head hair diameter is ≈ 48% (x: 26%..74%).
 * Each HatIllustration uses viewBox="0 0 120 72" (height = 0.6 × width).
 */
const HAT_OFFSETS: Record<string, { width: string; top: string; left: string }> = {
  'baseball-cap':           { width: '84%', top: '-12%', left: '49%' },
  'beanie':                 { width: '80%', top: '-12%', left: '50%' },
  'bucket-hat':             { width: '90%', top: '-13%', left: '50%' },
  'cowboy-hat':             { width: '98%', top: '-15%', left: '50%' },
  'party-hat':              { width: '78%', top: '-19%', left: '50%' },
  'detective-hat':          { width: '92%', top: '-13%', left: '50%' },
  'pirate-hat':             { width: '96%', top: '-14%', left: '50%' },
  'wizard-hat':             { width: '98%', top: '-22%', left: '50%' },
  'astronaut-helmet':       { width: '84%', top: '-9%',  left: '50%' },
  'viking-helmet':          { width: '94%', top: '-15%', left: '50%' },
  'golden-crown':           { width: '78%', top: '-13%', left: '50%' },
  'samurai-helmet':         { width: '94%', top: '-15%', left: '50%' },
  'phoenix-crown':          { width: '90%', top: '-15%', left: '50%' },
  'galaxy-helmet':          { width: '88%', top: '-11%', left: '50%' },
  'legendary-dragon-crown': { width: '96%', top: '-16%', left: '50%' },
};

const DEFAULT_HAT_OFFSET = { width: '86%', top: '-13%', left: '50%' };

/**
 * Original illustrated default avatar with optional equipped hat overlay.
 */
export function AvatarWithHat({
  name = 'Student',
  hatSlug,
  size = 'md',
  className = '',
}: AvatarWithHatProps) {
  const boxClass = SIZE_CLASSES[size];
  const offset = (hatSlug && HAT_OFFSETS[hatSlug]) || DEFAULT_HAT_OFFSET;

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${boxClass} ${className}`}
      title={name}
    >
      {/* Original Illustrated Avatar SVG */}
      <svg
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full rounded-full shadow-xs border-2 border-indigo-200 dark:border-indigo-500/40 bg-gradient-to-br from-indigo-100 to-violet-100 dark:from-indigo-950 dark:to-violet-950"
      >
        {/* Shoulders / Collar */}
        <path d="M18 98C20 75 34 66 50 66C66 66 80 75 82 98H18Z" fill="#4F46E5" />
        <path d="M40 67L50 78L60 67" fill="#E0E7FF" />

        {/* Neck */}
        <rect x="43" y="54" width="14" height="14" rx="6" fill="#FDBA74" />

        {/* Hair Back */}
        <circle cx="50" cy="39" r="24" fill="#312E81" />

        {/* Ears */}
        <circle cx="28" cy="44" r="5" fill="#FDBA74" />
        <circle cx="72" cy="44" r="5" fill="#FDBA74" />

        {/* Face */}
        <circle cx="50" cy="43" r="21" fill="#FED7AA" />

        {/* Hair Front */}
        <path d="M30 37C33 23 45 19 56 21C64 22 70 28 70 36C62 31 44 29 30 37Z" fill="#312E81" />

        {/* Eyes */}
        <circle cx="42" cy="43" r="2.6" fill="#1E1B4B" />
        <circle cx="58" cy="43" r="2.6" fill="#1E1B4B" />
        <circle cx="42.8" cy="42.2" r="0.9" fill="#FFFFFF" />
        <circle cx="58.8" cy="42.2" r="0.9" fill="#FFFFFF" />

        {/* Cheeks */}
        <circle cx="36" cy="49" r="3" fill="#FDA4AF" fillOpacity="0.55" />
        <circle cx="64" cy="49" r="3" fill="#FDA4AF" fillOpacity="0.55" />

        {/* Friendly Smile */}
        <path
          d="M43 51C46 55 54 55 57 51"
          stroke="#9A3412"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </svg>

      {/* Equipped Hat Overlay — scaled proportionally to the avatar box */}
      {hatSlug && (
        <div
          className="absolute pointer-events-none"
          style={{
            width: offset.width,
            top: offset.top,
            left: offset.left,
            transform: 'translateX(-50%)',
          }}
        >
          <HatIllustration slug={hatSlug} className="w-full h-auto block drop-shadow-sm" />
        </div>
      )}
    </div>
  );
}
