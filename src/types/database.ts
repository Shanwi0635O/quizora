export type UserRole = 'student' | 'admin';
export type QuizDifficulty = 'beginner' | 'intermediate' | 'advanced';
export type QuestionDifficulty = 'easy' | 'medium' | 'hard';
export type AttemptStatus = 'in_progress' | 'submitted' | 'expired';
export type HatRarity = 'common' | 'rare' | 'epic';
export type CoinTransactionType = 'welcome_bonus' | 'quiz_reward' | 'hat_purchase';

export interface Profile {
  id: string;
  full_name: string;
  role: UserRole;
  equipped_hat_id?: string | null;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  created_at: string;
}

export interface Quiz {
  id: string;
  category_id: string;
  title: string;
  description: string;
  difficulty: QuizDifficulty;
  time_limit_seconds: number;
  passing_percentage: number;
  is_published: boolean;
  is_archived: boolean;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  categories?: Category | null;
  question_count?: number;
}

export interface QuestionOption {
  id: string;
  question_id: string;
  option_text: string;
  option_index: number;
}

export interface Question {
  id: string;
  quiz_id: string;
  question_text: string;
  difficulty: QuestionDifficulty;
  order_index: number;
  options: QuestionOption[];
}

export interface QuizAttempt {
  id: string;
  quiz_id: string;
  user_id: string;
  status: AttemptStatus;
  started_at: string;
  expires_at: string;
  submitted_at: string | null;
  total_questions: number;
  correct_count: number;
  incorrect_count: number;
  unanswered_count: number;
  score_percentage: number;
  passed: boolean;
  time_taken_seconds: number;
  created_at: string;
}

export interface AttemptAnswer {
  id: string;
  attempt_id: string;
  question_id: string;
  selected_option_id: string | null;
  is_correct: boolean | null;
  updated_at: string;
}

export interface ReviewQuestion extends Question {
  selected_option_id: string | null;
  correct_option_id: string | null;
  is_correct: boolean;
  explanation: string;
}

export interface LeaderboardEntry {
  rank: number;
  user_id: string;
  student_name: string;
  equipped_hat_slug?: string | null;
  quiz_id: string;
  quiz_title: string;
  score_percentage: number;
  time_taken_seconds: number;
  submitted_at: string;
}

export interface Hat {
  id: string;
  slug: string;
  name: string;
  description: string;
  rarity: HatRarity;
  price: number;
  sort_order: number;
}

export interface UserWallet {
  user_id: string;
  balance: number;
  total_earned: number;
  total_spent: number;
  welcome_bonus_claimed: boolean;
}

export interface CoinTransaction {
  id: string;
  user_id: string;
  amount: number;
  type: CoinTransactionType;
  description: string;
  reference_id: string | null;
  created_at: string;
}

export interface QuizRewardSummary {
  coins_awarded: number;
  correct_coins: number;
  completion_bonus: number;
  score_bonus: number;
  already_rewarded_today: boolean;
  new_balance: number;
}
