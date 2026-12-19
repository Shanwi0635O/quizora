'use client';

import React from 'react';

interface HatIllustrationProps {
  slug?: string | null;
  className?: string;
}

/**
 * 15 original vector SVG hat illustrations designed to fit the Quizora avatar.
 * ViewBox 0 0 120 72 so hats sit naturally on the avatar's head or stand alone in /shop.
 */
export function HatIllustration({ slug, className = 'w-20 h-12' }: HatIllustrationProps) {
  if (!slug) return null;

  return (
    <svg
      viewBox="0 0 120 72"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {slug === 'baseball-cap' && (
        <g>
          <path d="M26 50C26 28 42 16 60 16C78 16 94 28 94 50H26Z" fill="#2563EB" />
          <path d="M60 16C70 16 78 28 78 50H42C42 28 50 16 60 16Z" fill="#3B82F6" />
          <circle cx="60" cy="15" r="4" fill="#1D4ED8" />
          <path d="M24 49C36 45 86 45 106 54C95 58 64 58 24 53V49Z" fill="#1E40AF" />
          <circle cx="60" cy="34" r="6" fill="#EFF6FF" />
          <path d="M57 34L59 36L64 31" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}

      {slug === 'beanie' && (
        <g>
          <circle cx="60" cy="13" r="8" fill="#F97316" />
          <path d="M26 48C26 27 40 16 60 16C80 16 94 27 94 48H26Z" fill="#EA580C" />
          <path d="M38 24C44 31 44 40 44 48M60 17V48M82 24C76 31 76 40 76 48" stroke="#C2410C" strokeWidth="2.5" strokeLinecap="round" />
          <rect x="23" y="44" width="74" height="14" rx="7" fill="#FB923C" />
          <path d="M34 45V57M47 45V57M60 45V57M73 45V57M86 45V57" stroke="#EA580C" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}

      {slug === 'bucket-hat' && (
        <g>
          <path d="M32 42L38 19C44 15 76 15 82 19L88 42H32Z" fill="#0D9488" />
          <rect x="33" y="36" width="54" height="6" fill="#14B8A6" />
          <path d="M16 55C22 43 34 40 60 40C86 40 98 43 104 55C84 59 36 59 16 55Z" fill="#0F766E" />
        </g>
      )}

      {slug === 'cowboy-hat' && (
        <g>
          <path d="M34 45L41 18C47 14 54 20 60 20C66 20 73 14 79 18L86 45H34Z" fill="#92400E" />
          <rect x="35" y="39" width="50" height="6" fill="#F59E0B" />
          <rect x="55" y="38" width="10" height="8" rx="2" fill="#FDE68A" />
          <path d="M12 46C24 55 40 48 60 48C80 48 96 55 108 46C104 55 88 60 60 60C32 60 16 55 12 46Z" fill="#78350F" />
        </g>
      )}

      {slug === 'party-hat' && (
        <g>
          <path d="M60 8L31 54H89L60 8Z" fill="#EC4899" />
          <path d="M51 22L73 30L43 36L80 44L35 50" stroke="#FDE047" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="60" cy="8" r="6" fill="#FACC15" />
          <ellipse cx="60" cy="54" rx="31" ry="5" fill="#BE185D" />
        </g>
      )}

      {slug === 'detective-hat' && (
        <g>
          <path d="M27 48C29 26 42 16 60 16C78 16 91 26 93 48H27Z" fill="#78716C" />
          <path d="M44 19C49 28 49 38 49 48M76 19C71 28 71 38 71 48" stroke="#57534E" strokeWidth="2.5" />
          <path d="M14 50C26 43 44 43 60 45C76 43 94 43 106 50C92 56 76 56 60 53C44 56 28 56 14 50Z" fill="#44403C" />
          <path d="M54 15C57 10 63 10 66 15" stroke="#44403C" strokeWidth="3" strokeLinecap="round" />
        </g>
      )}

      {slug === 'pirate-hat' && (
        <g>
          <path d="M14 50C20 26 38 14 60 14C82 14 100 26 106 50C88 57 32 57 14 50Z" fill="#1E293B" />
          <path d="M16 49C36 42 84 42 104 49" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
          <circle cx="60" cy="31" r="7" fill="#F8FAFC" />
          <circle cx="57.5" cy="30" r="1.4" fill="#0F172A" />
          <circle cx="62.5" cy="30" r="1.4" fill="#0F172A" />
          <path d="M52 40L68 34M52 34L68 40" stroke="#F8FAFC" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      )}

      {slug === 'wizard-hat' && (
        <g>
          <path d="M62 4L30 50H90L62 4Z" fill="#4338CA" />
          <path d="M62 4L50 50H76L62 4Z" fill="#4F46E5" />
          <ellipse cx="60" cy="52" rx="44" ry="8" fill="#312E81" />
          <path d="M32 46H88" stroke="#FACC15" strokeWidth="4" />
          <path d="M58 22L60 27L65 27L61 30L62 35L58 32L54 35L55 30L51 27L56 27L58 22Z" fill="#FDE047" />
          <circle cx="44" cy="38" r="2.2" fill="#FDE047" />
          <circle cx="74" cy="33" r="2" fill="#FDE047" />
        </g>
      )}

      {slug === 'astronaut-helmet' && (
        <g>
          <path d="M22 54C22 25 38 12 60 12C82 12 98 25 98 54H22Z" fill="#E2E8F0" />
          <rect x="28" y="22" width="64" height="30" rx="14" fill="#0EA5E9" />
          <path d="M36 28C44 24 54 24 62 27" stroke="#BAE6FD" strokeWidth="3" strokeLinecap="round" />
          <circle cx="23" cy="40" r="5" fill="#94A3B8" />
          <circle cx="97" cy="40" r="5" fill="#94A3B8" />
          <rect x="26" y="51" width="68" height="7" rx="3.5" fill="#CBD5E1" />
        </g>
      )}

      {slug === 'viking-helmet' && (
        <g>
          <path d="M28 38C14 34 10 20 18 10C18 22 24 28 33 30Z" fill="#F8FAFC" />
          <path d="M92 38C106 34 110 20 102 10C102 22 96 28 87 30Z" fill="#F8FAFC" />
          <path d="M28 50C28 28 42 16 60 16C78 16 92 28 92 50H28Z" fill="#64748B" />
          <rect x="56" y="16" width="8" height="34" fill="#94A3B8" />
          <rect x="25" y="45" width="70" height="8" rx="3" fill="#475569" />
          <circle cx="34" cy="49" r="2" fill="#E2E8F0" />
          <circle cx="60" cy="49" r="2" fill="#E2E8F0" />
          <circle cx="86" cy="49" r="2" fill="#E2E8F0" />
        </g>
      )}

      {slug === 'golden-crown' && (
        <g>
          <path d="M22 52L18 20L40 34L60 12L80 34L102 20L98 52H22Z" fill="#F59E0B" />
          <path d="M24 52L21 25L40 36L60 16L80 36L99 25L96 52H24Z" fill="#FBBF24" />
          <rect x="21" y="47" width="78" height="9" rx="3" fill="#D97706" />
          <circle cx="60" cy="36" r="4.5" fill="#EF4444" />
          <circle cx="39" cy="40" r="3.5" fill="#3B82F6" />
          <circle cx="81" cy="40" r="3.5" fill="#10B981" />
          <circle cx="18" cy="19" r="3" fill="#FDE047" />
          <circle cx="60" cy="11" r="3.5" fill="#FDE047" />
          <circle cx="102" cy="19" r="3" fill="#FDE047" />
        </g>
      )}

      {slug === 'samurai-helmet' && (
        <g>
          <path d="M18 54L28 32C32 18 45 14 60 14C75 14 88 18 92 32L102 54H18Z" fill="#1E1B4B" />
          <path d="M30 48C30 28 42 18 60 18C78 18 90 28 90 48H30Z" fill="#312E81" />
          <path d="M60 28L42 10L54 22L60 8L66 22L78 10L60 28Z" fill="#FACC15" />
          <rect x="26" y="44" width="68" height="7" rx="2" fill="#DC2626" />
        </g>
      )}

      {slug === 'phoenix-crown' && (
        <g>
          <path d="M20 50C14 34 22 18 36 22C34 12 48 10 60 22C72 10 86 12 84 22C98 18 106 34 100 50H20Z" fill="#EA580C" />
          <path d="M30 50C28 34 40 24 60 10C80 24 92 34 90 50H30Z" fill="#F97316" />
          <path d="M44 50C44 36 52 26 60 18C68 26 76 36 76 50H44Z" fill="#FACC15" />
          <rect x="24" y="47" width="72" height="8" rx="4" fill="#B91C1C" />
          <circle cx="60" cy="42" r="4.5" fill="#FEF08A" />
        </g>
      )}

      {slug === 'galaxy-helmet' && (
        <g>
          <path d="M24 54C24 25 39 12 60 12C81 12 96 25 96 54H24Z" fill="#4C1D95" />
          <ellipse cx="60" cy="36" rx="28" ry="15" fill="#1E1B4B" />
          <path d="M36 32C48 25 72 25 84 32" stroke="#C084FC" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="46" cy="37" r="2" fill="#FDE047" />
          <circle cx="64" cy="33" r="1.5" fill="#38BDF8" />
          <circle cx="74" cy="40" r="2" fill="#F472B6" />
          <ellipse cx="60" cy="38" rx="38" ry="7" stroke="#A855F7" strokeWidth="2.5" transform="rotate(-10 60 38)" />
        </g>
      )}

      {slug === 'legendary-dragon-crown' && (
        <g>
          <path d="M12 36L28 22L36 38L12 36Z" fill="#7C3AED" />
          <path d="M108 36L92 22L84 38L108 36Z" fill="#7C3AED" />
          <path d="M24 52L22 22L44 36L60 8L76 36L98 22L96 52H24Z" fill="#F59E0B" />
          <path d="M32 52L34 30L48 40L60 16L72 40L86 30L88 52H32Z" fill="#FCD34D" />
          <rect x="24" y="47" width="72" height="9" rx="3" fill="#6D28D9" />
          <polygon points="60,26 65,36 60,44 55,36" fill="#EC4899" />
          <circle cx="40" cy="51" r="2.5" fill="#38BDF8" />
          <circle cx="80" cy="51" r="2.5" fill="#38BDF8" />
        </g>
      )}
    </svg>
  );
}
