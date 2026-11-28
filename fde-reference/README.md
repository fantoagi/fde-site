# FDE Technical Control Reference Pack

> Release baseline: 2026-08-18  
> Purpose: connect the governance controls in the FDE practice system to implementable technical assets and production evidence.

## Important boundary

This pack defines control contracts and implementation scaffolds. It is not a complete production application. Production use requires pinned versions, verified identity infrastructure, environment-specific integration, model and hardware compatibility evidence, security testing, operational readiness and formally authorized approvals.

## Core implementation principles

- Trusted identity and tenant context must be established before any business tool executes.
- Container orchestration is a deployment mechanism, not an authorization or tenant-isolation control.
- Database isolation uses FORCE RLS, least-privilege runtime roles, transaction-scoped context and negative tests.
- Content marking applies at generation, export, transformation and distribution boundaries.
- Delivery metrics use auditable event contracts and evidence links rather than manually reported ratios.
- Model import uses a manifest covering every shard, index, tokenizer, configuration and license artifact.
- Protocol, SDK, image, model, driver, firmware and inference-engine versions are pinned and verified as one deployment baseline.

## Files

- control-mapping.yaml — control objective, implementation boundary, reference assets and production evidence.
- evals/veto-policy.yaml — V0–V3 policy and assurance evidence.
- database/tenant_rls.sql — PostgreSQL tenant-isolation reference.
- database/deployment_metrics.sql — metrics event store and RLS.
- metrics/deployment-event.schema.json — event contract for CSER/RDS/RTR/RL/AD/FDI/ARR.
- marking/content-marking-contract.yaml — content-marking interface and acceptance contract.
- deployment/version-manifest.example.yaml — runtime, image, protocol and hardware version baseline.
- deployment/model-manifest.schema.json — shard-aware model artifact manifest.

## Adoption sequence

1. Assign a named Accountable person for every control in control-mapping.yaml.
2. Freeze protocol, framework, image, model, driver and hardware versions.
3. Apply database controls using a non-superuser runtime role.
4. Integrate verified identity context before registering business tools.
5. Implement marking and metrics contracts at the relevant output and delivery boundaries.
6. Run negative authorization, mutation, failure-recovery and format-transformation tests.
7. Attach test results, logs and approvals to the PRR evidence ledger.
