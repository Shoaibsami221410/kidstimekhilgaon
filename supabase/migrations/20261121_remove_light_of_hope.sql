-- =========================================================================
-- MIGRATION: 20261121_remove_light_of_hope.sql
-- DESCRIPTION: Remove all references to "Light of Hope Ltd." from database
-- =========================================================================

-- 1. Clean up page_content where id = 'home_about'
UPDATE public.page_content
SET content = jsonb_set(
    content,
    '{description}',
    to_jsonb(replace(content->>'description', ' by Light of Hope Ltd.', ''))
)
WHERE id = 'home_about'
  AND content->>'description' LIKE '%Light of Hope%';

-- 2. Clean up any other page_content descriptions if present
UPDATE public.page_content
SET content = jsonb_set(
    content,
    '{description}',
    to_jsonb(replace(content->>'description', 'Light of Hope Ltd.', 'Kids Time'))
)
WHERE content->>'description' LIKE '%Light of Hope Ltd.%';
