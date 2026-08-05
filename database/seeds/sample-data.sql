-- Add realistic sample dairy cooperative data here.
-- ============================================================
-- DAIRY PREDICTIVE OPERATIONS COMMAND CENTER
-- Development Sample Data
-- ============================================================

BEGIN;


-- ============================================================
-- ORGANISATION
-- ============================================================

INSERT INTO organisations (
    id,
    name,
    code,
    timezone
)
VALUES (
    '10000000-0000-0000-0000-000000000001',
    'Telangana Dairy Cooperative',
    'TDC001',
    'Asia/Kolkata'
)
ON CONFLICT (code) DO NOTHING;


-- ============================================================
-- ROLES
-- ============================================================

INSERT INTO roles (
    id,
    name,
    description
)
VALUES
(
    '20000000-0000-0000-0000-000000000001',
    'OPERATIONS_ADMIN',
    'Full administrative access'
),
(
    '20000000-0000-0000-0000-000000000002',
    'MANAGER',
    'Operations management access'
),
(
    '20000000-0000-0000-0000-000000000003',
    'ANALYST',
    'Analytics and AI access'
),
(
    '20000000-0000-0000-0000-000000000004',
    'FIELD_STAFF',
    'Field operations access'
)
ON CONFLICT (name) DO NOTHING;


-- ============================================================
-- PERMISSIONS
-- ============================================================

INSERT INTO permissions (
    code,
    description
)
VALUES
(
    'DASHBOARD_READ',
    'View operational dashboard'
),
(
    'WORKFLOW_READ',
    'View workflows'
),
(
    'WORKFLOW_WRITE',
    'Modify workflows'
),
(
    'TASK_READ',
    'View tasks'
),
(
    'TASK_WRITE',
    'Create and modify tasks'
),
(
    'TASK_ASSIGN',
    'Assign tasks'
),
(
    'TASK_ESCALATE',
    'Escalate tasks'
),
(
    'FORECAST_READ',
    'View forecasts'
),
(
    'FORECAST_RUN',
    'Generate forecasts'
),
(
    'ANOMALY_READ',
    'View anomalies'
),
(
    'ANOMALY_RUN',
    'Run anomaly detection'
),
(
    'AI_REVIEW',
    'Approve or reject AI outputs'
),
(
    'REPORT_READ',
    'View reports'
),
(
    'REPORT_GENERATE',
    'Generate reports'
),
(
    'REPORT_EXPORT',
    'Export reports'
),
(
    'USER_MANAGE',
    'Manage users'
),
(
    'SETTINGS_MANAGE',
    'Manage system settings'
),
(
    'AUDIT_READ',
    'View audit logs'
)
ON CONFLICT (code) DO NOTHING;


-- ============================================================
-- ADMIN ROLE PERMISSIONS
-- ============================================================

INSERT INTO role_permissions (
    role_id,
    permission_id
)
SELECT
    '20000000-0000-0000-0000-000000000001',
    id
FROM permissions
ON CONFLICT DO NOTHING;


-- ============================================================
-- MANAGER PERMISSIONS
-- ============================================================

INSERT INTO role_permissions (
    role_id,
    permission_id
)
SELECT
    '20000000-0000-0000-0000-000000000002',
    id
FROM permissions
WHERE code IN (
    'DASHBOARD_READ',
    'WORKFLOW_READ',
    'WORKFLOW_WRITE',
    'TASK_READ',
    'TASK_WRITE',
    'TASK_ASSIGN',
    'TASK_ESCALATE',
    'FORECAST_READ',
    'FORECAST_RUN',
    'ANOMALY_READ',
    'ANOMALY_RUN',
    'AI_REVIEW',
    'REPORT_READ',
    'REPORT_GENERATE',
    'REPORT_EXPORT'
)
ON CONFLICT DO NOTHING;


-- ============================================================
-- ANALYST PERMISSIONS
-- ============================================================

INSERT INTO role_permissions (
    role_id,
    permission_id
)
SELECT
    '20000000-0000-0000-0000-000000000003',
    id
FROM permissions
WHERE code IN (
    'DASHBOARD_READ',
    'WORKFLOW_READ',
    'TASK_READ',
    'FORECAST_READ',
    'FORECAST_RUN',
    'ANOMALY_READ',
    'ANOMALY_RUN',
    'REPORT_READ',
    'REPORT_GENERATE',
    'REPORT_EXPORT'
)
ON CONFLICT DO NOTHING;


-- ============================================================
-- FIELD STAFF PERMISSIONS
-- ============================================================

INSERT INTO role_permissions (
    role_id,
    permission_id
)
SELECT
    '20000000-0000-0000-0000-000000000004',
    id
FROM permissions
WHERE code IN (
    'DASHBOARD_READ',
    'WORKFLOW_READ',
    'TASK_READ',
    'TASK_WRITE'
)
ON CONFLICT DO NOTHING;


-- ============================================================
-- DEMO USERS
--
-- Password hashes are intentionally placeholders.
-- Replace them using the application password seed script.
-- ============================================================

INSERT INTO users (
    id,
    organisation_id,
    role_id,
    email,
    password_hash,
    first_name,
    last_name,
    status
)
VALUES
(
    '30000000-0000-0000-0000-000000000001',
    '10000000-0000-0000-0000-000000000001',
    '20000000-0000-0000-0000-000000000001',
    'admin@dairy.local',
    'SEED_PASSWORD_HASH_REQUIRED',
    'Operations',
    'Admin',
    'ACTIVE'
),
(
    '30000000-0000-0000-0000-000000000002',
    '10000000-0000-0000-0000-000000000001',
    '20000000-0000-0000-0000-000000000002',
    'manager@dairy.local',
    'SEED_PASSWORD_HASH_REQUIRED',
    'Plant',
    'Manager',
    'ACTIVE'
),
(
    '30000000-0000-0000-0000-000000000003',
    '10000000-0000-0000-0000-000000000001',
    '20000000-0000-0000-0000-000000000003',
    'analyst@dairy.local',
    'SEED_PASSWORD_HASH_REQUIRED',
    'Operations',
    'Analyst',
    'ACTIVE'
),
(
    '30000000-0000-0000-0000-000000000004',
    '10000000-0000-0000-0000-000000000001',
    '20000000-0000-0000-0000-000000000004',
    'field@dairy.local',
    'SEED_PASSWORD_HASH_REQUIRED',
    'Field',
    'Officer',
    'ACTIVE'
)
ON CONFLICT (
    organisation_id,
    email
)
DO NOTHING;


-- ============================================================
-- FARMERS
-- ============================================================

INSERT INTO farmers (
    id,
    organisation_id,
    farmer_code,
    name,
    phone,
    village
)
VALUES
(
    '40000000-0000-0000-0000-000000000001',
    '10000000-0000-0000-0000-000000000001',
    'FARM001',
    'Ramesh Kumar',
    '9000000001',
    'Medchal'
),
(
    '40000000-0000-0000-0000-000000000002',
    '10000000-0000-0000-0000-000000000001',
    'FARM002',
    'Suresh Reddy',
    '9000000002',
    'Shamirpet'
),
(
    '40000000-0000-0000-0000-000000000003',
    '10000000-0000-0000-0000-000000000001',
    'FARM003',
    'Lakshmi Devi',
    '9000000003',
    'Ghatkesar'
)
ON CONFLICT (
    organisation_id,
    farmer_code
)
DO NOTHING;


-- ============================================================
-- COLLECTION CENTRES
-- ============================================================

INSERT INTO collection_centres (
    id,
    organisation_id,
    code,
    name,
    location,
    capacity_litres
)
VALUES
(
    '50000000-0000-0000-0000-000000000001',
    '10000000-0000-0000-0000-000000000001',
    'CC001',
    'Medchal Collection Centre',
    'Medchal, Telangana',
    10000
),
(
    '50000000-0000-0000-0000-000000000002',
    '10000000-0000-0000-0000-000000000001',
    'CC002',
    'Shamirpet Collection Centre',
    'Shamirpet, Telangana',
    8000
)
ON CONFLICT (
    organisation_id,
    code
)
DO NOTHING;


-- ============================================================
-- PRODUCTS
-- ============================================================

INSERT INTO products (
    id,
    organisation_id,
    code,
    name,
    unit
)
VALUES
(
    '60000000-0000-0000-0000-000000000001',
    '10000000-0000-0000-0000-000000000001',
    'MILK_STD',
    'Standard Milk',
    'LITRE'
),
(
    '60000000-0000-0000-0000-000000000002',
    '10000000-0000-0000-0000-000000000001',
    'MILK_FULL',
    'Full Cream Milk',
    'LITRE'
),
(
    '60000000-0000-0000-0000-000000000003',
    '10000000-0000-0000-0000-000000000001',
    'CURD',
    'Curd',
    'KG'
)
ON CONFLICT (
    organisation_id,
    code
)
DO NOTHING;


-- ============================================================
-- TANKERS
-- ============================================================

INSERT INTO tankers (
    organisation_id,
    vehicle_number,
    capacity_litres,
    status
)
VALUES
(
    '10000000-0000-0000-0000-000000000001',
    'TS08DA1001',
    10000,
    'AVAILABLE'
),
(
    '10000000-0000-0000-0000-000000000001',
    'TS08DA1002',
    8000,
    'AVAILABLE'
)
ON CONFLICT (
    organisation_id,
    vehicle_number
)
DO NOTHING;


-- ============================================================
-- MILK LOTS
-- ============================================================

INSERT INTO milk_lots (
    id,
    organisation_id,
    farmer_id,
    collection_centre_id,
    lot_number,
    quantity_litres,
    collected_at,
    status
)
VALUES
(
    '70000000-0000-0000-0000-000000000001',
    '10000000-0000-0000-0000-000000000001',
    '40000000-0000-0000-0000-000000000001',
    '50000000-0000-0000-0000-000000000001',
    'LOT-2026-001',
    425.50,
    NOW() - INTERVAL '2 hours',
    'ACCEPTED'
),
(
    '70000000-0000-0000-0000-000000000002',
    '10000000-0000-0000-0000-000000000001',
    '40000000-0000-0000-0000-000000000002',
    '50000000-0000-0000-0000-000000000002',
    'LOT-2026-002',
    380.00,
    NOW() - INTERVAL '1 hour',
    'ACCEPTED'
),
(
    '70000000-0000-0000-0000-000000000003',
    '10000000-0000-0000-0000-000000000001',
    '40000000-0000-0000-0000-000000000003',
    '50000000-0000-0000-0000-000000000001',
    'LOT-2026-003',
    210.75,
    NOW() - INTERVAL '30 minutes',
    'TESTING'
)
ON CONFLICT (
    organisation_id,
    lot_number
)
DO NOTHING;


-- ============================================================
-- QUALITY TESTS
-- ============================================================

INSERT INTO quality_tests (
    organisation_id,
    milk_lot_id,
    technician_id,
    fat_percentage,
    snf_percentage,
    temperature_celsius,
    result
)
VALUES
(
    '10000000-0000-0000-0000-000000000001',
    '70000000-0000-0000-0000-000000000001',
    '30000000-0000-0000-0000-000000000004',
    4.20,
    8.60,
    4.50,
    'PASS'
),
(
    '10000000-0000-0000-0000-000000000001',
    '70000000-0000-0000-0000-000000000002',
    '30000000-0000-0000-0000-000000000004',
    4.00,
    8.50,
    4.80,
    'PASS'
);


-- ============================================================
-- KPI SNAPSHOTS
-- ============================================================

INSERT INTO kpi_snapshots (
    organisation_id,
    snapshot_time,
    collection_volume,
    fat_percentage,
    snf_percentage,
    rejection_rate,
    chilling_time_minutes,
    plant_yield,
    spoilage_rate,
    delivery_sla_percentage,
    payment_accuracy_percentage
)
VALUES
(
    '10000000-0000-0000-0000-000000000001',
    NOW() - INTERVAL '3 days',
    8700,
    4.10,
    8.50,
    2.50,
    42,
    91.50,
    1.90,
    94.00,
    98.20
),
(
    '10000000-0000-0000-0000-000000000001',
    NOW() - INTERVAL '2 days',
    9100,
    4.15,
    8.55,
    2.10,
    40,
    92.30,
    1.60,
    95.20,
    98.70
),
(
    '10000000-0000-0000-0000-000000000001',
    NOW() - INTERVAL '1 day',
    9450,
    4.18,
    8.58,
    1.90,
    38,
    93.10,
    1.40,
    96.10,
    99.00
),
(
    '10000000-0000-0000-0000-000000000001',
    NOW(),
    9650,
    4.20,
    8.60,
    1.80,
    37,
    93.50,
    1.30,
    96.80,
    99.20
);


-- ============================================================
-- MODEL VERSIONS
-- ============================================================

INSERT INTO model_versions (
    model_type,
    version,
    provider,
    metrics,
    acceptance_thresholds,
    status,
    deployed_at
)
VALUES
(
    'MILK_VOLUME_FORECAST',
    '1.0.0',
    'INTERNAL',
    '{"mae": 220.5, "mape": 4.8}',
    '{"maxMape": 10}',
    'ACTIVE',
    NOW()
),
(
    'CAPACITY_FORECAST',
    '1.0.0',
    'INTERNAL',
    '{"mae": 3.1, "mape": 5.2}',
    '{"maxMape": 12}',
    'ACTIVE',
    NOW()
),
(
    'ANOMALY_DETECTION',
    '1.0.0',
    'INTERNAL',
    '{"precision": 0.91, "recall": 0.88}',
    '{"minimumPrecision": 0.85}',
    'ACTIVE',
    NOW()
)
ON CONFLICT (
    model_type,
    version
)
DO NOTHING;


-- ============================================================
-- THRESHOLDS
-- ============================================================

INSERT INTO thresholds (
    organisation_id,
    metric,
    warning_value,
    critical_value,
    operator,
    created_by
)
VALUES
(
    '10000000-0000-0000-0000-000000000001',
    'REJECTION_RATE',
    3.0,
    5.0,
    'GREATER_THAN',
    '30000000-0000-0000-0000-000000000001'
),
(
    '10000000-0000-0000-0000-000000000001',
    'SPOILAGE_RATE',
    2.0,
    4.0,
    'GREATER_THAN',
    '30000000-0000-0000-0000-000000000001'
),
(
    '10000000-0000-0000-0000-000000000001',
    'CHILLING_TIME_MINUTES',
    45,
    60,
    'GREATER_THAN',
    '30000000-0000-0000-0000-000000000001'
),
(
    '10000000-0000-0000-0000-000000000001',
    'DELIVERY_SLA_PERCENTAGE',
    95,
    90,
    'LESS_THAN',
    '30000000-0000-0000-0000-000000000001'
)
ON CONFLICT (
    organisation_id,
    metric
)
DO NOTHING;


-- ============================================================
-- SLA RULES
-- ============================================================

INSERT INTO sla_rules (
    organisation_id,
    workflow_type,
    target_minutes,
    warning_percentage
)
VALUES
(
    '10000000-0000-0000-0000-000000000001',
    'MILK_COLLECTION',
    120,
    80
),
(
    '10000000-0000-0000-0000-000000000001',
    'TESTING',
    30,
    80
),
(
    '10000000-0000-0000-0000-000000000001',
    'CHILLING',
    60,
    80
),
(
    '10000000-0000-0000-0000-000000000001',
    'TRANSPORT',
    180,
    80
),
(
    '10000000-0000-0000-0000-000000000001',
    'PROCESSING',
    240,
    80
),
(
    '10000000-0000-0000-0000-000000000001',
    'PACKAGING',
    120,
    80
),
(
    '10000000-0000-0000-0000-000000000001',
    'DISTRIBUTION',
    360,
    80
),
(
    '10000000-0000-0000-0000-000000000001',
    'SETTLEMENT',
    1440,
    80
),
(
    '10000000-0000-0000-0000-000000000001',
    'FARMER_SUPPORT',
    480,
    80
)
ON CONFLICT (
    organisation_id,
    workflow_type
)
DO NOTHING;


-- ============================================================
-- TASKS
-- ============================================================

INSERT INTO tasks (
    id,
    organisation_id,
    title,
    description,
    workflow_type,
    priority,
    assigned_to,
    due_at,
    status,
    created_by
)
VALUES
(
    '80000000-0000-0000-0000-000000000001',
    '10000000-0000-0000-0000-000000000001',
    'Verify chilling temperature',
    'Check temperature for milk lots received from Medchal.',
    'CHILLING',
    'HIGH',
    '30000000-0000-0000-0000-000000000004',
    NOW() + INTERVAL '1 hour',
    'OPEN',
    '30000000-0000-0000-0000-000000000002'
),
(
    '80000000-0000-0000-0000-000000000002',
    '10000000-0000-0000-0000-000000000001',
    'Review daily collection forecast',
    'Compare predicted volume against collection capacity.',
    'MILK_COLLECTION',
    'MEDIUM',
    '30000000-0000-0000-0000-000000000003',
    NOW() + INTERVAL '4 hours',
    'OPEN',
    '30000000-0000-0000-0000-000000000002'
);


-- ============================================================
-- CAPACITY PLANS
-- ============================================================

INSERT INTO capacity_plans (
    organisation_id,
    resource_type,
    resource_id,
    plan_date,
    available_capacity,
    planned_workload
)
VALUES
(
    '10000000-0000-0000-0000-000000000001',
    'COLLECTION_CENTRE',
    '50000000-0000-0000-0000-000000000001',
    CURRENT_DATE,
    10000,
    8200
),
(
    '10000000-0000-0000-0000-000000000001',
    'COLLECTION_CENTRE',
    '50000000-0000-0000-0000-000000000002',
    CURRENT_DATE,
    8000,
    7300
)
ON CONFLICT DO NOTHING;


-- ============================================================
-- CONFIGURATION
-- ============================================================

INSERT INTO configurations (
    organisation_id,
    config_key,
    config_value,
    updated_by
)
VALUES
(
    '10000000-0000-0000-0000-000000000001',
    'AI_HUMAN_REVIEW_REQUIRED',
    '{"enabled": true}',
    '30000000-0000-0000-0000-000000000001'
),
(
    '10000000-0000-0000-0000-000000000001',
    'DEFAULT_FORECAST_HORIZON',
    '{"days": 7}',
    '30000000-0000-0000-0000-000000000001'
),
(
    '10000000-0000-0000-0000-000000000001',
    'OPERATING_TIMEZONE',
    '{"timezone": "Asia/Kolkata"}',
    '30000000-0000-0000-0000-000000000001'
)
ON CONFLICT (
    organisation_id,
    config_key
)
DO NOTHING;


-- ============================================================
-- SAMPLE NOTIFICATIONS
-- ============================================================

INSERT INTO notifications (
    organisation_id,
    user_id,
    type,
    title,
    message,
    severity,
    status
)
VALUES
(
    '10000000-0000-0000-0000-000000000001',
    '30000000-0000-0000-0000-000000000002',
    'SYSTEM',
    'Daily operations ready',
    'The Dairy Predictive Operations Command Center is ready for today''s operations.',
    'INFO',
    'UNREAD'
),
(
    '10000000-0000-0000-0000-000000000001',
    '30000000-0000-0000-0000-000000000004',
    'TASK_ASSIGNED',
    'Task assigned',
    'Verify chilling temperature for incoming milk lots.',
    'WARNING',
    'UNREAD'
);


COMMIT;