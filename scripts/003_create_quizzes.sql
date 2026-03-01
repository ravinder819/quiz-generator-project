-- Create quizzes table
CREATE TABLE IF NOT EXISTS public.quizzes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  difficulty TEXT CHECK (difficulty IN ('easy', 'medium', 'hard')) DEFAULT 'medium',
  source_filename TEXT,
  source_text TEXT,
  detected_topics JSONB,
  ai_summary TEXT,
  questions JSONB NOT NULL,
  question_count INTEGER NOT NULL DEFAULT 0,
  is_public BOOLEAN DEFAULT false,
  share_slug TEXT UNIQUE,
  study_mode_enabled BOOLEAN DEFAULT true,
  time_limit INTEGER,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.quizzes ENABLE ROW LEVEL SECURITY;

-- Owners can do everything
CREATE POLICY "quizzes_select_own" ON public.quizzes FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "quizzes_insert_own" ON public.quizzes FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "quizzes_update_own" ON public.quizzes FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "quizzes_delete_own" ON public.quizzes FOR DELETE USING (auth.uid() = user_id);

-- Public quizzes readable by anyone
CREATE POLICY "quizzes_public_read" ON public.quizzes FOR SELECT USING (is_public = true);
