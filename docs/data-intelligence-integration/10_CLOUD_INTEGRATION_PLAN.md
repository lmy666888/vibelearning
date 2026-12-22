# Local-first versus optional Azure integration

## Actual academic cloud findings

The Part II final evidence records Entra-authenticated 69-file publication and full hash readback with SQL registry retrieval. Part III published44 objects/82,362,183 bytes. Initial East US/East US2 provisioning and earlier network configuration blocked Synapse attempts; accepted Central US Cloud V2 subsequently provisioned successfully and executed five real analytical SELECTs. Results reconcile exactly on integers/categories and within1e-12 for floats (max1.1102230246251565e-16), with95MB observed cumulative processing. This is no longer an unresolved academic Section3.5 blocker.

The actual account invoice and server-side query IDs are not in captured evidence. JDBC connection IDs are not SQL execution IDs. UTF-8 VARCHAR/collation warnings remain a limitation beyond the tested ASCII identifiers. Old source manifests retain historical NOT_UPLOADED/blocked state while later receipts record success; do not rewrite them. No current subscription quota, service availability, live firewall/RBAC, active billing, new region or price was queried in Phase0. Academic cloud success is not a current product deployment or a blanket authorization to use its resources.

## Proposed staged architecture

| Capability | Local-first baseline | Optional Azure counterpart | Gate / avoid |
|---|---|---|---|
| Operational DB | Existing approved M5.2 dedicated PostgreSQL17/socket target after separate authorization | Managed PostgreSQL with reviewed version/extensions/TLS/private access, backup and least-privilege roles | Current local_gate intentionally rejects remote DSNs; build a separately reviewed cloud composition, never disable its checks or disguise cloud as loopback |
| Asset store | Private filesystem, conditional publication and SHA registry | Separate product Blob/ADLS namespace, Entra/managed identity, bounded verified streaming | No account keys/SAS in app, no academic prefix reuse, new RBAC/write/delete/cost approval |
| Batch ETL | One bounded local worker + outbox and deterministic manifests | A simple scheduled bounded job/container after demonstrated operation need | No default Spark/Airflow/Kafka/Kubernetes; do not add idle compute for an academic rubric |
| Analytics | Owner-scoped PostgreSQL projections and local Gold batches | Optional on-demand query engine over approved typed assets when scans/load justify it | Synapse is not mandatory. Cold starts, minimum scan rounding and Unicode semantics need independent evaluation |
| Model registry/inference | Trusted pinned model worker, research-only or later explicit shadow | Restricted artifact storage and bounded private inference job/service | No public arbitrary Joblib uploads, auto-training or automatic promotion |
| Scheduled training | Manual reviewed offline job first | Later approval-gated compute schedule with dataset policy and budget | No real-data training rights inferred from progress sync consent |
| Secrets and identity | Existing private runtime material, no logs/history/commits | Reviewed secret manager / managed identities and token rotation | Cloud identity is separate from the Google BFF's learner identity; do not grant subscription-wide permissions |
| Monitoring | Sanitized service counters, lag/error/backup/erasure checks | Restricted operational logs/alerts with reviewed retention/egress | No raw prompt, source, user history or JWT logging |
| Backup/recovery | Approved encrypted backups, isolated restore + deletion replay | Managed backup + retained private lake manifests and recovery rehearsal | Document RPO/RTO and delete residual windows; do not assume provider backup means application recovery passed |

No new resource, provider registration, network rule or permission is required for Phase0. A future Azure target may use a new dedicated product prefix/account/container as separately approved; it must not modify the academic release or inherit academic contributor access automatically.

## Cost model and scaling triggers

No current Azure rate quote or monthly dollar estimate is asserted. Use then-current official pricing and the exact owner subscription/region/availability at the future approval gate. Historical95MB and approximatelyUSD0.000537 academic retail meter estimate are not a product forecast or invoice.

Monthly estimate formula: DB compute-hours + provisioned/storage/IO/backup + object GB-month by tier/redundancy + read/write/list operations + batch CPU/RAM duration + analytics billed scan bytes including rounding/auto-statistics + model serving/training hours + outbound/inter-region transfer + logs/retention/alerts + secret operations + private endpoints/DNS/NAT/IPv4 where applicable + taxes/support. AI token/search costs remain a separately governed budget. Explicitly list resources with nonzero idle minimum charges. Dollar budget alarms are notifications, not enforced hard billing caps; define execution cutoffs in application jobs as well.

Trigger a cloud proposal only when measured requirements justify it: multiple real devices needing reliable uptime; local backup/restore operations no longer meet approved recovery targets; DB/ETL lag breaches measured SLO at a supported load; typed analytical scans materially burden foreground traffic; or operational staffing/availability needs exceed a local host. Trigger Parquet/query-engine work using measured scan volume/cost and predicate pruning, not a predetermined learner count. Do not promise10k concurrent users from the planned10k synthetic workload.

## Exact future approval package

Owner review must include named resources/regions, existing-resource inventory without secrets, quota and actual subscription feasibility, exact service identities/scopes, private network/access paths, data purposes/retention/deletion, target storage prefix, schema/model versions, dependency/license review, maximum concurrency/runtime/processed bytes, cost estimate plus stop conditions, backup/restore rehearsal and rollback. Distinguish public regional support from subscription-specific provisioning. Approvals separately cover resource creation, DB migrations, auth/invitations, data egress, optional cloud writes/deletes, paid AI/search, training and deployment. A read-only academic cloud receipt authorizes none of those future operations.

Rollback first disables workers/exports/inference and returns to local/public deterministic behavior while preserving the operational authority. No automatic resource deletion or overwritten academic objects. Credential revocation, resource cleanup and any data-destructive rollback require their own reviewed action.
