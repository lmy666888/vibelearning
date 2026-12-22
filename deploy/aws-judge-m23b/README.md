# M2.3B AWS preparation — NOT a deployment

No resources or services have been created. Do not initialize providers, log into AWS, plan against an account, apply, destroy, or start privileged containers without separate authorization. The existing application and execution gate are unchanged.

- `terraform/main.tf.json`: Terraform's official JSON syntax, exact AWS provider6.71.0 reference pin, every AWS resource gated off; worker count0, reviewed AMIsnull, invite CIDRsempty. No credentials, secret values, user-data, runtime bootstrap, SSH, public worker, worker IAM profile, NAT or worker internet/DNS/metadata access. This is a network/compute/identity skeleton, not an installed application or runtime. Terraform itself is unavailable and validation has NOT been executed.
- `terraform/terraform.tfvars.json.example`: default-off nonsecret input example; it is not auto-loaded, not a real account configuration or approval.
- `planning/assumptions.json`: explicit hypothetical us-east-1 cost/capacity assumptions; all rates except noted direct published evidence require re-quote, not a current bill or benchmark.
- `planning/{costs,capacity}.csv`: reproducible, spreadsheet-compatible estimates; AI is separate.

Safe offline reproduction, from project root:

```sh
python3 -B scripts/check_judge_cloud_plan.py
python3 -B scripts/model_judge_cloud.py --assumptions deploy/aws-judge-m23b/planning/assumptions.json --output-dir /tmp/vibelearning-m23b-model
```

These commands use standard-library local files only, no AWS SDK/CLI/network/credentials. Structural policy tests are not Terraform schema validation or sandbox certification. Approval, bootstrap/certificate, runtime and application migrations remain blockers. See [architecture](../../docs/CS_JUDGE_M23B_AWS_ARCHITECTURE.md), [cost/capacity](../../docs/CS_JUDGE_M23B_COST_AND_CAPACITY.md), [security](../../docs/CS_JUDGE_M23B_SECURITY_REVIEW.md), [runbook](../../docs/CS_JUDGE_M23B_DEPLOYMENT_RUNBOOK.md) and [approval package](../../docs/CS_JUDGE_M23B_APPROVAL_CHECKPOINT.md).
