-- =============================================================================
-- Quizora - Reusable Template for Adding New Questions via Supabase SQL Editor
-- =============================================================================
--
-- HOW TO USE:
-- 1. Open your Supabase Dashboard -> SQL Editor.
-- 2. Choose the target subject slug from the list below:
--      - 'html-and-css'
--      - 'javascript'
--      - 'python-programming'
--      - 'database-management-systems'
--      - 'computer-networks'
-- 3. Copy the DO $$ ... END $$; block below (or duplicate the PERFORM lines
--    inside it to add multiple questions at once).
-- 4. Set:
--      - v_category_slug : target subject slug
--      - p_question_text : your question text (avoid duplicates)
--      - p_difficulty    : 'easy', 'medium', or 'hard'
--      - p_opt0 .. p_opt3: the 4 answer choices
--      - p_correct_index : 0 for opt0, 1 for opt1, 2 for opt2, or 3 for opt3
--      - p_explanation   : short explanation shown after quiz submission
-- 5. Click "Run" in the Supabase SQL Editor.
--
-- NOTE: This script automatically finds the active quiz for the chosen subject,
-- skips duplicate question_text entries, assigns the next order_index, inserts
-- all 4 options into public.question_options, and stores the correct answer
-- securely in public.answer_keys.
-- =============================================================================

CREATE OR REPLACE FUNCTION pg_temp.add_quiz_question(
  p_category_slug TEXT,
  p_question_text TEXT,
  p_difficulty TEXT,
  p_opt0 TEXT,
  p_opt1 TEXT,
  p_opt2 TEXT,
  p_opt3 TEXT,
  p_correct_index INTEGER,
  p_explanation TEXT
) RETURNS VOID
LANGUAGE plpgsql
AS $$
DECLARE
  v_quiz_id UUID;
  v_next_order INTEGER;
  v_q_id UUID;
  v_opt0_id UUID;
  v_opt1_id UUID;
  v_opt2_id UUID;
  v_opt3_id UUID;
  v_correct_id UUID;
BEGIN
  -- 1. Validate inputs
  IF p_difficulty NOT IN ('easy', 'medium', 'hard') THEN
    RAISE EXCEPTION 'Invalid difficulty "%". Must be easy, medium, or hard.', p_difficulty;
  END IF;

  IF p_correct_index NOT BETWEEN 0 AND 3 THEN
    RAISE EXCEPTION 'Invalid correct_index %. Must be 0, 1, 2, or 3.', p_correct_index;
  END IF;

  -- 2. Locate the active quiz for the requested subject category
  SELECT q.id INTO v_quiz_id
  FROM public.quizzes q
  JOIN public.categories c ON c.id = q.category_id
  WHERE c.slug = p_category_slug
    AND q.is_archived = FALSE
  ORDER BY q.created_at ASC
  LIMIT 1;

  IF v_quiz_id IS NULL THEN
    RAISE EXCEPTION 'No active quiz found for category slug "%".', p_category_slug;
  END IF;

  -- 3. Prevent duplicate questions in the same quiz
  IF EXISTS (
    SELECT 1 FROM public.questions
    WHERE quiz_id = v_quiz_id
      AND LOWER(TRIM(question_text)) = LOWER(TRIM(p_question_text))
  ) THEN
    RAISE NOTICE 'Skipped duplicate question: %', p_question_text;
    RETURN;
  END IF;

  -- 4. Compute the next order_index
  SELECT COALESCE(MAX(order_index), 0) + 1 INTO v_next_order
  FROM public.questions
  WHERE quiz_id = v_quiz_id;

  -- 5. Insert question
  INSERT INTO public.questions (quiz_id, question_text, difficulty, order_index)
  VALUES (v_quiz_id, TRIM(p_question_text), p_difficulty, v_next_order)
  RETURNING id INTO v_q_id;

  -- 6. Insert 4 options
  INSERT INTO public.question_options (question_id, option_text, option_index)
  VALUES (v_q_id, TRIM(p_opt0), 0) RETURNING id INTO v_opt0_id;

  INSERT INTO public.question_options (question_id, option_text, option_index)
  VALUES (v_q_id, TRIM(p_opt1), 1) RETURNING id INTO v_opt1_id;

  INSERT INTO public.question_options (question_id, option_text, option_index)
  VALUES (v_q_id, TRIM(p_opt2), 2) RETURNING id INTO v_opt2_id;

  INSERT INTO public.question_options (question_id, option_text, option_index)
  VALUES (v_q_id, TRIM(p_opt3), 3) RETURNING id INTO v_opt3_id;

  -- 7. Map and store the correct answer + explanation in answer_keys
  v_correct_id := CASE p_correct_index
    WHEN 0 THEN v_opt0_id
    WHEN 1 THEN v_opt1_id
    WHEN 2 THEN v_opt2_id
    ELSE v_opt3_id
  END;

  INSERT INTO public.answer_keys (question_id, correct_option_id, explanation)
  VALUES (v_q_id, v_correct_id, TRIM(p_explanation));

  RAISE NOTICE 'Added question #% to %: %', v_next_order, p_category_slug, p_question_text;
END;
$$;

-- =============================================================================
-- EXAMPLE: Add a new question to any subject (edit values below and run)
-- =============================================================================
DO $$
BEGIN
  PERFORM pg_temp.add_quiz_question(
    'javascript',                                         -- Subject slug
    'Which method converts a JSON string into a JavaScript object?', -- Question
    'easy',                                               -- Difficulty: easy | medium | hard
    'JSON.stringify()',                                   -- Option 0
    'JSON.parse()',                                       -- Option 1 (correct -> index 1)
    'JSON.toObject()',                                    -- Option 2
    'Object.fromJSON()',                                  -- Option 3
    1,                                                    -- Correct option index (0-3)
    'JSON.parse() parses a JSON string and constructs the corresponding JavaScript value or object.'
  );
END $$;
