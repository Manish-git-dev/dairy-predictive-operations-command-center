-- PostgreSQL schema entry point.
-- Create UUID-based tables for organisations, users/RBAC, dairy domain entities,
-- operational events, KPIs, forecasts, anomalies, risks, tasks/escalations,
-- notifications, AI runs/reviews, reports, configuration, attachments, and append-only audits.
-- ============================================================
-- DAIRY PREDICTIVE OPERATIONS COMMAND CENTER
-- PostgreSQL Database Schema
-- ============================================================

BEGIN;

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ============================================================
-- UTILITY FUNCTION
-- ============================================================

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;


-- ============================================================
-- 1. ORGANISATIONS
-- ============================================================

CREATE TABLE IF NOT EXISTS organisations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    name VARCHAR(150) NOT NULL,
    code VARCHAR(50) NOT NULL UNIQUE,

    timezone VARCHAR(100)
        NOT NULL DEFAULT 'Asia/Kolkata',

    status VARCHAR(20)
        NOT NULL DEFAULT 'ACTIVE'
        CHECK (
            status IN (
                'ACTIVE',
                'INACTIVE'
            )
        ),

    created_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW(),

    deleted_at TIMESTAMPTZ
);


-- ============================================================
-- 2. ROLES
-- ============================================================

CREATE TABLE IF NOT EXISTS roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    name VARCHAR(50)
        NOT NULL UNIQUE,

    description TEXT,

    created_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW()
);


-- ============================================================
-- 3. PERMISSIONS
-- ============================================================

CREATE TABLE IF NOT EXISTS permissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    code VARCHAR(100)
        NOT NULL UNIQUE,

    description TEXT,

    created_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW()
);


-- ============================================================
-- 4. ROLE PERMISSIONS
-- ============================================================

CREATE TABLE IF NOT EXISTS role_permissions (
    role_id UUID NOT NULL
        REFERENCES roles(id)
        ON DELETE CASCADE,

    permission_id UUID NOT NULL
        REFERENCES permissions(id)
        ON DELETE CASCADE,

    PRIMARY KEY (
        role_id,
        permission_id
    )
);


-- ============================================================
-- 5. USERS
-- ============================================================

CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    organisation_id UUID NOT NULL
        REFERENCES organisations(id),

    role_id UUID NOT NULL
        REFERENCES roles(id),

    email VARCHAR(255)
        NOT NULL,

    password_hash TEXT
        NOT NULL,

    first_name VARCHAR(100)
        NOT NULL,

    last_name VARCHAR(100)
        NOT NULL,

    status VARCHAR(20)
        NOT NULL DEFAULT 'ACTIVE'
        CHECK (
            status IN (
                'ACTIVE',
                'INACTIVE',
                'LOCKED'
            )
        ),

    failed_login_attempts INTEGER
        NOT NULL DEFAULT 0
        CHECK (failed_login_attempts >= 0),

    locked_until TIMESTAMPTZ,

    last_login_at TIMESTAMPTZ,

    password_changed_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW(),

    deleted_at TIMESTAMPTZ,

    UNIQUE (
        organisation_id,
        email
    )
);


-- ============================================================
-- 6. FARMERS
-- ============================================================

CREATE TABLE IF NOT EXISTS farmers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    organisation_id UUID NOT NULL
        REFERENCES organisations(id),

    farmer_code VARCHAR(50)
        NOT NULL,

    name VARCHAR(150)
        NOT NULL,

    phone VARCHAR(30),

    village VARCHAR(150),

    status VARCHAR(20)
        NOT NULL DEFAULT 'ACTIVE'
        CHECK (
            status IN (
                'ACTIVE',
                'INACTIVE',
                'SUSPENDED'
            )
        ),

    created_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW(),

    deleted_at TIMESTAMPTZ,

    UNIQUE (
        organisation_id,
        farmer_code
    )
);


-- ============================================================
-- 7. COLLECTION CENTRES
-- ============================================================

CREATE TABLE IF NOT EXISTS collection_centres (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    organisation_id UUID NOT NULL
        REFERENCES organisations(id),

    code VARCHAR(50) NOT NULL,

    name VARCHAR(150) NOT NULL,

    location TEXT,

    capacity_litres NUMERIC(14,2)
        CHECK (
            capacity_litres IS NULL
            OR capacity_litres >= 0
        ),

    status VARCHAR(20)
        NOT NULL DEFAULT 'ACTIVE'
        CHECK (
            status IN (
                'ACTIVE',
                'INACTIVE',
                'MAINTENANCE'
            )
        ),

    created_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW(),

    deleted_at TIMESTAMPTZ,

    UNIQUE (
        organisation_id,
        code
    )
);


-- ============================================================
-- 8. MILK LOTS
-- ============================================================

CREATE TABLE IF NOT EXISTS milk_lots (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    organisation_id UUID NOT NULL
        REFERENCES organisations(id),

    farmer_id UUID
        REFERENCES farmers(id),

    collection_centre_id UUID
        REFERENCES collection_centres(id),

    lot_number VARCHAR(100)
        NOT NULL,

    quantity_litres NUMERIC(14,2)
        NOT NULL
        CHECK (quantity_litres > 0),

    collected_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW(),

    status VARCHAR(30)
        NOT NULL DEFAULT 'COLLECTED'
        CHECK (
            status IN (
                'COLLECTED',
                'TESTING',
                'ACCEPTED',
                'REJECTED',
                'CHILLING',
                'DISPATCHED',
                'RECEIVED',
                'PROCESSED'
            )
        ),

    version INTEGER
        NOT NULL DEFAULT 1
        CHECK (version > 0),

    created_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW(),

    UNIQUE (
        organisation_id,
        lot_number
    )
);


-- ============================================================
-- 9. QUALITY TESTS
-- ============================================================

CREATE TABLE IF NOT EXISTS quality_tests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    organisation_id UUID NOT NULL
        REFERENCES organisations(id),

    milk_lot_id UUID NOT NULL
        REFERENCES milk_lots(id),

    technician_id UUID
        REFERENCES users(id),

    fat_percentage NUMERIC(5,2)
        CHECK (
            fat_percentage IS NULL
            OR (
                fat_percentage >= 0
                AND fat_percentage <= 100
            )
        ),

    snf_percentage NUMERIC(5,2)
        CHECK (
            snf_percentage IS NULL
            OR (
                snf_percentage >= 0
                AND snf_percentage <= 100
            )
        ),

    temperature_celsius NUMERIC(6,2),

    result VARCHAR(20)
        NOT NULL
        CHECK (
            result IN (
                'PASS',
                'FAIL',
                'REVIEW'
            )
        ),

    rejection_reason TEXT,

    tested_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW(),

    created_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW()
);


-- ============================================================
-- 10. TANKERS
-- ============================================================

CREATE TABLE IF NOT EXISTS tankers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    organisation_id UUID NOT NULL
        REFERENCES organisations(id),

    vehicle_number VARCHAR(50)
        NOT NULL,

    capacity_litres NUMERIC(14,2)
        NOT NULL
        CHECK (capacity_litres > 0),

    status VARCHAR(30)
        NOT NULL DEFAULT 'AVAILABLE'
        CHECK (
            status IN (
                'AVAILABLE',
                'IN_TRANSIT',
                'MAINTENANCE',
                'INACTIVE'
            )
        ),

    created_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW(),

    deleted_at TIMESTAMPTZ,

    UNIQUE (
        organisation_id,
        vehicle_number
    )
);


-- ============================================================
-- 11. PRODUCTS
-- ============================================================

CREATE TABLE IF NOT EXISTS products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    organisation_id UUID NOT NULL
        REFERENCES organisations(id),

    code VARCHAR(50) NOT NULL,

    name VARCHAR(150) NOT NULL,

    unit VARCHAR(30)
        NOT NULL DEFAULT 'LITRE',

    status VARCHAR(20)
        NOT NULL DEFAULT 'ACTIVE'
        CHECK (
            status IN (
                'ACTIVE',
                'INACTIVE'
            )
        ),

    created_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW(),

    deleted_at TIMESTAMPTZ,

    UNIQUE (
        organisation_id,
        code
    )
);


-- ============================================================
-- 12. BATCHES
-- ============================================================

CREATE TABLE IF NOT EXISTS batches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    organisation_id UUID NOT NULL
        REFERENCES organisations(id),

    batch_number VARCHAR(100)
        NOT NULL,

    product_id UUID
        REFERENCES products(id),

    input_quantity NUMERIC(14,2)
        NOT NULL
        CHECK (input_quantity >= 0),

    output_quantity NUMERIC(14,2)
        CHECK (
            output_quantity IS NULL
            OR output_quantity >= 0
        ),

    started_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW(),

    completed_at TIMESTAMPTZ,

    status VARCHAR(30)
        NOT NULL DEFAULT 'IN_PROGRESS'
        CHECK (
            status IN (
                'PLANNED',
                'IN_PROGRESS',
                'COMPLETED',
                'FAILED',
                'CANCELLED'
            )
        ),

    version INTEGER
        NOT NULL DEFAULT 1,

    created_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW(),

    UNIQUE (
        organisation_id,
        batch_number
    )
);


-- ============================================================
-- 13. INVENTORY
-- ============================================================

CREATE TABLE IF NOT EXISTS inventory (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    organisation_id UUID NOT NULL
        REFERENCES organisations(id),

    product_id UUID NOT NULL
        REFERENCES products(id),

    location_id UUID,

    quantity NUMERIC(16,2)
        NOT NULL DEFAULT 0
        CHECK (quantity >= 0),

    reserved_quantity NUMERIC(16,2)
        NOT NULL DEFAULT 0
        CHECK (reserved_quantity >= 0),

    version INTEGER
        NOT NULL DEFAULT 1,

    created_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW(),

    UNIQUE (
        organisation_id,
        product_id,
        location_id
    )
);


-- ============================================================
-- 14. PAYMENTS
-- ============================================================

CREATE TABLE IF NOT EXISTS payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    organisation_id UUID NOT NULL
        REFERENCES organisations(id),

    farmer_id UUID NOT NULL
        REFERENCES farmers(id),

    amount NUMERIC(16,2)
        NOT NULL
        CHECK (amount >= 0),

    payment_reference VARCHAR(150)
        NOT NULL,

    status VARCHAR(30)
        NOT NULL DEFAULT 'PENDING'
        CHECK (
            status IN (
                'PENDING',
                'APPROVED',
                'PROCESSING',
                'PAID',
                'FAILED',
                'CANCELLED'
            )
        ),

    due_at TIMESTAMPTZ,

    paid_at TIMESTAMPTZ,

    version INTEGER
        NOT NULL DEFAULT 1,

    created_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW(),

    UNIQUE (
        organisation_id,
        payment_reference
    )
);


-- ============================================================
-- 15. OPERATIONAL EVENTS
-- ============================================================

CREATE TABLE IF NOT EXISTS operational_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    organisation_id UUID NOT NULL
        REFERENCES organisations(id),

    event_type VARCHAR(100)
        NOT NULL,

    entity_type VARCHAR(100)
        NOT NULL,

    entity_id UUID,

    event_time TIMESTAMPTZ
        NOT NULL DEFAULT NOW(),

    location_id UUID,

    payload JSONB
        NOT NULL DEFAULT '{}'::jsonb,

    created_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW()
);


-- ============================================================
-- 16. KPI SNAPSHOTS
-- ============================================================

CREATE TABLE IF NOT EXISTS kpi_snapshots (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    organisation_id UUID NOT NULL
        REFERENCES organisations(id),

    snapshot_time TIMESTAMPTZ
        NOT NULL DEFAULT NOW(),

    collection_volume NUMERIC(16,2),

    fat_percentage NUMERIC(7,3),

    snf_percentage NUMERIC(7,3),

    rejection_rate NUMERIC(7,3),

    chilling_time_minutes NUMERIC(10,2),

    plant_yield NUMERIC(7,3),

    spoilage_rate NUMERIC(7,3),

    delivery_sla_percentage NUMERIC(7,3),

    payment_accuracy_percentage NUMERIC(7,3),

    created_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW()
);


-- ============================================================
-- 17. MODEL VERSIONS
-- ============================================================

CREATE TABLE IF NOT EXISTS model_versions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    model_type VARCHAR(100)
        NOT NULL,

    version VARCHAR(100)
        NOT NULL,

    provider VARCHAR(100),

    metrics JSONB
        NOT NULL DEFAULT '{}'::jsonb,

    acceptance_thresholds JSONB
        NOT NULL DEFAULT '{}'::jsonb,

    status VARCHAR(30)
        NOT NULL DEFAULT 'ACTIVE'
        CHECK (
            status IN (
                'ACTIVE',
                'INACTIVE',
                'RETIRED',
                'TESTING'
            )
        ),

    deployed_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW(),

    UNIQUE (
        model_type,
        version
    )
);


-- ============================================================
-- 18. AI RUNS
-- ============================================================

CREATE TABLE IF NOT EXISTS ai_runs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    organisation_id UUID NOT NULL
        REFERENCES organisations(id),

    model_version_id UUID
        REFERENCES model_versions(id),

    run_type VARCHAR(100)
        NOT NULL,

    input_snapshot JSONB
        NOT NULL DEFAULT '{}'::jsonb,

    output JSONB
        NOT NULL DEFAULT '{}'::jsonb,

    confidence NUMERIC(5,4)
        CHECK (
            confidence IS NULL
            OR (
                confidence >= 0
                AND confidence <= 1
            )
        ),

    explanation TEXT,

    status VARCHAR(30)
        NOT NULL DEFAULT 'COMPLETED'
        CHECK (
            status IN (
                'PENDING',
                'RUNNING',
                'COMPLETED',
                'FAILED'
            )
        ),

    requested_by UUID
        REFERENCES users(id),

    started_at TIMESTAMPTZ,

    completed_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW()
);


-- ============================================================
-- 19. FORECAST SERIES
-- ============================================================

CREATE TABLE IF NOT EXISTS forecast_series (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    organisation_id UUID NOT NULL
        REFERENCES organisations(id),

    forecast_type VARCHAR(100)
        NOT NULL,

    location_id UUID,

    forecast_time TIMESTAMPTZ
        NOT NULL DEFAULT NOW(),

    target_time TIMESTAMPTZ
        NOT NULL,

    predicted_value NUMERIC(18,4)
        NOT NULL,

    lower_bound NUMERIC(18,4),

    upper_bound NUMERIC(18,4),

    actual_value NUMERIC(18,4),

    confidence NUMERIC(5,4)
        CHECK (
            confidence IS NULL
            OR (
                confidence >= 0
                AND confidence <= 1
            )
        ),

    model_version_id UUID
        REFERENCES model_versions(id),

    input_snapshot JSONB
        NOT NULL DEFAULT '{}'::jsonb,

    status VARCHAR(30)
        NOT NULL DEFAULT 'COMPLETED'
        CHECK (
            status IN (
                'PENDING',
                'COMPLETED',
                'FAILED'
            )
        ),

    created_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW()
);


-- ============================================================
-- 20. ANOMALY EVENTS
-- ============================================================

CREATE TABLE IF NOT EXISTS anomaly_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    organisation_id UUID NOT NULL
        REFERENCES organisations(id),

    metric VARCHAR(100)
        NOT NULL,

    entity_type VARCHAR(100),

    entity_id UUID,

    observed_value NUMERIC(18,4),

    expected_value NUMERIC(18,4),

    deviation NUMERIC(18,4),

    severity VARCHAR(20)
        NOT NULL
        CHECK (
            severity IN (
                'LOW',
                'MEDIUM',
                'HIGH',
                'CRITICAL'
            )
        ),

    confidence NUMERIC(5,4)
        CHECK (
            confidence IS NULL
            OR (
                confidence >= 0
                AND confidence <= 1
            )
        ),

    contributing_factors JSONB
        NOT NULL DEFAULT '[]'::jsonb,

    detected_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW(),

    status VARCHAR(30)
        NOT NULL DEFAULT 'OPEN'
        CHECK (
            status IN (
                'OPEN',
                'UNDER_REVIEW',
                'RESOLVED',
                'DISMISSED'
            )
        ),

    created_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW()
);


-- ============================================================
-- 21. RISK SCORES
-- ============================================================

CREATE TABLE IF NOT EXISTS risk_scores (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    organisation_id UUID NOT NULL
        REFERENCES organisations(id),

    entity_type VARCHAR(100)
        NOT NULL,

    entity_id UUID NOT NULL,

    risk_type VARCHAR(100)
        NOT NULL,

    score NUMERIC(6,2)
        NOT NULL
        CHECK (
            score >= 0
            AND score <= 100
        ),

    risk_level VARCHAR(20)
        NOT NULL
        CHECK (
            risk_level IN (
                'LOW',
                'MEDIUM',
                'HIGH',
                'CRITICAL'
            )
        ),

    confidence NUMERIC(5,4)
        CHECK (
            confidence IS NULL
            OR (
                confidence >= 0
                AND confidence <= 1
            )
        ),

    factors JSONB
        NOT NULL DEFAULT '{}'::jsonb,

    calculated_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW(),

    created_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW()
);


-- ============================================================
-- 22. THRESHOLDS
-- ============================================================

CREATE TABLE IF NOT EXISTS thresholds (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    organisation_id UUID NOT NULL
        REFERENCES organisations(id),

    metric VARCHAR(100)
        NOT NULL,

    warning_value NUMERIC(18,4)
        NOT NULL,

    critical_value NUMERIC(18,4)
        NOT NULL,

    operator VARCHAR(30)
        NOT NULL DEFAULT 'GREATER_THAN'
        CHECK (
            operator IN (
                'GREATER_THAN',
                'GREATER_THAN_OR_EQUAL',
                'LESS_THAN',
                'LESS_THAN_OR_EQUAL',
                'EQUAL'
            )
        ),

    enabled BOOLEAN
        NOT NULL DEFAULT TRUE,

    created_by UUID
        REFERENCES users(id),

    created_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW(),

    UNIQUE (
        organisation_id,
        metric
    )
);


-- ============================================================
-- 23. SLA RULES
-- ============================================================

CREATE TABLE IF NOT EXISTS sla_rules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    organisation_id UUID NOT NULL
        REFERENCES organisations(id),

    workflow_type VARCHAR(100)
        NOT NULL,

    target_minutes INTEGER
        NOT NULL
        CHECK (target_minutes > 0),

    warning_percentage NUMERIC(5,2)
        NOT NULL DEFAULT 80
        CHECK (
            warning_percentage >= 0
            AND warning_percentage <= 100
        ),

    enabled BOOLEAN
        NOT NULL DEFAULT TRUE,

    created_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW(),

    UNIQUE (
        organisation_id,
        workflow_type
    )
);


-- ============================================================
-- 24. CAPACITY PLANS
-- ============================================================

CREATE TABLE IF NOT EXISTS capacity_plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    organisation_id UUID NOT NULL
        REFERENCES organisations(id),

    resource_type VARCHAR(100)
        NOT NULL,

    resource_id UUID NOT NULL,

    plan_date DATE NOT NULL,

    available_capacity NUMERIC(16,2)
        NOT NULL
        CHECK (available_capacity >= 0),

    planned_workload NUMERIC(16,2)
        NOT NULL
        CHECK (planned_workload >= 0),

    created_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW(),

    UNIQUE (
        organisation_id,
        resource_type,
        resource_id,
        plan_date
    )
);


-- ============================================================
-- 25. RESOURCE CALENDARS
-- ============================================================

CREATE TABLE IF NOT EXISTS resource_calendars (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    organisation_id UUID NOT NULL
        REFERENCES organisations(id),

    resource_type VARCHAR(100)
        NOT NULL,

    resource_id UUID NOT NULL,

    start_time TIMESTAMPTZ
        NOT NULL,

    end_time TIMESTAMPTZ
        NOT NULL,

    availability_status VARCHAR(30)
        NOT NULL DEFAULT 'AVAILABLE'
        CHECK (
            availability_status IN (
                'AVAILABLE',
                'UNAVAILABLE',
                'MAINTENANCE',
                'RESERVED'
            )
        ),

    capacity NUMERIC(16,2),

    created_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW(),

    CHECK (end_time > start_time)
);


-- ============================================================
-- 26. TASKS
-- ============================================================

CREATE TABLE IF NOT EXISTS tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    organisation_id UUID NOT NULL
        REFERENCES organisations(id),

    title VARCHAR(255)
        NOT NULL,

    description TEXT,

    workflow_type VARCHAR(100)
        NOT NULL
        CHECK (
            workflow_type IN (
                'MILK_COLLECTION',
                'TESTING',
                'CHILLING',
                'TRANSPORT',
                'PROCESSING',
                'PACKAGING',
                'DISTRIBUTION',
                'SETTLEMENT',
                'FARMER_SUPPORT'
            )
        ),

    priority VARCHAR(20)
        NOT NULL DEFAULT 'MEDIUM'
        CHECK (
            priority IN (
                'LOW',
                'MEDIUM',
                'HIGH',
                'URGENT'
            )
        ),

    assigned_to UUID
        REFERENCES users(id),

    due_at TIMESTAMPTZ,

    completed_at TIMESTAMPTZ,

    status VARCHAR(30)
        NOT NULL DEFAULT 'OPEN'
        CHECK (
            status IN (
                'OPEN',
                'IN_PROGRESS',
                'BLOCKED',
                'ESCALATED',
                'CLOSED',
                'CANCELLED'
            )
        ),

    source_entity_type VARCHAR(100),

    source_entity_id UUID,

    created_by UUID NOT NULL
        REFERENCES users(id),

    version INTEGER
        NOT NULL DEFAULT 1
        CHECK (version > 0),

    created_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW(),

    deleted_at TIMESTAMPTZ
);


-- ============================================================
-- 27. ESCALATIONS
-- ============================================================

CREATE TABLE IF NOT EXISTS escalations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    organisation_id UUID NOT NULL
        REFERENCES organisations(id),

    task_id UUID NOT NULL
        REFERENCES tasks(id),

    escalated_by UUID NOT NULL
        REFERENCES users(id),

    escalated_to UUID
        REFERENCES users(id),

    reason TEXT NOT NULL,

    previous_priority VARCHAR(20),

    new_priority VARCHAR(20)
        NOT NULL,

    created_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW()
);


-- ============================================================
-- 28. APPROVALS
-- ============================================================

CREATE TABLE IF NOT EXISTS approvals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    organisation_id UUID NOT NULL
        REFERENCES organisations(id),

    ai_run_id UUID NOT NULL
        REFERENCES ai_runs(id),

    reviewer_id UUID NOT NULL
        REFERENCES users(id),

    decision VARCHAR(20)
        NOT NULL
        CHECK (
            decision IN (
                'APPROVED',
                'REJECTED'
            )
        ),

    reason TEXT NOT NULL,

    reviewed_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW(),

    created_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW()
);


-- ============================================================
-- 29. OVERRIDES
-- ============================================================

CREATE TABLE IF NOT EXISTS overrides (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    organisation_id UUID NOT NULL
        REFERENCES organisations(id),

    ai_run_id UUID NOT NULL
        REFERENCES ai_runs(id),

    overridden_by UUID NOT NULL
        REFERENCES users(id),

    original_value JSONB
        NOT NULL,

    corrected_value JSONB
        NOT NULL,

    reason TEXT NOT NULL,

    created_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW()
);


-- ============================================================
-- 30. NOTIFICATIONS
-- ============================================================

CREATE TABLE IF NOT EXISTS notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    organisation_id UUID NOT NULL
        REFERENCES organisations(id),

    user_id UUID NOT NULL
        REFERENCES users(id),

    type VARCHAR(100)
        NOT NULL,

    title VARCHAR(255)
        NOT NULL,

    message TEXT
        NOT NULL,

    severity VARCHAR(20)
        NOT NULL DEFAULT 'INFO'
        CHECK (
            severity IN (
                'INFO',
                'WARNING',
                'LOW',
                'MEDIUM',
                'HIGH',
                'CRITICAL'
            )
        ),

    related_entity_type VARCHAR(100),

    related_entity_id UUID,

    status VARCHAR(20)
        NOT NULL DEFAULT 'UNREAD'
        CHECK (
            status IN (
                'UNREAD',
                'READ'
            )
        ),

    read_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW()
);


-- ============================================================
-- 31. REPORTS
-- ============================================================

CREATE TABLE IF NOT EXISTS reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    organisation_id UUID NOT NULL
        REFERENCES organisations(id),

    name VARCHAR(255)
        NOT NULL,

    report_type VARCHAR(100)
        NOT NULL,

    format VARCHAR(20)
        NOT NULL
        CHECK (
            format IN (
                'CSV',
                'JSON',
                'PDF'
            )
        ),

    filters JSONB
        NOT NULL DEFAULT '{}'::jsonb,

    status VARCHAR(30)
        NOT NULL DEFAULT 'PENDING'
        CHECK (
            status IN (
                'PENDING',
                'PROCESSING',
                'COMPLETED',
                'FAILED'
            )
        ),

    storage_reference TEXT,

    requested_by UUID
        REFERENCES users(id),

    created_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW()
);


-- ============================================================
-- 32. CONFIGURATIONS
-- ============================================================

CREATE TABLE IF NOT EXISTS configurations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    organisation_id UUID NOT NULL
        REFERENCES organisations(id),

    config_key VARCHAR(150)
        NOT NULL,

    config_value JSONB
        NOT NULL DEFAULT '{}'::jsonb,

    updated_by UUID
        REFERENCES users(id),

    created_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW(),

    UNIQUE (
        organisation_id,
        config_key
    )
);


-- ============================================================
-- 33. COMMENTS
-- ============================================================

CREATE TABLE IF NOT EXISTS comments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    organisation_id UUID NOT NULL
        REFERENCES organisations(id),

    entity_type VARCHAR(100)
        NOT NULL,

    entity_id UUID NOT NULL,

    user_id UUID NOT NULL
        REFERENCES users(id),

    content TEXT NOT NULL,

    created_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW(),

    deleted_at TIMESTAMPTZ
);


-- ============================================================
-- 34. ATTACHMENTS
-- ============================================================

CREATE TABLE IF NOT EXISTS attachments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    organisation_id UUID NOT NULL
        REFERENCES organisations(id),

    entity_type VARCHAR(100)
        NOT NULL,

    entity_id UUID NOT NULL,

    original_name VARCHAR(255)
        NOT NULL,

    mime_type VARCHAR(150)
        NOT NULL,

    file_size BIGINT
        NOT NULL
        CHECK (file_size >= 0),

    checksum VARCHAR(128)
        NOT NULL,

    storage_reference TEXT
        NOT NULL,

    storage_version VARCHAR(50)
        NOT NULL DEFAULT '1',

    access_policy VARCHAR(30)
        NOT NULL DEFAULT 'PRIVATE'
        CHECK (
            access_policy IN (
                'PRIVATE',
                'INTERNAL'
            )
        ),

    uploaded_by UUID NOT NULL
        REFERENCES users(id),

    created_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW(),

    deleted_at TIMESTAMPTZ
);


-- ============================================================
-- 35. AUDIT LOGS
-- ============================================================

CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    organisation_id UUID
        REFERENCES organisations(id),

    user_id UUID
        REFERENCES users(id),

    action VARCHAR(100)
        NOT NULL,

    entity_type VARCHAR(100),

    entity_id UUID,

    previous_value JSONB,

    new_value JSONB,

    outcome VARCHAR(30)
        NOT NULL DEFAULT 'SUCCESS',

    reason TEXT,

    ip_address INET,

    user_agent TEXT,

    metadata JSONB
        NOT NULL DEFAULT '{}'::jsonb,

    created_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW()
);


-- ============================================================
-- INDEXES
-- ============================================================

CREATE INDEX IF NOT EXISTS idx_users_org
ON users(organisation_id);

CREATE INDEX IF NOT EXISTS idx_users_email
ON users(email);

CREATE INDEX IF NOT EXISTS idx_farmers_org
ON farmers(organisation_id);

CREATE INDEX IF NOT EXISTS idx_collection_centres_org
ON collection_centres(organisation_id);

CREATE INDEX IF NOT EXISTS idx_milk_lots_org_collected
ON milk_lots(
    organisation_id,
    collected_at DESC
);

CREATE INDEX IF NOT EXISTS idx_milk_lots_farmer
ON milk_lots(farmer_id);

CREATE INDEX IF NOT EXISTS idx_quality_tests_lot
ON quality_tests(milk_lot_id);

CREATE INDEX IF NOT EXISTS idx_payments_farmer
ON payments(
    organisation_id,
    farmer_id
);

CREATE INDEX IF NOT EXISTS idx_operational_events_org_time
ON operational_events(
    organisation_id,
    event_time DESC
);

CREATE INDEX IF NOT EXISTS idx_operational_events_entity
ON operational_events(
    organisation_id,
    entity_type,
    entity_id
);

CREATE INDEX IF NOT EXISTS idx_kpi_org_time
ON kpi_snapshots(
    organisation_id,
    snapshot_time DESC
);

CREATE INDEX IF NOT EXISTS idx_forecasts_org_type_time
ON forecast_series(
    organisation_id,
    forecast_type,
    target_time DESC
);

CREATE INDEX IF NOT EXISTS idx_anomalies_org_time
ON anomaly_events(
    organisation_id,
    detected_at DESC
);

CREATE INDEX IF NOT EXISTS idx_anomalies_status
ON anomaly_events(
    organisation_id,
    status,
    severity
);

CREATE INDEX IF NOT EXISTS idx_risk_scores_entity
ON risk_scores(
    organisation_id,
    entity_type,
    entity_id,
    calculated_at DESC
);

CREATE INDEX IF NOT EXISTS idx_tasks_org_status
ON tasks(
    organisation_id,
    status
);

CREATE INDEX IF NOT EXISTS idx_tasks_assignee
ON tasks(
    organisation_id,
    assigned_to,
    status
);

CREATE INDEX IF NOT EXISTS idx_tasks_due
ON tasks(
    organisation_id,
    due_at
);

CREATE INDEX IF NOT EXISTS idx_notifications_user
ON notifications(
    organisation_id,
    user_id,
    status,
    created_at DESC
);

CREATE INDEX IF NOT EXISTS idx_reports_org
ON reports(
    organisation_id,
    created_at DESC
);

CREATE INDEX IF NOT EXISTS idx_ai_runs_org
ON ai_runs(
    organisation_id,
    created_at DESC
);

CREATE INDEX IF NOT EXISTS idx_approvals_ai_run
ON approvals(
    organisation_id,
    ai_run_id
);

CREATE INDEX IF NOT EXISTS idx_audit_org_time
ON audit_logs(
    organisation_id,
    created_at DESC
);

CREATE INDEX IF NOT EXISTS idx_audit_entity
ON audit_logs(
    organisation_id,
    entity_type,
    entity_id,
    created_at DESC
);


-- ============================================================
-- UPDATED_AT TRIGGERS
-- ============================================================

DROP TRIGGER IF EXISTS organisations_updated_at
ON organisations;

CREATE TRIGGER organisations_updated_at
BEFORE UPDATE ON organisations
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();


DROP TRIGGER IF EXISTS users_updated_at
ON users;

CREATE TRIGGER users_updated_at
BEFORE UPDATE ON users
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();


DROP TRIGGER IF EXISTS farmers_updated_at
ON farmers;

CREATE TRIGGER farmers_updated_at
BEFORE UPDATE ON farmers
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();


DROP TRIGGER IF EXISTS collection_centres_updated_at
ON collection_centres;

CREATE TRIGGER collection_centres_updated_at
BEFORE UPDATE ON collection_centres
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();


DROP TRIGGER IF EXISTS milk_lots_updated_at
ON milk_lots;

CREATE TRIGGER milk_lots_updated_at
BEFORE UPDATE ON milk_lots
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();


DROP TRIGGER IF EXISTS tankers_updated_at
ON tankers;

CREATE TRIGGER tankers_updated_at
BEFORE UPDATE ON tankers
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();


DROP TRIGGER IF EXISTS products_updated_at
ON products;

CREATE TRIGGER products_updated_at
BEFORE UPDATE ON products
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();


DROP TRIGGER IF EXISTS batches_updated_at
ON batches;

CREATE TRIGGER batches_updated_at
BEFORE UPDATE ON batches
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();


DROP TRIGGER IF EXISTS inventory_updated_at
ON inventory;

CREATE TRIGGER inventory_updated_at
BEFORE UPDATE ON inventory
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();


DROP TRIGGER IF EXISTS payments_updated_at
ON payments;

CREATE TRIGGER payments_updated_at
BEFORE UPDATE ON payments
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();


DROP TRIGGER IF EXISTS thresholds_updated_at
ON thresholds;

CREATE TRIGGER thresholds_updated_at
BEFORE UPDATE ON thresholds
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();


DROP TRIGGER IF EXISTS sla_rules_updated_at
ON sla_rules;

CREATE TRIGGER sla_rules_updated_at
BEFORE UPDATE ON sla_rules
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();


DROP TRIGGER IF EXISTS capacity_plans_updated_at
ON capacity_plans;

CREATE TRIGGER capacity_plans_updated_at
BEFORE UPDATE ON capacity_plans
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();


DROP TRIGGER IF EXISTS resource_calendars_updated_at
ON resource_calendars;

CREATE TRIGGER resource_calendars_updated_at
BEFORE UPDATE ON resource_calendars
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();


DROP TRIGGER IF EXISTS tasks_updated_at
ON tasks;

CREATE TRIGGER tasks_updated_at
BEFORE UPDATE ON tasks
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();


DROP TRIGGER IF EXISTS reports_updated_at
ON reports;

CREATE TRIGGER reports_updated_at
BEFORE UPDATE ON reports
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();


DROP TRIGGER IF EXISTS configurations_updated_at
ON configurations;

CREATE TRIGGER configurations_updated_at
BEFORE UPDATE ON configurations
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();


DROP TRIGGER IF EXISTS comments_updated_at
ON comments;

CREATE TRIGGER comments_updated_at
BEFORE UPDATE ON comments
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();


-- ============================================================
-- APPEND-ONLY AUDIT PROTECTION
-- ============================================================

CREATE OR REPLACE FUNCTION prevent_audit_modification()
RETURNS TRIGGER AS $$
BEGIN
    RAISE EXCEPTION
        'audit_logs is append-only and cannot be modified or deleted';
END;
$$ LANGUAGE plpgsql;


DROP TRIGGER IF EXISTS prevent_audit_update
ON audit_logs;

CREATE TRIGGER prevent_audit_update
BEFORE UPDATE ON audit_logs
FOR EACH ROW
EXECUTE FUNCTION prevent_audit_modification();


DROP TRIGGER IF EXISTS prevent_audit_delete
ON audit_logs;

CREATE TRIGGER prevent_audit_delete
BEFORE DELETE ON audit_logs
FOR EACH ROW
EXECUTE FUNCTION prevent_audit_modification();


COMMIT;