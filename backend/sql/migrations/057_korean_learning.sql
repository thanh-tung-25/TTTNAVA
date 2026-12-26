-- Bring Korean student learning state to parity with the Chinese course UI:
-- set-level progress, attempt lifecycle, spaced review events, tests and daily study time.
ALTER TABLE korean_progress ADD COLUMN last_item CHAR(36) NULL;
ALTER TABLE korean_reviews
 ADD COLUMN wrong_count INT UNSIGNED NOT NULL DEFAULT 0,
 ADD COLUMN last_review DATETIME(3) NULL,
 ADD COLUMN next_review DATETIME(3) NULL,
 ADD COLUMN last_event CHAR(36) NULL;
CREATE TABLE IF NOT EXISTS korean_review_events (
 id CHAR(36) PRIMARY KEY, student_id CHAR(36) NOT NULL, item_id CHAR(36) NOT NULL,
 created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
 FOREIGN KEY(student_id) REFERENCES profiles(id) ON DELETE CASCADE,
 FOREIGN KEY(item_id) REFERENCES korean_items(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
ALTER TABLE korean_attempts
 ADD COLUMN test_id CHAR(36) NULL,
 ADD COLUMN set_id VARCHAR(32) NULL,
 ADD COLUMN ends_at DATETIME(3) NULL,
 ADD COLUMN abandoned_at DATETIME(3) NULL,
 ADD COLUMN active_seconds INT UNSIGNED NOT NULL DEFAULT 0,
 ADD COLUMN activity_ping_at DATETIME(3) NULL,
 ADD INDEX idx_korean_attempts_set(student_id,set_id,started_at);
CREATE TABLE IF NOT EXISTS korean_tests (
 id CHAR(36) PRIMARY KEY, title VARCHAR(255) NOT NULL, set_ids JSON NOT NULL,
 duration_seconds INT UNSIGNED NULL, pass_percent INT UNSIGNED NOT NULL DEFAULT 70,
 status ENUM('draft','published','archived') NOT NULL DEFAULT 'draft',
 question_count INT UNSIGNED NULL, reward_policy VARCHAR(30) NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS korean_daily_study (
 profile_id CHAR(36) NOT NULL,
 study_day DATE NOT NULL,
 active_seconds INT UNSIGNED NOT NULL DEFAULT 0,
 activity_ping_at DATETIME(3) NULL,
 updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
 PRIMARY KEY(profile_id,study_day),
 FOREIGN KEY(profile_id) REFERENCES profiles(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
