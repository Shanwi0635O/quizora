# Quizora – Online Quiz Application

A modern, full-stack, responsive online quiz and assessment platform built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Supabase (PostgreSQL + Auth + Row Level Security)**, and **Vercel**.

---

## Project Overview

**Quizora** enables students to test their knowledge across core Computer Science and Web Development subjects through timed 10-question multiple-choice quizzes. The platform enforces quiz deadlines and calculates scores strictly on the server, protects answer keys until submission, provides detailed post-quiz explanations, tracks personal performance history, and offers an Administrator Studio for full CRUD management of quizzes, questions, and student results.

---

## Objectives

1. Provide a secure, responsive, and user-friendly online assessment platform for students.
2. Implement real authentication and role-based access control (`student` vs `admin`) using Supabase Auth and PostgreSQL Row Level Security (RLS).
3. Ensure assessment integrity via server-side timer enforcement, server-side grading, and isolated `answer_keys` storage.
4. Support seamless attempt recovery so refreshing the browser during an active quiz restores saved answers and remaining time.
5. Deliver real-time leaderboards, personal analytics, and an intuitive Admin Dashboard for quiz management.

---

## Features

### Student Features
- **Landing Page**: Hero section, subject categories, How It Works guide, and feature highlights.
- **Authentication**: Registration (with name, email, password), login, logout, persistent sessions, and email confirmation handling.
- **Student Dashboard**: Personalized welcome, total quizzes attempted, average score, highest score, Recharts performance trend, recent attempts, and searchable/filterable quiz catalog.
- **Interactive Quiz Engine**:
  - 10 MCQs with 4 options each and 10-minute server-synced countdown timer
  - Progress bar, question numbering, Previous/Next navigation, and question palette
  - Real-time answer auto-save and automatic restoration on page refresh
  - Confirmation modal before submission and automatic submission on timer expiry
  - Duplicate submission prevention
- **Result & Review Page**: Circular score indicator, Pass/Fail status (50% threshold), breakdown of correct/incorrect/unanswered, time taken, and question-by-question review with explanations.
- **Leaderboard**: Ranked by best percentage and shortest completion time, filterable by quiz (with privacy protection—no emails exposed).
- **User Profile**: View and edit display name, view personal stats and quiz history.

### Administrator Features
- **Protected Admin Dashboard**: Overview of total registered students, total quizzes, total attempts, and recent activity.
- **Quiz Management**: Create, edit, publish/unpublish, archive/restore, and delete quizzes.
- **Question Manager**: Add, edit, and delete MCQs with 4 options, correct answer selection, difficulty level, and explanation.
- **Student Results**: View and filter all student quiz attempts.

---

## Technology Stack

| Layer | Technology |
| --- | --- |
| Frontend Framework | Next.js 14 (App Router), React 18, TypeScript |
| Styling & Icons | Tailwind CSS, Lucide React |
| Data Visualization | Recharts |
| Backend APIs | Next.js Route Handlers (`src/app/api/*`) |
| Database & Auth | Supabase PostgreSQL, Supabase Auth, Row Level Security |
| Deployment | Vercel |
| Version Control | Git & GitHub |

---

## Folder Structure

```text
online-quiz-application/
├── docs/
│   ├── DATABASE_DESIGN.md
│   ├── PROJECT_REPORT.md
│   └── VIVA_QUESTIONS.md
├── supabase/
│   ├── schema.sql          # Tables, indexes, triggers, and RLS policies
│   ├── seed.sql            # 5 categories, 5 quizzes, 50 MCQs, 200 options
│   └── admin-setup.sql     # SQL script to promote a user to admin
├── src/
│   ├── app/
│   │   ├── api/            # Next.js Route Handlers (student + admin APIs)
│   │   ├── admin/          # Admin dashboard, quiz CRUD, and results pages
│   │   ├── auth/callback/  # Supabase email confirmation callback
│   │   ├── dashboard/      # Student dashboard
│   │   ├── history/        # Student attempt history
│   │   ├── leaderboard/    # Public/student leaderboard
│   │   ├── login/          # Login page
│   │   ├── profile/        # User profile page
│   │   ├── quiz/[id]/      # Interactive quiz engine
│   │   ├── quizzes/        # Quiz catalog with search & category filter
│   │   ├── register/       # Registration page
│   │   ├── results/[attemptId]/ # Score & answer review page
│   │   ├── not-found.tsx   # Custom 404 page
│   │   └── page.tsx        # Landing page
│   ├── components/         # Reusable UI components (AppShell, ToastProvider, etc.)
│   ├── lib/                # Supabase clients, auth helpers, grading engine
│   ├── types/              # TypeScript interfaces
│   └── middleware.ts       # Route protection & session refresh
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

---

## Database Design

The PostgreSQL database in Supabase consists of 8 relational tables:

1. `profiles` — User display names and roles (`student` | `admin`), linked to `auth.users`.
2. `categories` — Quiz subject categories.
3. `quizzes` — Quiz metadata, time limits, passing threshold, publish/archive flags.
4. `questions` — Questions belonging to quizzes.
5. `question_options` — Four options (`option_index` 0–3) per question.
6. `answer_keys` — Isolated table storing `correct_option_id` and `explanation` (RLS restricts access strictly to admins).
7. `quiz_attempts` — Tracks active/submitted/expired attempts, deadlines (`expires_at`), and server-calculated scores.
8. `attempt_answers` — Stores student selections during and after an attempt.

See [docs/DATABASE_DESIGN.md](docs/DATABASE_DESIGN.md) for the full schema and ER diagram.

---

## Installation Instructions

1. **Clone the repository**
   ```bash
   git clone https://github.com/<your-username>/quizora-online-quiz-application.git
   cd quizora-online-quiz-application
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   Copy `.env.example` to `.env.local` and fill in your Supabase project credentials:
   ```bash
   cp .env.example .env.local
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Environment Variable Configuration

Create `.env.local` (never commit this file to Git):

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## Supabase Setup

1. Create a free project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** in your Supabase dashboard.
3. Run `supabase/schema.sql` first to create tables, indexes, triggers, and RLS policies.
4. Run `supabase/seed.sql` second to load the 5 prebuilt quizzes and 50 MCQs.
5. In **Authentication -> URL Configuration**, add:
   - Site URL: `http://localhost:3000` (update to your Vercel URL in production)
   - Redirect URLs: `http://localhost:3000/auth/callback` and `https://your-app.vercel.app/auth/callback`

---

## Admin Account Setup

Students cannot assign themselves admin roles. To create an admin account:

1. Register a normal account through `/register` in the application.
2. Open `supabase/admin-setup.sql`, replace `your-admin-email@example.com` with your registered email, and run it in the **Supabase SQL Editor**.
3. Log out and log back in to access `/admin`.

---

## API Documentation

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Service health check |
| `GET` | `/api/quizzes` | Public | List published, non-archived quizzes |
| `POST` | `/api/quizzes/[id]/start` | Authenticated | Start or resume an active quiz attempt |
| `POST` | `/api/attempts/[attemptId]/answer` | Owner | Save/update selected option during attempt |
| `POST` | `/api/attempts/[attemptId]/submit` | Owner | Submit attempt and calculate score on server |
| `GET` | `/api/attempts/[attemptId]/result` | Owner / Admin | Get final score and post-submission answer review |
| `GET` | `/api/leaderboard` | Public | Ranked top scores (best % then fastest time) |
| `GET` / `PATCH` | `/api/profile` | Authenticated | Get or update user display name |
| `GET` | `/api/admin/stats` | Admin | Platform counts and recent attempts |
| `GET` / `POST` | `/api/admin/quizzes` | Admin | List all quizzes or create a new quiz |
| `GET` / `PATCH` / `DELETE` | `/api/admin/quizzes/[id]` | Admin | View, edit, publish/archive, or delete quiz |
| `POST` | `/api/admin/quizzes/[id]/questions` | Admin | Add a new question with 4 options |
| `PATCH` / `DELETE` | `/api/admin/questions/[questionId]` | Admin | Edit or delete a question |
| `GET` | `/api/admin/results` | Admin | View all student quiz attempts |

---

## Vercel Deployment Instructions

1. Push this repository to GitHub.
2. Import the repository in [vercel.com](https://vercel.com).
3. Add the four environment variables from `.env.example` in **Project Settings -> Environment Variables** (set `NEXT_PUBLIC_APP_URL` to your `https://<your-project>.vercel.app` URL).
4. Click **Deploy**.
5. Update Supabase **Authentication -> URL Configuration** with your live Vercel URL.

---

## Screenshots

- *Landing Page* — Hero section, categories, and features
- *Student Dashboard* — Statistics cards, Recharts performance trend, and quiz browser
- *Quiz Engine* — Countdown timer, question palette, and progress bar
- *Result Review* — Circular score indicator and answer explanations
- *Admin Studio* — Quiz and question management

---

## Live Website Link

- Live URL: *Pending deployment (add your Vercel URL here after deploying)*

---

## Future Enhancements

- Timed question-level analytics and topic-wise weak-area recommendations
- CSV/JSON bulk question import for administrators
- Certificate generation (PDF) on passing a quiz
- Multi-language support and dark mode

---

## Author

- **Name**: `[Your Full Name]`
- **Roll Number / Student ID**: `[Your Roll Number]`
- **Course**: Full Stack Development
- **Submission Date**: 19 December 2026
