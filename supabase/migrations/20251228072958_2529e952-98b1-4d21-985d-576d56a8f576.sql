-- Add videos array column to modules table (replaces single video_url)
-- Each video object will have: url, title, is_locked (admin controls)
ALTER TABLE public.modules 
ADD COLUMN videos jsonb NOT NULL DEFAULT '[]'::jsonb;

-- Migrate existing video_url data to new videos array
UPDATE public.modules 
SET videos = jsonb_build_array(
  jsonb_build_object(
    'id', gen_random_uuid()::text,
    'url', video_url,
    'title', 'Video 1',
    'is_locked', false
  )
)
WHERE video_url IS NOT NULL AND video_url != '';

-- Update student_progress to track individual video completions
ALTER TABLE public.student_progress 
ADD COLUMN videos_completed jsonb NOT NULL DEFAULT '[]'::jsonb;