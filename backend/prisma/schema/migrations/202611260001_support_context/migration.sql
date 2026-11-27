ALTER TABLE "support_tickets"
  ADD COLUMN "questionId" TEXT REFERENCES "questions"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  ADD COLUMN "jobId" TEXT REFERENCES "ai_jobs"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  ADD COLUMN "resolvedById" TEXT REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

CREATE TABLE "support_attachments" (
  "ticketId" TEXT PRIMARY KEY REFERENCES "support_tickets"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "name" TEXT NOT NULL,
  "mime" TEXT NOT NULL CHECK ("mime" IN ('image/png','image/jpeg')),
  "bytes" BYTEA NOT NULL CHECK (octet_length("bytes") BETWEEN 1 AND 262144)
);
