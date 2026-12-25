-- Add an independent Korean curriculum and learning data namespace.
ALTER TABLE courses MODIFY kind ENUM('primary','chinese','secondary','highschool','korean') NOT NULL;
ALTER TABLE profiles DROP CONSTRAINT chk_profiles_admin_scope,
 ADD CONSTRAINT chk_profiles_admin_scope CHECK (admin_scope IN ('super','chinese','primary','secondary','highschool','korean'));
ALTER TABLE profiles DROP CONSTRAINT chk_profiles_student_creator_scope,
 ADD CONSTRAINT chk_profiles_student_creator_scope CHECK (student_creator_scope IS NULL OR student_creator_scope IN ('super','chinese','primary','secondary','highschool','korean'));
ALTER TABLE profiles DROP CONSTRAINT chk_profiles_student_management_scope,
 ADD CONSTRAINT chk_profiles_student_management_scope CHECK (student_management_scope IS NULL OR student_management_scope IN ('super','chinese','primary','secondary','highschool','korean'));
ALTER TABLE diamond_ledger MODIFY reason ENUM('practice_complete','practice_perfect','exam_complete','exam_perfect','challenge_win','challenge_draw','challenge_loss','chinese_complete','chinese_perfect','chinese_low','korean_complete','korean_perfect','korean_low','quest_reward','store_purchase','store_refund') NOT NULL,
 MODIFY ref_type ENUM('practice','exam','challenge','chinese','korean','quest','store') NOT NULL;
CREATE TABLE IF NOT EXISTS korean_books (
 id TINYINT UNSIGNED PRIMARY KEY, level_id TINYINT UNSIGNED NOT NULL, title VARCHAR(120) NOT NULL,
 position TINYINT UNSIGNED NOT NULL, description TEXT NULL, INDEX(level_id,position)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS korean_lessons (
 id VARCHAR(32) PRIMARY KEY, book_id TINYINT UNSIGNED NOT NULL, title VARCHAR(255) NOT NULL,
 position TINYINT UNSIGNED NOT NULL, status ENUM('outline','draft','review','published','archived') NOT NULL DEFAULT 'outline',
 FOREIGN KEY(book_id) REFERENCES korean_books(id), INDEX(book_id,status,position)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS korean_items (
 id CHAR(36) PRIMARY KEY, lesson_id VARCHAR(32) NULL,
 kind ENUM('vocabulary','grammar','dialogue','reading','question','writing') NOT NULL,
 position SMALLINT UNSIGNED NOT NULL DEFAULT 1, data JSON NOT NULL,
 status ENUM('draft','review','pending_review','approved','published','rejected','archived') NOT NULL DEFAULT 'draft',
 hangeul_section VARCHAR(32) NULL, scope_key VARCHAR(64) NULL, content_hash CHAR(64) NULL,
 FOREIGN KEY(lesson_id) REFERENCES korean_lessons(id), INDEX(lesson_id,status,kind,position)
 ,UNIQUE KEY uq_korean_item_scope_hash(scope_key,content_hash)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS korean_generation_batches (
 id CHAR(36) PRIMARY KEY, scope_kind ENUM('hangeul','lesson','book','level','program') NOT NULL,
 scope_id VARCHAR(40) NOT NULL, category VARCHAR(32) NOT NULL, requested_count SMALLINT UNSIGNED NOT NULL,
 generated_count SMALLINT UNSIGNED NOT NULL DEFAULT 0, duplicate_count SMALLINT UNSIGNED NOT NULL DEFAULT 0,
 cursor_position SMALLINT UNSIGNED NOT NULL DEFAULT 0,
 status ENUM('queued','running','pending_review','approved','published','rejected','partial','failed') NOT NULL DEFAULT 'queued',
 provider VARCHAR(24) NOT NULL DEFAULT 'curated_local', error_text VARCHAR(1000) NOT NULL DEFAULT '',
 created_by CHAR(36) NULL, created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3), updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
 FOREIGN KEY(created_by) REFERENCES profiles(id) ON DELETE SET NULL, INDEX(status,created_at), INDEX(scope_kind,scope_id,category)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
ALTER TABLE korean_items ADD COLUMN batch_id CHAR(36) NULL,
 ADD CONSTRAINT fk_korean_item_batch FOREIGN KEY(batch_id) REFERENCES korean_generation_batches(id) ON DELETE SET NULL;
CREATE TABLE IF NOT EXISTS korean_generation_events (
 id CHAR(36) PRIMARY KEY, batch_id CHAR(36) NOT NULL, actor_id CHAR(36) NULL,
 event_type VARCHAR(32) NOT NULL, details JSON NOT NULL,
 created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
 FOREIGN KEY(batch_id) REFERENCES korean_generation_batches(id) ON DELETE CASCADE,
 FOREIGN KEY(actor_id) REFERENCES profiles(id) ON DELETE SET NULL, INDEX(batch_id,created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS korean_progress (
 student_id CHAR(36) NOT NULL, lesson_id VARCHAR(32) NOT NULL, read_items JSON NOT NULL,
 updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3), PRIMARY KEY(student_id,lesson_id),
 FOREIGN KEY(student_id) REFERENCES profiles(id) ON DELETE CASCADE,
 FOREIGN KEY(lesson_id) REFERENCES korean_lessons(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS korean_hangeul_progress (
 student_id CHAR(36) PRIMARY KEY, completed_sections JSON NOT NULL,
 updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
 FOREIGN KEY(student_id) REFERENCES profiles(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS korean_reviews (
 student_id CHAR(36) NOT NULL, item_id CHAR(36) NOT NULL,
 memory ENUM('new','review','remembered') NOT NULL DEFAULT 'new', favorite BOOLEAN NOT NULL DEFAULT FALSE,
 review_count INT UNSIGNED NOT NULL DEFAULT 0, updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
 PRIMARY KEY(student_id,item_id), FOREIGN KEY(student_id) REFERENCES profiles(id) ON DELETE CASCADE,
 FOREIGN KEY(item_id) REFERENCES korean_items(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS korean_attempts (
 id CHAR(36) PRIMARY KEY, student_id CHAR(36) NOT NULL, lesson_id VARCHAR(32) NOT NULL,
 answers JSON NOT NULL, snapshot JSON NOT NULL, score DECIMAL(5,2) NOT NULL DEFAULT 0,
 total INT UNSIGNED NOT NULL DEFAULT 0, correct INT UNSIGNED NOT NULL DEFAULT 0,
 started_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3), finished_at DATETIME(3) NULL,
 FOREIGN KEY(student_id) REFERENCES profiles(id) ON DELETE CASCADE,
 FOREIGN KEY(lesson_id) REFERENCES korean_lessons(id), INDEX(student_id,started_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
ALTER TABLE korean_attempts ADD COLUMN diamonds_delta SMALLINT NOT NULL DEFAULT 0;
CREATE TABLE IF NOT EXISTS korean_documents (
 id CHAR(36) PRIMARY KEY, filename VARCHAR(255) NOT NULL, sha256 CHAR(64) NOT NULL,
 original LONGBLOB NOT NULL, raw_text MEDIUMTEXT NOT NULL, created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
 INDEX(sha256)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS korean_writing_submissions (
 id CHAR(36) PRIMARY KEY, student_id CHAR(36) NOT NULL, item_id CHAR(36) NOT NULL,
 answer TEXT NOT NULL, score SMALLINT UNSIGNED NULL, feedback TEXT NOT NULL DEFAULT '',
 submitted_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3), reviewed_at DATETIME(3) NULL, reviewed_by CHAR(36) NULL,
 FOREIGN KEY(student_id) REFERENCES profiles(id) ON DELETE CASCADE,
 FOREIGN KEY(item_id) REFERENCES korean_items(id), FOREIGN KEY(reviewed_by) REFERENCES profiles(id) ON DELETE SET NULL,
 INDEX(student_id,submitted_at), INDEX(score,submitted_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS korean_hangeul_attempts (
 id CHAR(36) PRIMARY KEY, student_id CHAR(36) NOT NULL, answers JSON NOT NULL, snapshot JSON NOT NULL,
 score DECIMAL(5,2) NOT NULL, total SMALLINT UNSIGNED NOT NULL, correct SMALLINT UNSIGNED NOT NULL,
 diamonds_delta SMALLINT NOT NULL DEFAULT 0, started_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
 FOREIGN KEY(student_id) REFERENCES profiles(id) ON DELETE CASCADE, INDEX(student_id,started_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
INSERT IGNORE INTO courses(id,kind,level,title,description,payment_instructions)
VALUES ('korean-1','korean',1,'Tiếng Hàn · Sơ cấp','Tiếng Hàn Tổng hợp dành cho người Việt Nam · Quyển 1–2',''),
 ('korean-2','korean',2,'Tiếng Hàn · Trung cấp','Tiếng Hàn Tổng hợp dành cho người Việt Nam · Quyển 3–4',''),
 ('korean-3','korean',3,'Tiếng Hàn · Cao cấp','Tiếng Hàn Tổng hợp dành cho người Việt Nam · Quyển 5–6','');
