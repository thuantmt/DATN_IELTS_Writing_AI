-- CreateTable
CREATE TABLE `ai_conversations` (
    `id` VARCHAR(191) NOT NULL,
    `essayId` VARCHAR(191) NOT NULL,
    `essayVersionId` VARCHAR(191) NULL,
    `revision` INTEGER NULL,
    `contextKey` VARCHAR(191) NOT NULL,
    `text` LONGTEXT NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `ai_conversations_essayId_contextKey_key`(`essayId`, `contextKey`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_bin;

-- CreateTable
CREATE TABLE `ai_jobs` (
    `id` VARCHAR(191) NOT NULL,
    `ownerId` VARCHAR(191) NOT NULL,
    `essayVersionId` VARCHAR(191) NULL,
    `conversationId` VARCHAR(191) NULL,
    `operationKey` VARCHAR(191) NOT NULL,
    `requestHash` VARCHAR(191) NOT NULL,
    `kind` VARCHAR(191) NOT NULL,
    `status` VARCHAR(191) NOT NULL DEFAULT 'queued',
    `stage` VARCHAR(191) NOT NULL,
    `question` LONGTEXT NULL,
    `selectedText` LONGTEXT NULL,
    `input` JSON NOT NULL,
    `scoring` JSON NULL,
    `explanation` JSON NULL,
    `answer` LONGTEXT NULL,
    `partialAnswer` LONGTEXT NULL,
    `errorCode` VARCHAR(191) NULL,
    `model` VARCHAR(191) NOT NULL,
    `providerBase` LONGTEXT NOT NULL,
    `promptVersion` VARCHAR(191) NOT NULL,
    `rubricVersion` VARCHAR(191) NOT NULL,
    `configId` VARCHAR(191) NULL,
    `attempts` INTEGER NOT NULL DEFAULT 0,
    `lease` VARCHAR(191) NULL,
    `leaseUntil` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `ai_jobs_ownerId_createdAt_idx`(`ownerId`, `createdAt`),
    INDEX `ai_jobs_conversationId_createdAt_idx`(`conversationId`, `createdAt`),
    INDEX `ai_jobs_status_leaseUntil_idx`(`status`, `leaseUntil`),
    UNIQUE INDEX `ai_jobs_ownerId_operationKey_key`(`ownerId`, `operationKey`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_bin;

-- CreateTable
CREATE TABLE `editorial_assignments` (
    `id` VARCHAR(191) NOT NULL,
    `authorId` VARCHAR(191) NOT NULL,
    `assignedById` VARCHAR(191) NOT NULL,
    `task` VARCHAR(191) NOT NULL,
    `brief` LONGTEXT NOT NULL,
    `dueAt` DATETIME(3) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `questionVersionId` VARCHAR(191) NULL,

    UNIQUE INDEX `editorial_assignments_questionVersionId_key`(`questionVersionId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_bin;

-- CreateTable
CREATE TABLE `editorial_events` (
    `id` VARCHAR(191) NOT NULL,
    `actorId` VARCHAR(191) NOT NULL,
    `questionVersionId` VARCHAR(191) NOT NULL,
    `action` LONGTEXT NOT NULL,
    `reason` LONGTEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_bin;

-- CreateTable
CREATE TABLE `taxonomy_items` (
    `id` VARCHAR(191) NOT NULL,
    `kind` VARCHAR(191) NOT NULL,
    `code` VARCHAR(191) NOT NULL,
    `label` LONGTEXT NOT NULL,
    `active` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `taxonomy_items_kind_code_key`(`kind`, `code`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_bin;

-- CreateTable
CREATE TABLE `ai_configs` (
    `id` VARCHAR(191) NOT NULL,
    `label` LONGTEXT NOT NULL,
    `model` VARCHAR(191) NOT NULL,
    `instructions` LONGTEXT NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `createdById` VARCHAR(191) NOT NULL,
    `testedAt` DATETIME(3) NULL,
    `testedTask` VARCHAR(191) NULL,
    `activatedAt` DATETIME(3) NULL,
    `active` BOOLEAN NOT NULL DEFAULT false,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_bin;

-- CreateTable
CREATE TABLE `ai_invocations` (
    `id` VARCHAR(191) NOT NULL,
    `jobId` VARCHAR(191) NULL,
    `configId` VARCHAR(191) NULL,
    `stage` VARCHAR(191) NOT NULL,
    `model` VARCHAR(191) NOT NULL,
    `startedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `finishedAt` DATETIME(3) NULL,
    `httpStatus` INTEGER NULL,
    `inputTokens` INTEGER NULL,
    `outputTokens` INTEGER NULL,
    `totalTokens` INTEGER NULL,
    `cost` DECIMAL(65, 30) NULL,
    `currency` VARCHAR(191) NULL,

    INDEX `ai_invocations_jobId_startedAt_idx`(`jobId`, `startedAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_bin;

-- CreateTable
CREATE TABLE `users` (
    `id` VARCHAR(191) NOT NULL,
    `email` VARCHAR(254) NOT NULL,
    `displayName` VARCHAR(191) NOT NULL,
    `passwordHash` VARCHAR(191) NOT NULL,
    `role` VARCHAR(191) NOT NULL DEFAULT 'learner',
    `active` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `users_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_bin;

-- CreateTable
CREATE TABLE `sessions` (
    `id` VARCHAR(191) NOT NULL,
    `tokenHash` VARCHAR(191) NOT NULL,
    `csrfHash` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `expiresAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `sessions_tokenHash_key`(`tokenHash`),
    INDEX `sessions_userId_idx`(`userId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_bin;

-- CreateTable
CREATE TABLE `password_resets` (
    `tokenHash` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `expiresAt` DATETIME(3) NOT NULL,

    INDEX `password_resets_userId_idx`(`userId`),
    PRIMARY KEY (`tokenHash`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_bin;

-- CreateTable
CREATE TABLE `teacher_permissions` (
    `userId` VARCHAR(191) NOT NULL,
    `task` VARCHAR(191) NOT NULL,
    `author` BOOLEAN NOT NULL DEFAULT false,
    `review` BOOLEAN NOT NULL DEFAULT false,
    `mark` BOOLEAN NOT NULL DEFAULT false,

    PRIMARY KEY (`userId`, `task`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_bin;

-- CreateTable
CREATE TABLE `account_events` (
    `id` VARCHAR(191) NOT NULL,
    `actorId` VARCHAR(191) NOT NULL,
    `subjectId` VARCHAR(191) NOT NULL,
    `reason` LONGTEXT NOT NULL,
    `action` LONGTEXT NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_bin;

-- CreateTable
CREATE TABLE `products` (
    `id` VARCHAR(191) NOT NULL,
    `kind` VARCHAR(191) NOT NULL,
    `title` LONGTEXT NOT NULL,
    `credits` INTEGER NOT NULL,
    `durationDays` INTEGER NULL,
    `task` VARCHAR(191) NULL,
    `groupId` VARCHAR(191) NULL,

    UNIQUE INDEX `products_kind_key`(`kind`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_bin;

-- CreateTable
CREATE TABLE `course_groups` (
    `id` VARCHAR(191) NOT NULL,
    `name` LONGTEXT NOT NULL,
    `courseTitle` LONGTEXT NOT NULL,
    `teacherId` VARCHAR(191) NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_bin;

-- CreateTable
CREATE TABLE `orders` (
    `id` VARCHAR(191) NOT NULL,
    `learnerId` VARCHAR(191) NOT NULL,
    `productId` VARCHAR(191) NOT NULL,
    `key` VARCHAR(191) NOT NULL,
    `status` VARCHAR(191) NOT NULL DEFAULT 'pending',
    `kind` VARCHAR(191) NOT NULL,
    `title` LONGTEXT NOT NULL,
    `credits` INTEGER NOT NULL,
    `durationDays` INTEGER NULL,
    `task` VARCHAR(191) NULL,
    `groupId` VARCHAR(191) NULL,
    `reference` LONGTEXT NULL,
    `reason` LONGTEXT NULL,
    `handledById` VARCHAR(191) NULL,
    `handledAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `orders_learnerId_key_key`(`learnerId`, `key`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_bin;

-- CreateTable
CREATE TABLE `enrollments` (
    `id` VARCHAR(191) NOT NULL,
    `learnerId` VARCHAR(191) NOT NULL,
    `groupId` VARCHAR(191) NOT NULL,
    `orderId` VARCHAR(191) NOT NULL,
    `startsAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `expiresAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `enrollments_orderId_key`(`orderId`),
    INDEX `enrollments_learnerId_groupId_expiresAt_idx`(`learnerId`, `groupId`, `expiresAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_bin;

-- CreateTable
CREATE TABLE `group_exercises` (
    `id` VARCHAR(191) NOT NULL,
    `enrollmentId` VARCHAR(191) NOT NULL,
    `teacherId` VARCHAR(191) NOT NULL,
    `questionVersionId` VARCHAR(191) NOT NULL,
    `key` VARCHAR(191) NOT NULL,
    `instruction` LONGTEXT NOT NULL,
    `answer` LONGTEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `submittedAt` DATETIME(3) NULL,

    INDEX `group_exercises_enrollmentId_idx`(`enrollmentId`),
    UNIQUE INDEX `group_exercises_teacherId_key_key`(`teacherId`, `key`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_bin;

-- CreateTable
CREATE TABLE `credit_grants` (
    `id` VARCHAR(191) NOT NULL,
    `learnerId` VARCHAR(191) NOT NULL,
    `orderId` VARCHAR(191) NOT NULL,
    `kind` VARCHAR(191) NOT NULL,
    `task` VARCHAR(191) NULL,
    `issued` INTEGER NOT NULL,
    `remaining` INTEGER NOT NULL,
    `expiresAt` DATETIME(3) NULL,

    UNIQUE INDEX `credit_grants_orderId_key`(`orderId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_bin;

-- CreateTable
CREATE TABLE `credit_ledger` (
    `id` VARCHAR(191) NOT NULL,
    `grantId` VARCHAR(191) NOT NULL,
    `eventKey` VARCHAR(191) NOT NULL,
    `reviewId` VARCHAR(191) NULL,
    `delta` INTEGER NOT NULL,
    `reason` LONGTEXT NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `credit_ledger_eventKey_key`(`eventKey`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_bin;

-- CreateTable
CREATE TABLE `assignments` (
    `id` VARCHAR(191) NOT NULL,
    `groupId` VARCHAR(191) NOT NULL,
    `questionVersionId` VARCHAR(191) NOT NULL,
    `title` LONGTEXT NOT NULL,
    `week` INTEGER NOT NULL,
    `mode` VARCHAR(191) NOT NULL DEFAULT 'practice',
    `opensAt` DATETIME(3) NULL,
    `dueAt` DATETIME(3) NULL,

    UNIQUE INDEX `assignments_groupId_week_key`(`groupId`, `week`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_bin;

-- CreateTable
CREATE TABLE `assignment_submissions` (
    `id` VARCHAR(191) NOT NULL,
    `assignmentId` VARCHAR(191) NOT NULL,
    `enrollmentId` VARCHAR(191) NOT NULL,
    `learnerId` VARCHAR(191) NOT NULL,
    `essayVersionId` VARCHAR(191) NOT NULL,
    `submittedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `assignment_submissions_assignmentId_enrollmentId_key`(`assignmentId`, `enrollmentId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_bin;

-- CreateTable
CREATE TABLE `review_requests` (
    `id` VARCHAR(191) NOT NULL,
    `learnerId` VARCHAR(191) NOT NULL,
    `essayVersionId` VARCHAR(191) NOT NULL,
    `creditGrantId` VARCHAR(191) NOT NULL,
    `assignedTeacherId` VARCHAR(191) NOT NULL,
    `key` VARCHAR(191) NOT NULL,
    `task` VARCHAR(191) NOT NULL,
    `status` VARCHAR(191) NOT NULL DEFAULT 'waiting',
    `reason` LONGTEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `dueAt` DATETIME(3) NOT NULL,
    `returnedAt` DATETIME(3) NULL,

    INDEX `review_requests_essayVersionId_status_idx`(`essayVersionId`, `status`),
    UNIQUE INDEX `review_requests_learnerId_key_key`(`learnerId`, `key`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_bin;

-- CreateTable
CREATE TABLE `review_events` (
    `id` VARCHAR(191) NOT NULL,
    `reviewId` VARCHAR(191) NOT NULL,
    `actorId` VARCHAR(191) NOT NULL,
    `action` LONGTEXT NOT NULL,
    `reason` LONGTEXT NOT NULL,
    `teacherId` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_bin;

-- CreateTable
CREATE TABLE `teacher_evaluations` (
    `reviewId` VARCHAR(191) NOT NULL,
    `scores` JSON NOT NULL,
    `evidence` LONGTEXT NOT NULL,
    `note` LONGTEXT NOT NULL,
    `suggestion` LONGTEXT NOT NULL,
    `publishedAt` DATETIME(3) NULL,

    PRIMARY KEY (`reviewId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_bin;

-- CreateTable
CREATE TABLE `support_tickets` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `questionId` VARCHAR(191) NULL,
    `jobId` VARCHAR(191) NULL,
    `resolvedById` VARCHAR(191) NULL,
    `text` LONGTEXT NOT NULL,
    `status` VARCHAR(191) NOT NULL DEFAULT 'open',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `resolvedAt` DATETIME(3) NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_bin;

-- CreateTable
CREATE TABLE `support_attachments` (
    `ticketId` VARCHAR(191) NOT NULL,
    `name` LONGTEXT NOT NULL,
    `mime` VARCHAR(191) NOT NULL,
    `bytes` MEDIUMBLOB NOT NULL,

    PRIMARY KEY (`ticketId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_bin;

-- CreateTable
CREATE TABLE `questions` (
    `id` VARCHAR(191) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_bin;

-- CreateTable
CREATE TABLE `question_versions` (
    `id` VARCHAR(191) NOT NULL,
    `questionId` VARCHAR(191) NOT NULL,
    `versionNo` INTEGER NOT NULL,
    `title` LONGTEXT NOT NULL,
    `task` VARCHAR(191) NOT NULL,
    `type` VARCHAR(191) NOT NULL,
    `topic` VARCHAR(191) NOT NULL,
    `skills` JSON NOT NULL DEFAULT (JSON_ARRAY()),
    `prompt` LONGTEXT NOT NULL,
    `source` LONGTEXT NOT NULL,
    `rights` LONGTEXT NULL,
    `imageUrl` LONGTEXT NULL,
    `referenceData` JSON NULL,
    `premium` BOOLEAN NOT NULL DEFAULT false,
    `status` VARCHAR(191) NOT NULL DEFAULT 'draft',
    `authorId` VARCHAR(191) NULL,
    `reviewerId` VARCHAR(191) NULL,
    `rationale` LONGTEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `question_versions_status_task_idx`(`status`, `task`),
    UNIQUE INDEX `question_versions_questionId_versionNo_key`(`questionId`, `versionNo`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_bin;

-- CreateTable
CREATE TABLE `assessment_sessions` (
    `id` VARCHAR(191) NOT NULL,
    `learnerId` VARCHAR(191) NOT NULL,
    `purpose` VARCHAR(191) NOT NULL,
    `startedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `deadline` DATETIME(3) NOT NULL,
    `submittedAt` DATETIME(3) NULL,

    INDEX `assessment_sessions_submittedAt_deadline_idx`(`submittedAt`, `deadline`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_bin;

-- CreateTable
CREATE TABLE `essays` (
    `id` VARCHAR(191) NOT NULL,
    `learnerId` VARCHAR(191) NOT NULL,
    `questionVersionId` VARCHAR(191) NOT NULL,
    `assessmentSessionId` VARCHAR(191) NULL,
    `mode` VARCHAR(191) NOT NULL DEFAULT 'practice',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `essays_learnerId_createdAt_idx`(`learnerId`, `createdAt`),
    UNIQUE INDEX `essays_assessmentSessionId_questionVersionId_key`(`assessmentSessionId`, `questionVersionId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_bin;

-- CreateTable
CREATE TABLE `drafts` (
    `essayId` VARCHAR(191) NOT NULL,
    `text` LONGTEXT NOT NULL DEFAULT (''),
    `outline` LONGTEXT NOT NULL DEFAULT (''),
    `revision` INTEGER NOT NULL DEFAULT 0,
    `savedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`essayId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_bin;

-- CreateTable
CREATE TABLE `essay_versions` (
    `id` VARCHAR(191) NOT NULL,
    `essayId` VARCHAR(191) NOT NULL,
    `versionNo` INTEGER NOT NULL,
    `parentVersionId` VARCHAR(191) NULL,
    `draftRevision` INTEGER NOT NULL,
    `text` LONGTEXT NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `contentHash` VARCHAR(191) NOT NULL,

    UNIQUE INDEX `essay_versions_essayId_versionNo_key`(`essayId`, `versionNo`),
    UNIQUE INDEX `essay_versions_essayId_draftRevision_key`(`essayId`, `draftRevision`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_bin;

-- CreateTable
CREATE TABLE `version_submission_keys` (
    `id` VARCHAR(191) NOT NULL,
    `learnerId` VARCHAR(191) NOT NULL,
    `key` VARCHAR(191) NOT NULL,
    `fingerprint` VARCHAR(191) NOT NULL,
    `versionId` VARCHAR(191) NOT NULL,

    UNIQUE INDEX `version_submission_keys_learnerId_key_key`(`learnerId`, `key`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_bin;

-- CreateTable
CREATE TABLE `learner_preferences` (
    `learnerId` VARCHAR(191) NOT NULL,
    `targetBand` DOUBLE NOT NULL DEFAULT 7,
    `feedbackLanguage` VARCHAR(191) NOT NULL DEFAULT 'vi',

    PRIMARY KEY (`learnerId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_bin;

-- AddForeignKey
ALTER TABLE `ai_conversations` ADD CONSTRAINT `ai_conversations_essayId_fkey` FOREIGN KEY (`essayId`) REFERENCES `essays`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ai_conversations` ADD CONSTRAINT `ai_conversations_essayVersionId_fkey` FOREIGN KEY (`essayVersionId`) REFERENCES `essay_versions`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ai_jobs` ADD CONSTRAINT `ai_jobs_ownerId_fkey` FOREIGN KEY (`ownerId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ai_jobs` ADD CONSTRAINT `ai_jobs_essayVersionId_fkey` FOREIGN KEY (`essayVersionId`) REFERENCES `essay_versions`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ai_jobs` ADD CONSTRAINT `ai_jobs_conversationId_fkey` FOREIGN KEY (`conversationId`) REFERENCES `ai_conversations`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ai_jobs` ADD CONSTRAINT `ai_jobs_configId_fkey` FOREIGN KEY (`configId`) REFERENCES `ai_configs`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `editorial_assignments` ADD CONSTRAINT `editorial_assignments_authorId_fkey` FOREIGN KEY (`authorId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `editorial_assignments` ADD CONSTRAINT `editorial_assignments_assignedById_fkey` FOREIGN KEY (`assignedById`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `editorial_assignments` ADD CONSTRAINT `editorial_assignments_questionVersionId_fkey` FOREIGN KEY (`questionVersionId`) REFERENCES `question_versions`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `editorial_events` ADD CONSTRAINT `editorial_events_actorId_fkey` FOREIGN KEY (`actorId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `editorial_events` ADD CONSTRAINT `editorial_events_questionVersionId_fkey` FOREIGN KEY (`questionVersionId`) REFERENCES `question_versions`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ai_invocations` ADD CONSTRAINT `ai_invocations_jobId_fkey` FOREIGN KEY (`jobId`) REFERENCES `ai_jobs`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ai_invocations` ADD CONSTRAINT `ai_invocations_configId_fkey` FOREIGN KEY (`configId`) REFERENCES `ai_configs`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `sessions` ADD CONSTRAINT `sessions_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `password_resets` ADD CONSTRAINT `password_resets_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `teacher_permissions` ADD CONSTRAINT `teacher_permissions_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `account_events` ADD CONSTRAINT `account_events_actorId_fkey` FOREIGN KEY (`actorId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `products` ADD CONSTRAINT `products_groupId_fkey` FOREIGN KEY (`groupId`) REFERENCES `course_groups`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `course_groups` ADD CONSTRAINT `course_groups_teacherId_fkey` FOREIGN KEY (`teacherId`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `orders` ADD CONSTRAINT `orders_learnerId_fkey` FOREIGN KEY (`learnerId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `orders` ADD CONSTRAINT `orders_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `products`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `orders` ADD CONSTRAINT `orders_handledById_fkey` FOREIGN KEY (`handledById`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `enrollments` ADD CONSTRAINT `enrollments_learnerId_fkey` FOREIGN KEY (`learnerId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `enrollments` ADD CONSTRAINT `enrollments_groupId_fkey` FOREIGN KEY (`groupId`) REFERENCES `course_groups`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `enrollments` ADD CONSTRAINT `enrollments_orderId_fkey` FOREIGN KEY (`orderId`) REFERENCES `orders`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `group_exercises` ADD CONSTRAINT `group_exercises_enrollmentId_fkey` FOREIGN KEY (`enrollmentId`) REFERENCES `enrollments`(`id`) ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `group_exercises` ADD CONSTRAINT `group_exercises_teacherId_fkey` FOREIGN KEY (`teacherId`) REFERENCES `users`(`id`) ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `group_exercises` ADD CONSTRAINT `group_exercises_questionVersionId_fkey` FOREIGN KEY (`questionVersionId`) REFERENCES `question_versions`(`id`) ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `credit_grants` ADD CONSTRAINT `credit_grants_learnerId_fkey` FOREIGN KEY (`learnerId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `credit_grants` ADD CONSTRAINT `credit_grants_orderId_fkey` FOREIGN KEY (`orderId`) REFERENCES `orders`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `credit_ledger` ADD CONSTRAINT `credit_ledger_grantId_fkey` FOREIGN KEY (`grantId`) REFERENCES `credit_grants`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `credit_ledger` ADD CONSTRAINT `credit_ledger_reviewId_fkey` FOREIGN KEY (`reviewId`) REFERENCES `review_requests`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `assignments` ADD CONSTRAINT `assignments_groupId_fkey` FOREIGN KEY (`groupId`) REFERENCES `course_groups`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `assignments` ADD CONSTRAINT `assignments_questionVersionId_fkey` FOREIGN KEY (`questionVersionId`) REFERENCES `question_versions`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `assignment_submissions` ADD CONSTRAINT `assignment_submissions_assignmentId_fkey` FOREIGN KEY (`assignmentId`) REFERENCES `assignments`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `assignment_submissions` ADD CONSTRAINT `assignment_submissions_enrollmentId_fkey` FOREIGN KEY (`enrollmentId`) REFERENCES `enrollments`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `assignment_submissions` ADD CONSTRAINT `assignment_submissions_learnerId_fkey` FOREIGN KEY (`learnerId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `assignment_submissions` ADD CONSTRAINT `assignment_submissions_essayVersionId_fkey` FOREIGN KEY (`essayVersionId`) REFERENCES `essay_versions`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `review_requests` ADD CONSTRAINT `review_requests_learnerId_fkey` FOREIGN KEY (`learnerId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `review_requests` ADD CONSTRAINT `review_requests_essayVersionId_fkey` FOREIGN KEY (`essayVersionId`) REFERENCES `essay_versions`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `review_requests` ADD CONSTRAINT `review_requests_creditGrantId_fkey` FOREIGN KEY (`creditGrantId`) REFERENCES `credit_grants`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `review_requests` ADD CONSTRAINT `review_requests_assignedTeacherId_fkey` FOREIGN KEY (`assignedTeacherId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `review_events` ADD CONSTRAINT `review_events_reviewId_fkey` FOREIGN KEY (`reviewId`) REFERENCES `review_requests`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `review_events` ADD CONSTRAINT `review_events_actorId_fkey` FOREIGN KEY (`actorId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `teacher_evaluations` ADD CONSTRAINT `teacher_evaluations_reviewId_fkey` FOREIGN KEY (`reviewId`) REFERENCES `review_requests`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `support_tickets` ADD CONSTRAINT `support_tickets_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `support_tickets` ADD CONSTRAINT `support_tickets_questionId_fkey` FOREIGN KEY (`questionId`) REFERENCES `questions`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `support_tickets` ADD CONSTRAINT `support_tickets_jobId_fkey` FOREIGN KEY (`jobId`) REFERENCES `ai_jobs`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `support_tickets` ADD CONSTRAINT `support_tickets_resolvedById_fkey` FOREIGN KEY (`resolvedById`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `support_attachments` ADD CONSTRAINT `support_attachments_ticketId_fkey` FOREIGN KEY (`ticketId`) REFERENCES `support_tickets`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `question_versions` ADD CONSTRAINT `question_versions_questionId_fkey` FOREIGN KEY (`questionId`) REFERENCES `questions`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `question_versions` ADD CONSTRAINT `question_versions_authorId_fkey` FOREIGN KEY (`authorId`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `question_versions` ADD CONSTRAINT `question_versions_reviewerId_fkey` FOREIGN KEY (`reviewerId`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `assessment_sessions` ADD CONSTRAINT `assessment_sessions_learnerId_fkey` FOREIGN KEY (`learnerId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `essays` ADD CONSTRAINT `essays_learnerId_fkey` FOREIGN KEY (`learnerId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `essays` ADD CONSTRAINT `essays_questionVersionId_fkey` FOREIGN KEY (`questionVersionId`) REFERENCES `question_versions`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `essays` ADD CONSTRAINT `essays_assessmentSessionId_fkey` FOREIGN KEY (`assessmentSessionId`) REFERENCES `assessment_sessions`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `drafts` ADD CONSTRAINT `drafts_essayId_fkey` FOREIGN KEY (`essayId`) REFERENCES `essays`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `essay_versions` ADD CONSTRAINT `essay_versions_essayId_fkey` FOREIGN KEY (`essayId`) REFERENCES `essays`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `essay_versions` ADD CONSTRAINT `essay_versions_parentVersionId_fkey` FOREIGN KEY (`parentVersionId`) REFERENCES `essay_versions`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `version_submission_keys` ADD CONSTRAINT `version_submission_keys_versionId_fkey` FOREIGN KEY (`versionId`) REFERENCES `essay_versions`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `learner_preferences` ADD CONSTRAINT `learner_preferences_learnerId_fkey` FOREIGN KEY (`learnerId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- A cancelled request releases its version; returned reviews still reserve theirs.
CREATE UNIQUE INDEX review_active_version ON review_requests
    (essayVersionId, ((CASE WHEN status = 'cancelled' THEN NULL ELSE 1 END)));
ALTER TABLE credit_grants ADD CONSTRAINT grant_available CHECK (remaining BETWEEN 0 AND issued);
ALTER TABLE users ADD CONSTRAINT normalized_email CHECK (email = LOWER(TRIM(email))),
    ADD CONSTRAINT supported_role CHECK (role IN ('learner','teacher','admin'));
ALTER TABLE support_attachments ADD CHECK (mime IN ('image/png','image/jpeg')),
    ADD CHECK (OCTET_LENGTH(bytes) BETWEEN 1 AND 262144);
ALTER TABLE question_versions ADD CONSTRAINT question_skills_match_task CHECK (
    JSON_TYPE(skills) = 'ARRAY' AND JSON_CONTAINS(
        IF(task='Task 1',JSON_ARRAY('TA','CC','LR','GRA'),JSON_ARRAY('TR','CC','LR','GRA')),skills));
CREATE TABLE operation_locks (id VARCHAR(191) PRIMARY KEY) ENGINE=InnoDB;
INSERT INTO operation_locks (id) VALUES ('admin-bootstrap'),('ai-config'),('taxonomy');
