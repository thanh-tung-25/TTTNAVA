-- MoMo personal QR (manual reconciliation) alongside the existing MoMo Business API flow.
-- Additive only: existing QR images, orders, enrollments and MoMo API tables stay intact.
CREATE TABLE IF NOT EXISTS course_payment_qr (
  course_key VARCHAR(32) PRIMARY KEY,
  image MEDIUMBLOB NOT NULL,
  mime_type VARCHAR(32) NOT NULL,
  uploaded_by CHAR(36) NULL,
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  crop_json JSON NULL,
  receiver_name VARCHAR(120) NOT NULL DEFAULT '',
  phone VARCHAR(32) NOT NULL DEFAULT '',
  enabled TINYINT(1) NOT NULL DEFAULT 0,
  instructions VARCHAR(1000) NOT NULL DEFAULT '',
  FOREIGN KEY(uploaded_by) REFERENCES profiles(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

ALTER TABLE course_payment_qr ADD COLUMN IF NOT EXISTS receiver_name VARCHAR(120) NOT NULL DEFAULT '' AFTER crop_json;
ALTER TABLE course_payment_qr ADD COLUMN IF NOT EXISTS phone VARCHAR(32) NOT NULL DEFAULT '' AFTER receiver_name;
ALTER TABLE course_payment_qr ADD COLUMN IF NOT EXISTS enabled TINYINT(1) NOT NULL DEFAULT 0 AFTER phone;
ALTER TABLE course_payment_qr ADD COLUMN IF NOT EXISTS instructions VARCHAR(1000) NOT NULL DEFAULT '' AFTER enabled;

CREATE TABLE IF NOT EXISTS course_momo_qr_payments (
  order_id CHAR(36) PRIMARY KEY,
  order_code VARCHAR(32) NOT NULL UNIQUE,
  state VARCHAR(24) NOT NULL DEFAULT 'pending',
  payer_name VARCHAR(120) NOT NULL DEFAULT '',
  expires_at DATETIME(3) NOT NULL,
  submitted_at DATETIME(3) NULL,
  transaction_id VARCHAR(100) NULL UNIQUE,
  received_amount_vnd INT UNSIGNED NULL,
  confirmed_by CHAR(36) NULL,
  confirmed_at DATETIME(3) NULL,
  rejected_by CHAR(36) NULL,
  rejected_at DATETIME(3) NULL,
  rejection_reason VARCHAR(1000) NOT NULL DEFAULT '',
  late_confirmed TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  FOREIGN KEY(order_id) REFERENCES course_orders(id) ON DELETE CASCADE,
  FOREIGN KEY(confirmed_by) REFERENCES profiles(id) ON DELETE SET NULL,
  FOREIGN KEY(rejected_by) REFERENCES profiles(id) ON DELETE SET NULL,
  INDEX(state,expires_at),
  INDEX(created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS course_momo_qr_events (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  order_id CHAR(36) NOT NULL,
  actor_id CHAR(36) NULL,
  action VARCHAR(32) NOT NULL,
  note VARCHAR(1000) NOT NULL DEFAULT '',
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  FOREIGN KEY(order_id) REFERENCES course_orders(id) ON DELETE CASCADE,
  FOREIGN KEY(actor_id) REFERENCES profiles(id) ON DELETE SET NULL,
  INDEX(order_id,id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
