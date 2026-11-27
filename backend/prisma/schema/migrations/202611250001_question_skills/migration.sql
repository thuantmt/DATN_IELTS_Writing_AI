ALTER TABLE "question_versions"
  ADD COLUMN "skills" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  ADD CONSTRAINT "question_skills_match_task" CHECK (
    "skills" <@ CASE WHEN "task" = 'Task 1'
      THEN ARRAY['TA', 'CC', 'LR', 'GRA']::TEXT[]
      ELSE ARRAY['TR', 'CC', 'LR', 'GRA']::TEXT[] END
  );

-- Classify the original WritePath course materials. Other existing versions
-- retain an empty list until an author chooses skills for a later revision.
UPDATE "question_versions" AS q
SET "skills" = curriculum.skills
FROM (VALUES
  ('q1', ARRAY['TR', 'CC']),
  ('q2', ARRAY['TA', 'LR']),
  ('q3', ARRAY['TR', 'CC']),
  ('q4', ARRAY['TR', 'GRA']),
  ('q5', ARRAY['TR', 'LR']),
  ('q6', ARRAY['TA', 'GRA']),
  ('q7', ARRAY['TR', 'CC'])
) AS curriculum(question_id, skills)
WHERE q."questionId" = curriculum.question_id AND q.id = curriculum.question_id || '-v1'
  AND q."versionNo" = 1 AND q."authorId" IS NULL AND q."source" LIKE 'WritePath · %';
