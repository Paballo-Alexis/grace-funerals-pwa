-- 04_seed_sample_data.sql
-- Safe demo/sample data for testing packages, policies, dependants, ledger entries,
-- digital receipts, daily cash-ups, claims, SMS opt-outs, audit logs, and RBAC roles.
-- Replace/remove demo rows before going live with real customer data.

BEGIN;

-- 1. Cover packages (aligned with Grace Funeral Service plans & app config)
INSERT INTO cover_packages (
  id, code, name, monthly_premium_zar, cover_amount_zar, waiting_period_months, accidental_waiting_days, is_active
) VALUES
  ('11111111-1111-4111-8111-111111111001', 'DIGNITY-ESS', 'Dignity Essential', 145.00, 20000.00, 6, 0, TRUE),
  ('11111111-1111-4111-8111-111111111002', 'FAMILY-SANC', 'Family Sanctuary', 265.00, 40000.00, 6, 0, TRUE),
  ('11111111-1111-4111-8111-111111111003', 'COMP-LEGACY', 'Complete Legacy', 420.00, 65000.00, 6, 0, TRUE)
ON CONFLICT (code) DO NOTHING;

-- 2. Sample policies (active > 6m, active in 6m waiting period, in_arrears, lapsed/archived)
INSERT INTO policies (
  id, policy_number, barcode_value, package_id, branch_code,
  full_name, id_or_passport, phone_e164, whatsapp_e164, email, physical_address,
  preferred_receipt_channel, preferred_reminder_channel, billing_day,
  marketing_consent, status, inception_date, waiting_period_end_date, next_due_date,
  archived_at, archive_reason, needs_review, review_reason
) VALUES
  (
    '22222222-2222-4222-8222-222222222001',
    'DEMO-GF-0001',
    'DEMO-OSFS-0001',
    '11111111-1111-4111-8111-111111111002',
    'MATATIELE',
    'Thabo Demo Mokoena',
    '8001015009087',
    '+27820000001',
    '+27820000001',
    'thabo.demo@example.org',
    '14 Church Street, Matatiele',
    'whatsapp',
    'sms',
    1,
    TRUE,
    'active',
    DATE '2025-05-01',
    DATE '2025-11-01',
    DATE '2027-01-01',
    NULL, NULL, FALSE, NULL
  ),
  (
    '22222222-2222-4222-8222-222222222002',
    'DEMO-GF-0002',
    'DEMO-OSFS-0002',
    '11111111-1111-4111-8111-111111111001',
    'MATATIELE',
    'Lerato Demo Dlamini',
    '9104120456082',
    '+27820000002',
    '+27820000002',
    'lerato.demo@example.org',
    '8 Station Road, Matatiele',
    'sms',
    'sms',
    5,
    FALSE,
    'active',
    DATE '2026-09-15',
    DATE '2027-03-15',
    DATE '2027-01-05',
    NULL, NULL, FALSE, NULL
  ),
  (
    '22222222-2222-4222-8222-222222222003',
    'DEMO-GF-0003',
    'DEMO-OSFS-0003',
    '11111111-1111-4111-8111-111111111001',
    'MATATIELE',
    'Sipho Demo Khumalo',
    '8507205123084',
    '+27820000003',
    NULL,
    NULL,
    '22 Market Square, Matatiele',
    'print',
    'sms',
    1,
    FALSE,
    'in_arrears',
    DATE '2025-08-01',
    DATE '2026-02-01',
    DATE '2026-11-01',
    NULL, NULL, FALSE, NULL
  ),
  (
    '22222222-2222-4222-8222-222222222004',
    'DEMO-GF-0004',
    'DEMO-OSFS-0004',
    '11111111-1111-4111-8111-111111111001',
    'MATATIELE',
    'Nomusa Demo Nkosi',
    '7803100321081',
    '+27820000004',
    NULL,
    NULL,
    '5 Willow Lane, Matatiele',
    'print',
    'none',
    1,
    FALSE,
    'lapsed',
    DATE '2024-02-01',
    DATE '2024-08-01',
    NULL,
    TIMESTAMPTZ '2026-03-10 09:00:00+02',
    '3 months consecutive nonpayment',
    FALSE, NULL
  )
ON CONFLICT (policy_number) DO NOTHING;

-- 3. Sample dependants linked to demo policies
INSERT INTO dependants (
  id, policy_id, relationship, full_name, date_of_birth, id_or_birth_cert, cover_amount_zar, waiting_period_end_date, status
) VALUES
  (
    '33333333-3333-4333-8333-333333333001',
    '22222222-2222-4222-8222-222222222001',
    'spouse',
    'Nomsa Demo Mokoena',
    DATE '1983-06-14',
    '8306140488085',
    40000.00,
    DATE '2025-11-01',
    'active'
  ),
  (
    '33333333-3333-4333-8333-333333333002',
    '22222222-2222-4222-8222-222222222001',
    'child',
    'Lesedi Demo Mokoena',
    DATE '2014-09-22',
    '1409225678081',
    20000.00,
    DATE '2025-11-01',
    'active'
  ),
  (
    '33333333-3333-4333-8333-333333333003',
    '22222222-2222-4222-8222-222222222002',
    'child',
    'Kamohelo Demo Dlamini',
    DATE '2018-11-03',
    '1811035901083',
    10000.00,
    DATE '2027-03-15',
    'in_waiting'
  )
ON CONFLICT (id) DO NOTHING;

-- 4. Demo users for RBAC testing (client, staff, admin)
INSERT INTO app_users (
  id, auth_uid, full_name, email, phone_e164, role, branch_code, linked_policy_id, is_active
) VALUES
  (
    '44444444-4444-4444-8444-444444444001',
    NULL,
    'Demo Client User',
    'client.demo@example.org',
    '+27820000001',
    'client',
    'MATATIELE',
    '22222222-2222-4222-8222-222222222001',
    TRUE
  ),
  (
    '44444444-4444-4444-8444-444444444002',
    NULL,
    'Demo Branch Staff',
    'staff.demo@example.org',
    '+27820000010',
    'staff',
    'MATATIELE',
    NULL,
    TRUE
  ),
  (
    '44444444-4444-4444-8444-444444444003',
    NULL,
    'Demo Parlour Admin',
    'admin.demo@example.org',
    '+27820000011',
    'admin',
    'MATATIELE',
    NULL,
    TRUE
  )
ON CONFLICT (email) DO NOTHING;

-- 5. Sample payment ledger entry + digital receipt
INSERT INTO payment_ledger (
  id, policy_id, entry_type, amount_zar, payment_method, period_covered, payment_date, recorded_by, reference_note
) VALUES
  (
    '55555555-5555-4555-8555-555555555001',
    '22222222-2222-4222-8222-222222222001',
    'payment',
    265.00,
    'cash',
    '2026-12',
    DATE '2026-12-04',
    'staff.demo@example.org',
    'Demo branch cash payment'
  )
ON CONFLICT (id) DO NOTHING;

INSERT INTO digital_receipts (
  id, receipt_number, ledger_entry_id, policy_id, amount_zar, payment_method, delivery_channel, delivered_at
) VALUES
  (
    '66666666-6666-4666-8666-666666666001',
    'DEMO-RCP-0001',
    '55555555-5555-4555-8555-555555555001',
    '22222222-2222-4222-8222-222222222001',
    265.00,
    'cash',
    'print',
    TIMESTAMPTZ '2026-12-04 10:15:00+02'
  )
ON CONFLICT (receipt_number) DO NOTHING;

-- 6. Sample daily cash-up record
INSERT INTO daily_cashups (
  id, cashup_date, branch_code, expected_cash_zar, counted_cash_zar, variance_zar,
  variance_reason, status, collected_by, verified_by, verified_at
) VALUES
  (
    '77777777-7777-4777-8777-777777777001',
    DATE '2026-12-04',
    'MATATIELE',
    265.00,
    265.00,
    0.00,
    NULL,
    'approved',
    'staff.demo@example.org',
    'admin.demo@example.org',
    TIMESTAMPTZ '2026-12-04 12:30:00+02'
  )
ON CONFLICT (cashup_date, branch_code, collected_by) DO NOTHING;

-- 7. Sample claim record
INSERT INTO claims (
  id, claim_number, policy_id, dependant_id, date_of_death, cause_type,
  claimant_name, claimant_phone, inside_waiting_period, policy_in_arrears_or_lapsed,
  checklist_complete, status, notes
) VALUES
  (
    '88888888-8888-4888-8888-888888888001',
    'DEMO-CLM-0001',
    '22222222-2222-4222-8222-222222222002',
    '33333333-3333-4333-8333-333333333003',
    DATE '2026-12-01',
    'natural',
    'Lerato Demo Dlamini',
    '+27820000002',
    TRUE,
    FALSE,
    FALSE,
    'under_review',
    'Sample waiting-period flag test case'
  )
ON CONFLICT (claim_number) DO NOTHING;

-- 8. Sample SMS opt-out & immutable POPIA audit log entry
INSERT INTO sms_opt_outs (phone_e164, source, raw_reply)
VALUES ('+27820000099', 'inbound_stop', 'STOP')
ON CONFLICT (phone_e164) DO NOTHING;

INSERT INTO popia_audit_logs (
  actor_user_id, actor_role, branch_code, action, entity_type, entity_id, before_value, after_value
) VALUES (
  '44444444-4444-4444-8444-444444444003',
  'admin',
  'MATATIELE',
  'CREATE',
  'policy',
  'DEMO-GF-0001',
  NULL,
  '{"seed": true, "note": "Initial demo seed record"}'::jsonb
);

COMMIT;
