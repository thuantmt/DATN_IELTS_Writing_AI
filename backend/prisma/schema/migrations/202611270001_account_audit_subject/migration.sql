-- Keep the original subject ID in the audit trail after an account is deleted.
ALTER TABLE "account_events" DROP CONSTRAINT "account_events_subjectId_fkey";
