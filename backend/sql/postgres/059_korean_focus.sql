-- Korean lessons use their own lesson ids as focus targets, independent from
-- the Chinese set foreign key on student_focus.
ALTER TABLE student_focus ADD COLUMN IF NOT EXISTS focus_id VARCHAR(32) NULL;
