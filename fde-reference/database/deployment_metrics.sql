CREATE SCHEMA IF NOT EXISTS fde_metrics;

CREATE TABLE IF NOT EXISTS fde_metrics.deployment_event (
  event_id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL,
  project_id text NOT NULL,
  deployment_id text NOT NULL,
  work_item_id text,
  asset_id text,
  asset_version text,
  work_type text NOT NULL CHECK (work_type IN (
    'standard_product','standard_config','reusable_extension',
    'customer_specific','rework','operations'
  )),
  person_hours numeric(12,2) NOT NULL DEFAULT 0 CHECK (person_hours >= 0),
  baseline_hours numeric(12,2) CHECK (baseline_hours >= 0),
  scope_unit numeric(12,2) CHECK (scope_unit >= 0),
  customer_wait_hours numeric(12,2) CHECK (customer_wait_hours >= 0),
  engineering_hours numeric(12,2) CHECK (engineering_hours >= 0),
  estimated_saved_hours numeric(12,2) CHECK (estimated_saved_hours >= 0),
  realized_saved_hours numeric(12,2) CHECK (realized_saved_hours >= 0),
  eligible_task_count bigint CHECK (eligible_task_count >= 0),
  completed_task_count bigint CHECK (completed_task_count >= 0),
  evidence_link text,
  owner_id text NOT NULL,
  approved_by text,
  recorded_at timestamptz NOT NULL DEFAULT now(),
  CHECK (completed_task_count IS NULL OR eligible_task_count IS NULL OR completed_task_count <= eligible_task_count)
);

ALTER TABLE fde_metrics.deployment_event ENABLE ROW LEVEL SECURITY;
ALTER TABLE fde_metrics.deployment_event FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS deployment_event_tenant ON fde_metrics.deployment_event;
CREATE POLICY deployment_event_tenant ON fde_metrics.deployment_event
  USING (tenant_id = app.current_tenant_id())
  WITH CHECK (tenant_id = app.current_tenant_id());

CREATE INDEX IF NOT EXISTS deployment_event_project_time
  ON fde_metrics.deployment_event (tenant_id, project_id, recorded_at);
CREATE INDEX IF NOT EXISTS deployment_event_asset
  ON fde_metrics.deployment_event (tenant_id, asset_id, asset_version);
