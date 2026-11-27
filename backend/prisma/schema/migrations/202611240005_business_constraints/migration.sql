ALTER TABLE credit_grants ADD CONSTRAINT grant_available CHECK ("remaining" >= 0 AND "remaining" <= "issued");
CREATE UNIQUE INDEX review_active_version ON review_requests ("essayVersionId") WHERE status <> 'cancelled';
ALTER TABLE users ADD CONSTRAINT normalized_email CHECK (email = lower(trim(email)));
ALTER TABLE users ADD CONSTRAINT supported_role CHECK ("role" IN ('learner','teacher','admin'));

