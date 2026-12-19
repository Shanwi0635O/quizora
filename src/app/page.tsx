import Link from 'next/link';
import {
  ArrowRight,
  Clock,
  CheckCircle2,
  Trophy,
  BarChart3,
  ShieldCheck,
  Layout,
  Code2,
  Terminal,
  Database,
  Network,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import { Logo } from '@/components/Logo';
import { HomeNavbar } from '@/components/HomeNavbar';
import { getCurrentUserWithProfile } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

const CATEGORY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  Layout,
  Code2,
  Terminal,
  Database,
  Network,
};

const FALLBACK_CATEGORIES = [
  {
    name: 'HTML and CSS',
    slug: 'html-and-css',
    description: 'Semantic markup, responsive layouts, Flexbox, Grid, and modern styling.',
    icon: 'Layout',
  },
  {
    name: 'JavaScript',
    slug: 'javascript',
    description: 'Core language fundamentals, closures, async programming, and DOM APIs.',
    icon: 'Code2',
  },
  {
    name: 'Python Programming',
    slug: 'python-programming',
    description: 'Data structures, functions, OOP, and Pythonic idioms.',
    icon: 'Terminal',
  },
  {
    name: 'Database Management Systems',
    slug: 'database-management-systems',
    description: 'Relational algebra, SQL queries, normalization, and transactions.',
    icon: 'Database',
  },
  {
    name: 'Computer Networks',
    slug: 'computer-networks',
    description: 'OSI model, TCP/IP, routing, DNS, HTTP, and network security.',
    icon: 'Network',
  },
];

export default async function LandingPage() {
  let initialUser: {
    id: string;
    name: string;
    coinBalance: number;
    equippedHatSlug: string | null;
  } | null = null;
  let categories = FALLBACK_CATEGORIES;

  try {
    const { user, profile } = await getCurrentUserWithProfile();
    if (user && profile) {
      initialUser = {
        id: user.id,
        name: profile.full_name,
        coinBalance: profile.coin_balance ?? 0,
        equippedHatSlug: profile.equipped_hat_slug ?? null,
      };
    }

    const admin = createAdminClient();
    const { data } = await admin
      .from('categories')
      .select('name, slug, description, icon')
      .order('name', { ascending: true });
    if (data && data.length > 0) {
      categories = data;
    }
  } catch {
    // Graceful fallback if environment variables or grants are not configured yet
  }

  const isLoggedIn = Boolean(initialUser);

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#090d1a] text-slate-900 dark:text-slate-100">
      <HomeNavbar initialUser={initialUser} />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-b from-indigo-50/70 via-white to-white dark:from-indigo-950/30 dark:via-[#090d1a] dark:to-[#090d1a] pt-16 pb-14 sm:pt-20 sm:pb-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-100 dark:border-indigo-400/30 text-indigo-700 dark:text-indigo-300 text-xs font-semibold mb-6">
              <Sparkles className="h-3.5 w-3.5" />
              Interactive Computer Science &amp; Engineering Assessments
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white max-w-4xl mx-auto leading-[1.1]">
              Test Your Knowledge.{' '}
              <span className="bg-gradient-to-r from-indigo-600 to-violet-600 dark:from-indigo-400 dark:to-violet-400 bg-clip-text text-transparent">
                Challenge Yourself.
              </span>
            </h1>

            <p className="mt-6 text-lg sm:text-xl text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
              Master core computer science subjects with timed 10-question quizzes, instant
              server-verified grading, detailed answer explanations, and coin rewards for your avatar.
            </p>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <Link
                href={isLoggedIn ? '/quizzes' : '/register'}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-semibold shadow-md shadow-indigo-200 dark:shadow-indigo-950/50 hover:shadow-lg hover:opacity-95 transition-all"
              >
                Start Quiz
                <ArrowRight className="h-4 w-4" />
              </Link>
              {!isLoggedIn && (
                <>
                  <Link
                    href="/login"
                    className="px-7 py-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                  >
                    Login
                  </Link>
                  <Link
                    href="/register"
                    className="px-7 py-3.5 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 font-semibold hover:bg-indigo-100 dark:hover:bg-indigo-500/25 transition-colors"
                  >
                    Create Free Account
                  </Link>
                </>
              )}
            </div>
          </div>
        </section>

        {/* Available Quiz Categories */}
        <section id="categories" className="py-16 sm:py-20 bg-slate-50 dark:bg-[#0c1224] border-y border-slate-200/70 dark:border-slate-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                Available Quiz Categories
              </h2>
              <p className="mt-3 text-slate-600 dark:text-slate-300">
                Choose from five foundational computer science and web development domains.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {categories.map((cat) => {
                const Icon = CATEGORY_ICONS[cat.icon] ?? BookOpen;
                return (
                  <div
                    key={cat.slug}
                    className="group bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm hover:shadow-md hover:border-indigo-200 dark:hover:border-indigo-500/40 transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="h-11 w-11 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-4 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                        <Icon className="h-5 w-5" />
                      </div>
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white">{cat.name}</h3>
                      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                        {cat.description}
                      </p>
                    </div>
                    <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400">10 MCQs • 10 Mins</span>
                      <Link
                        href={isLoggedIn ? `/quizzes?category=${cat.slug}` : '/login'}
                        className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700"
                      >
                        Explore <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="py-16 sm:py-20 bg-white dark:bg-[#090d1a]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">How It Works</h2>
              <p className="mt-3 text-slate-600 dark:text-slate-300">
                Get started in under a minute and track your improvement over time.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                {
                  step: '01',
                  title: 'Create Your Account',
                  description:
                    'Register with your name and email to unlock personalized dashboards, 100 welcome coins, and performance history.',
                },
                {
                  step: '02',
                  title: 'Take a Timed Quiz',
                  description:
                    'Answer 10 multiple-choice questions within 10 minutes. Your answers auto-save and restore even if you refresh.',
                },
                {
                  step: '03',
                  title: 'Earn Coins & Customize',
                  description:
                    'Receive instant server-calculated scores, earn coins for high scores, unlock hats in the Shop, and climb the leaderboard.',
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/70 p-7"
                >
                  <span className="inline-flex items-center justify-center h-10 w-10 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white font-bold text-sm mb-4">
                    {item.step}
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">{item.title}</h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-16 sm:py-20 bg-slate-50 dark:bg-[#0c1224] border-t border-slate-200/70 dark:border-slate-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                Built for Serious Learning
              </h2>
              <p className="mt-3 text-slate-600 dark:text-slate-300">
                Every feature is engineered for reliability, fairness, and clarity.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                {
                  icon: Clock,
                  title: 'Server-Enforced Timer',
                  desc: '10-minute countdown synced with server deadlines and automatic submission.',
                },
                {
                  icon: ShieldCheck,
                  title: 'Tamper-Proof Grading',
                  desc: 'Answer keys never leave the server before submission; scores are computed securely.',
                },
                {
                  icon: CheckCircle2,
                  title: 'Detailed Explanations',
                  desc: 'Understand why an answer is right or wrong with clear explanations after every quiz.',
                },
                {
                  icon: Trophy,
                  title: 'Live Leaderboard',
                  desc: 'Ranked by best percentage and fastest completion time without exposing private emails.',
                },
                {
                  icon: BarChart3,
                  title: 'Performance Analytics',
                  desc: 'Track average score, highest score, and attempt history on your student dashboard.',
                },
                {
                  icon: BookOpen,
                  title: 'Attempt Recovery',
                  desc: 'Selected answers are saved in real time so refreshing the page never loses your work.',
                },
                {
                  icon: Layout,
                  title: 'Question Palette',
                  desc: 'Jump to any question with clear answered and unanswered visual indicators.',
                },
                {
                  icon: Sparkles,
                  title: 'Coin Wallet & Hat Shop',
                  desc: 'Earn virtual coins for quiz mastery and unlock 15 illustrated avatar hats.',
                },
              ].map((feat) => {
                const Icon = feat.icon;
                return (
                  <div
                    key={feat.title}
                    className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm"
                  >
                    <div className="h-9 w-9 rounded-lg bg-violet-50 dark:bg-violet-500/15 text-violet-600 dark:text-violet-400 flex items-center justify-center mb-3">
                      <Icon className="h-4 w-4" />
                    </div>
                    <h3 className="font-semibold text-slate-900 dark:text-white">{feat.title}</h3>
                    <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{feat.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-white dark:bg-[#090d1a] border-t border-slate-200 dark:border-slate-800 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <Logo href="/" size="sm" />
          <p className="text-sm text-slate-500 dark:text-slate-400 text-center">
            Quizora – Online Quiz Application. Built with Next.js, TypeScript, Tailwind CSS &amp; Supabase.
          </p>
          <div className="flex items-center gap-5 text-sm text-slate-600 dark:text-slate-300">
            <Link href="/leaderboard" className="hover:text-indigo-600 dark:hover:text-indigo-400">
              Leaderboard
            </Link>
            {isLoggedIn ? (
              <>
                <Link href="/dashboard" className="hover:text-indigo-600 dark:hover:text-indigo-400">
                  Dashboard
                </Link>
                <Link href="/shop" className="hover:text-indigo-600 dark:hover:text-indigo-400">
                  Shop
                </Link>
              </>
            ) : (
              <>
                <Link href="/login" className="hover:text-indigo-600 dark:hover:text-indigo-400">
                  Login
                </Link>
                <Link href="/register" className="hover:text-indigo-600 dark:hover:text-indigo-400">
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}
