-- =============================================================================
-- Quizora - Admin Account Setup Script
-- Run this in the Supabase SQL Editor AFTER registering your account in the app.
-- Replace 'your-admin-email@example.com' with the exact registered email.
-- =============================================================================

UPDATE public.profiles
SET role = 'admin',
    updated_at = NOW()
WHERE id = (
  SELECT id
  FROM auth.users
  WHERE email = 'your-admin-email@example.com'
  LIMIT 1
);

-- Verify the promotion:
SELECT p.id, u.email, p.full_name, p.role, p.updated_at
FROM public.profiles p
JOIN auth.users u ON u.id = p.id
WHERE p.role = 'admin';
