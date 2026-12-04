-- 03_schema_security.sql
-- Users, RBAC roles (client, staff, admin), document uploads (max 3 per slot) + deletion requests,
-- immutable POPIA audit logs, and SMS STOP opt-out registry.

-- 1. Application users & role-based access control (RBAC)
CREATE TABLE IF NOT EXISTS app_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_uid UUID UNIQUE, -- Maps to Supabase Auth / IdP user ID when connected
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone_e164 TEXT,
  role TEXT NOT NULL DEFAULT 'client' CHECK (role IN ('client', 'staff', 'admin')),
  branch_code TEXT NOT NULL DEFAULT 'MAIN',
  linked_policy_id UUID REFERENCES policies(id) ON DELETE SET NULL, -- Populated for 'client' role
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_app_users_role ON app_users(role);
CREATE INDEX IF NOT EXISTS idx_app_users_policy ON app_users(linked_policy_id);

-- 2. Policy & claim documents (enforces max 3 active documents per slot per policy)
CREATE TABLE IF NOT EXISTS policy_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  policy_id UUID NOT NULL REFERENCES policies(id) ON DELETE CASCADE,
  claim_id UUID REFERENCES claims(id) ON DELETE SET NULL,
  doc_slot TEXT NOT NULL CHECK (doc_slot IN ('id_copy', 'proof_of_address', 'death_certificate', 'claim_form', 'other')),
  file_name TEXT NOT NULL,
  storage_path TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  file_size_bytes BIGINT CHECK (file_size_bytes > 0),
  uploaded_by UUID REFERENCES app_users(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'active'
    CHECK (status IN ('active', 'deletion_requested', 'deleted')),
  deleted_at TIMESTAMPTZ,
  deleted_by UUID REFERENCES app_users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_policy_documents_policy_slot ON policy_documents(policy_id, doc_slot, status);

-- Trigger function to enforce max 3 non-deleted documents per policy & slot
CREATE OR REPLACE FUNCTION enforce_max_three_documents_per_slot()
RETURNS TRIGGER AS $$
DECLARE
  existing_count INTEGER;
BEGIN
  IF NEW.status <> 'deleted' THEN
    SELECT COUNT(*) INTO existing_count
    FROM policy_documents
    WHERE policy_id = NEW.policy_id
      AND doc_slot = NEW.doc_slot
      AND status <> 'deleted'
      AND id <> COALESCE(NEW.id, '00000000-0000-0000-0000-000000000000'::uuid);

    IF existing_count >= 3 THEN
      RAISE EXCEPTION 'Maximum of 3 active documents allowed for slot "%" on this policy.', NEW.doc_slot;
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_max_three_documents ON policy_documents;
CREATE TRIGGER trg_max_three_documents
  BEFORE INSERT OR UPDATE ON policy_documents
  FOR EACH ROW
  EXECUTE FUNCTION enforce_max_three_documents_per_slot();

-- 3. Client document deletion requests (reviewed & approved/rejected by Staff/Admin)
CREATE TABLE IF NOT EXISTS document_deletion_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id UUID NOT NULL REFERENCES policy_documents(id) ON DELETE CASCADE,
  policy_id UUID NOT NULL REFERENCES policies(id) ON DELETE CASCADE,
  requested_by UUID REFERENCES app_users(id) ON DELETE SET NULL,
  reason TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  reviewed_by UUID REFERENCES app_users(id) ON DELETE SET NULL,
  review_note TEXT,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_doc_del_requests_status ON document_deletion_requests(status);

-- 4. SMS STOP opt-out list (checked before every outbound SMS)
CREATE TABLE IF NOT EXISTS sms_opt_outs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  phone_e164 TEXT UNIQUE NOT NULL, -- e.g. +27821234567
  source TEXT NOT NULL DEFAULT 'inbound_stop' CHECK (source IN ('inbound_stop', 'admin_manual', 'client_portal')),
  raw_reply TEXT,
  opted_out_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resubscribed_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_sms_opt_outs_phone ON sms_opt_outs(phone_e164);

-- 5. Immutable POPIA audit & activity logs (append-only)
CREATE TABLE IF NOT EXISTS popia_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  actor_user_id UUID REFERENCES app_users(id) ON DELETE SET NULL,
  actor_role TEXT NOT NULL,
  branch_code TEXT NOT NULL DEFAULT 'MAIN',
  action TEXT NOT NULL CHECK (
    action IN (
      'CREATE', 'READ_SENSITIVE', 'UPDATE', 'DELETE', 'ARCHIVE', 'RESTORE',
      'EXPORT', 'LOGIN_SUCCESS', 'LOGIN_FAILED', 'SMS_SENT', 'OPT_OUT', 'DOC_DELETE_APPROVED'
    )
  ),
  entity_type TEXT NOT NULL, -- e.g. 'policy', 'dependant', 'ledger_entry', 'cashup', 'claim', 'document', 'staging_import'
  entity_id TEXT NOT NULL,
  before_value JSONB, -- Redact raw ID/bank numbers before writing
  after_value JSONB,
  ip_address TEXT,
  user_agent TEXT
);

CREATE INDEX IF NOT EXISTS idx_popia_audit_occurred_at ON popia_audit_logs(occurred_at DESC);
CREATE INDEX IF NOT EXISTS idx_popia_audit_entity ON popia_audit_logs(entity_type, entity_id);

-- Block UPDATE and DELETE on popia_audit_logs so the audit trail cannot be tampered with
CREATE OR REPLACE FUNCTION prevent_audit_log_mutation()
RETURNS TRIGGER AS $$
BEGIN
  RAISE EXCEPTION 'POPIA audit logs are append-only; % operations are prohibited.', TG_OP;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_immutable_popia_audit ON popia_audit_logs;
CREATE TRIGGER trg_immutable_popia_audit
  BEFORE UPDATE OR DELETE ON popia_audit_logs
  FOR EACH ROW
  EXECUTE FUNCTION prevent_audit_log_mutation();
