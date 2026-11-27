CREATE TABLE "ai_invocations" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "jobId" TEXT REFERENCES "ai_jobs"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  "configId" TEXT REFERENCES "ai_configs"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  "stage" TEXT NOT NULL,
  "model" TEXT NOT NULL,
  "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "finishedAt" TIMESTAMP(3),
  "httpStatus" INTEGER,
  "inputTokens" INTEGER,
  "outputTokens" INTEGER,
  "totalTokens" INTEGER,
  "cost" DECIMAL(65,30),
  "currency" TEXT
);
CREATE INDEX "ai_invocations_jobId_startedAt_idx" ON "ai_invocations"("jobId","startedAt");
