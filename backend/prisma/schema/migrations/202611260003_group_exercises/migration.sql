CREATE TABLE "group_exercises" (
  "id" TEXT PRIMARY KEY,
  "enrollmentId" TEXT NOT NULL REFERENCES "enrollments"("id") ON UPDATE CASCADE,
  "teacherId" TEXT NOT NULL REFERENCES "users"("id") ON UPDATE CASCADE,
  "questionVersionId" TEXT NOT NULL REFERENCES "question_versions"("id") ON UPDATE CASCADE,
  "key" TEXT NOT NULL,
  "instruction" TEXT NOT NULL,
  "answer" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "submittedAt" TIMESTAMP(3)
);
CREATE UNIQUE INDEX "group_exercises_teacherId_key_key" ON "group_exercises"("teacherId","key");
CREATE INDEX "group_exercises_enrollmentId_idx" ON "group_exercises"("enrollmentId");
