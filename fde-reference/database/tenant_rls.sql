-- Reference only. Run through reviewed migrations; never with the application superuser.
-- Required runtime condition: the DB role must not be SUPERUSER and must not have BYPASSRLS.
-- Index requirement: tenant_id must have a B-tree index, otherwise the RLS USING clause
-- causes a full table scan on every query.
-- Permission requirement: the runtime role must not be SUPERUSER and must not have BYPASSRLS,
-- otherwise FORCE RLS can be bypassed.

CREATE SCHEMA IF NOT EXISTS app;

CREATE TABLE IF NOT EXISTS app.tenant_resource (
  resource_id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL,
  payload jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes: RLS filtering core column + common query pattern
CREATE INDEX IF NOT EXISTS idx_tenant_resource_tenant_id
  ON app.tenant_resource (tenant_id);
CREATE INDEX IF NOT EXISTS idx_tenant_resource_tenant_created
  ON app.tenant_resource (tenant_id, created_at DESC);

ALTER TABLE app.tenant_resource ENABLE ROW LEVEL SECURITY;
ALTER TABLE app.tenant_resource FORCE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION app.current_tenant_id()
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY INVOKER
AS $$
  SELECT nullif(current_setting('app.tenant_id', true), '')::uuid
$$;

DROP POLICY IF EXISTS tenant_isolation ON app.tenant_resource;
CREATE POLICY tenant_isolation ON app.tenant_resource
  USING (tenant_id = app.current_tenant_id())
  WITH CHECK (tenant_id = app.current_tenant_id());

-- Per transaction, after identity verification in the service boundary:
-- BEGIN;
-- SELECT set_config('app.tenant_id', '<verified-tenant-uuid>', true); -- true = transaction local
-- ... queries ...
-- COMMIT;

-- Mandatory tests:
-- 1. missing app.tenant_id returns zero rows and rejects inserts;
-- 2. tenant A cannot read/update/delete tenant B;
-- 3. pooled connections do not retain tenant context after COMMIT/ROLLBACK;
-- 4. runtime role membership has no SUPERUSER/BYPASSRLS;
-- 5. policy remains enforced for table owner because FORCE RLS is enabled.

-- Permission management: explicit REVOKE from PUBLIC, GRANT to runtime role.
-- Assumes the runtime role 'app_runtime' already exists (CREATE ROLE app_runtime NOLOGIN;).
REVOKE ALL ON app.tenant_resource FROM PUBLIC;
REVOKE ALL ON SCHEMA app FROM PUBLIC;

GRANT USAGE ON SCHEMA app TO app_runtime;
GRANT SELECT, INSERT, UPDATE, DELETE ON app.tenant_resource TO app_runtime;

-- Security verification query (run after setup, must return zero rows):
-- SELECT rolname FROM pg_roles WHERE rolname = 'app_runtime' AND (rolsuper OR rolbypassrls);
