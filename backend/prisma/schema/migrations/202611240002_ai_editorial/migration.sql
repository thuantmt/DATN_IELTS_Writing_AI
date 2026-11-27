-- CreateTable
CREATE TABLE "ai_conversations" (
    "id" TEXT NOT NULL,
    "essayId" TEXT NOT NULL,
    "essayVersionId" TEXT,
    "revision" INTEGER,
    "contextKey" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_conversations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ai_jobs" (
    "id" TEXT NOT NULL,
    "ownerId" TEXT NOT NULL,
    "essayVersionId" TEXT,
    "conversationId" TEXT,
    "operationKey" TEXT NOT NULL,
    "requestHash" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'queued',
    "stage" TEXT NOT NULL,
    "question" TEXT,
    "selectedText" TEXT,
    "input" JSONB NOT NULL,
    "scoring" JSONB,
    "explanation" JSONB,
    "answer" TEXT,
    "partialAnswer" TEXT,
    "errorCode" TEXT,
    "model" TEXT NOT NULL,
    "providerBase" TEXT NOT NULL,
    "promptVersion" TEXT NOT NULL,
    "rubricVersion" TEXT NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "lease" TEXT,
    "leaseUntil" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_jobs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "editorial_assignments" (
    "id" TEXT NOT NULL,
    "authorId" TEXT NOT NULL,
    "assignedById" TEXT NOT NULL,
    "task" TEXT NOT NULL,
    "brief" TEXT NOT NULL,
    "dueAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "questionVersionId" TEXT,

    CONSTRAINT "editorial_assignments_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ai_conversations_essayId_contextKey_key" ON "ai_conversations"("essayId", "contextKey");

-- CreateIndex
CREATE INDEX "ai_jobs_ownerId_createdAt_idx" ON "ai_jobs"("ownerId", "createdAt");

-- CreateIndex
CREATE INDEX "ai_jobs_conversationId_createdAt_idx" ON "ai_jobs"("conversationId", "createdAt");

-- CreateIndex
CREATE INDEX "ai_jobs_status_leaseUntil_idx" ON "ai_jobs"("status", "leaseUntil");

-- CreateIndex
CREATE UNIQUE INDEX "ai_jobs_ownerId_operationKey_key" ON "ai_jobs"("ownerId", "operationKey");

-- CreateIndex
CREATE UNIQUE INDEX "editorial_assignments_questionVersionId_key" ON "editorial_assignments"("questionVersionId");

-- AddForeignKey
ALTER TABLE "ai_conversations" ADD CONSTRAINT "ai_conversations_essayId_fkey" FOREIGN KEY ("essayId") REFERENCES "essays"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_conversations" ADD CONSTRAINT "ai_conversations_essayVersionId_fkey" FOREIGN KEY ("essayVersionId") REFERENCES "essay_versions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_jobs" ADD CONSTRAINT "ai_jobs_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_jobs" ADD CONSTRAINT "ai_jobs_essayVersionId_fkey" FOREIGN KEY ("essayVersionId") REFERENCES "essay_versions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_jobs" ADD CONSTRAINT "ai_jobs_conversationId_fkey" FOREIGN KEY ("conversationId") REFERENCES "ai_conversations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "editorial_assignments" ADD CONSTRAINT "editorial_assignments_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "editorial_assignments" ADD CONSTRAINT "editorial_assignments_assignedById_fkey" FOREIGN KEY ("assignedById") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "editorial_assignments" ADD CONSTRAINT "editorial_assignments_questionVersionId_fkey" FOREIGN KEY ("questionVersionId") REFERENCES "question_versions"("id") ON DELETE SET NULL ON UPDATE CASCADE;
