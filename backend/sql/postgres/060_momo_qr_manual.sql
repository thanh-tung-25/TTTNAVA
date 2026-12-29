-- MoMo personal QR (manual reconciliation) alongside the existing MoMo Business API flow.
-- Additive only: existing QR images, orders, enrollments and MoMo API tables stay intact.
CREATE TABLE IF NOT EXISTS course_payment_qr (
  course_key VARCHAR(32) PRIMARY KEY,
  image BYTEA NOT NULL,
  mime_type VARCHAR(32) NOT NULL,
  uploaded_by CHAR(36) NULL REFERENCES profiles(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  crop_json JSONB NULL,
  receiver_name VARCHAR(120) NOT NULL DEFAULT '',
  phone VARCHAR(32) NOT NULL DEFAULT '',
  enabled SMALLINT NOT NULL DEFAULT 0,
  instructions VARCHAR(1000) NOT NULL DEFAULT ''
);

ALTER TABLE course_payment_qr ADD COLUMN IF NOT EXISTS receiver_name VARCHAR(120) NOT NULL DEFAULT '';
ALTER TABLE course_payment_qr ADD COLUMN IF NOT EXISTS phone VARCHAR(32) NOT NULL DEFAULT '';
ALTER TABLE course_payment_qr ADD COLUMN IF NOT EXISTS enabled SMALLINT NOT NULL DEFAULT 0;
ALTER TABLE course_payment_qr ADD COLUMN IF NOT EXISTS instructions VARCHAR(1000) NOT NULL DEFAULT '';

CREATE TABLE IF NOT EXISTS course_momo_qr_payments (
  order_id CHAR(36) PRIMARY KEY REFERENCES course_orders(id) ON DELETE CASCADE,
  order_code VARCHAR(32) NOT NULL UNIQUE,
  state VARCHAR(24) NOT NULL DEFAULT 'pending',
  payer_name VARCHAR(120) NOT NULL DEFAULT '',
  expires_at TIMESTAMPTZ NOT NULL,
  submitted_at TIMESTAMPTZ NULL,
  transaction_id VARCHAR(100) NULL UNIQUE,
  received_amount_vnd INTEGER NULL,
  confirmed_by CHAR(36) NULL REFERENCES profiles(id) ON DELETE SET NULL,
  confirmed_at TIMESTAMPTZ NULL,
  rejected_by CHAR(36) NULL REFERENCES profiles(id) ON DELETE SET NULL,
  rejected_at TIMESTAMPTZ NULL,
  rejection_reason VARCHAR(1000) NOT NULL DEFAULT '',
  late_confirmed SMALLINT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS course_momo_qr_payments_state_expires ON course_momo_qr_payments(state,expires_at);
CREATE INDEX IF NOT EXISTS course_momo_qr_payments_created ON course_momo_qr_payments(created_at);

CREATE TABLE IF NOT EXISTS course_momo_qr_events (
  id BIGSERIAL PRIMARY KEY,
  order_id CHAR(36) NOT NULL REFERENCES course_orders(id) ON DELETE CASCADE,
  actor_id CHAR(36) NULL REFERENCES profiles(id) ON DELETE SET NULL,
  action VARCHAR(32) NOT NULL,
  note VARCHAR(1000) NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS course_momo_qr_events_order ON course_momo_qr_events(order_id,id);
