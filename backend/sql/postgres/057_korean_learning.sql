-- Bring Korean student learning state to parity with the Chinese course UI:
-- set-level progress, attempt lifecycle, spaced review events, tests and daily study time.
ALTER TABLE korean_progress ADD COLUMN IF NOT EXISTS last_item VARCHAR(64) NULL;

ALTER TABLE korean_reviews
 ADD COLUMN IF NOT EXISTS wrong_count INTEGER NOT NULL DEFAULT 0,
 ADD COLUMN IF NOT EXISTS last_review TIMESTAMPTZ NULL,
 ADD COLUMN IF NOT EXISTS next_review TIMESTAMPTZ NULL,
 ADD COLUMN IF NOT EXISTS last_event VARCHAR(36) NULL;

CREATE TABLE IF NOT EXISTS korean_review_events (
 id VARCHAR(36) PRIMARY KEY,
 student_id CHAR(36) NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
 item_id CHAR(36) NOT NULL REFERENCES korean_items(id),
 created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
ALTER TABLE korean_review_events ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE korean_review_events FROM PUBLIC,anon,authenticated;

ALTER TABLE korean_attempts
 ADD COLUMN IF NOT EXISTS test_id VARCHAR(36) NULL,
 ADD COLUMN IF NOT EXISTS set_id VARCHAR(32) NULL,
 ADD COLUMN IF NOT EXISTS ends_at TIMESTAMPTZ NULL,
 ADD COLUMN IF NOT EXISTS abandoned_at TIMESTAMPTZ NULL,
 ADD COLUMN IF NOT EXISTS active_seconds INTEGER NOT NULL DEFAULT 0,
 ADD COLUMN IF NOT EXISTS activity_ping_at TIMESTAMPTZ NULL;
CREATE INDEX IF NOT EXISTS korean_attempts_set ON korean_attempts(student_id,set_id,started_at);

CREATE TABLE IF NOT EXISTS korean_tests (
 id VARCHAR(36) PRIMARY KEY,
 title VARCHAR(255) NOT NULL,
 set_ids JSONB NOT NULL,
 duration_seconds INTEGER NULL,
 pass_percent INTEGER NOT NULL DEFAULT 70,
 status VARCHAR(16) NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','published','archived')),
 question_count INTEGER NULL,
 reward_policy VARCHAR(30) NULL
);
ALTER TABLE korean_tests ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE korean_tests FROM PUBLIC,anon,authenticated;

CREATE TABLE IF NOT EXISTS korean_daily_study (
 profile_id CHAR(36) NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
 study_day DATE NOT NULL,
 active_seconds INTEGER NOT NULL DEFAULT 0,
 activity_ping_at TIMESTAMPTZ NULL,
 updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
 PRIMARY KEY(profile_id,study_day)
);
ALTER TABLE korean_daily_study ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE korean_daily_study FROM PUBLIC,anon,authenticated;
