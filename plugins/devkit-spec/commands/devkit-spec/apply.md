---
name: devkit-spec:apply
description: Execute complete SDD pipeline after all gates pass
arguments:
  - name: spec
    description: Specification ID to apply (e.g., SPEC-042)
    required: true
  - name: force
    description: Skip gate checks (NOT RECOMMENDED - breaks governance)
    default: false
  - name: commit
    description: Auto-commit with message (optional)
---

# /devkit-spec:apply

**Final pipeline gate — executes complete pipeline ONLY if all gates pass.**

This is the last step. The AI will verify every gate and block if anything is missing.

## Pipeline Gates (Must ALL Pass)

| # | Gate | Command | Verification |
|---|------|---------|--------------|
| 1 | **Spec Authored** | `/devkit-spec:openapi` \| `spec` | Spec exists, `status: approved` in frontmatter |
| 2 | **Tasks Defined** | `/devkit-spec:plan` | Tasks broken down, estimates, owners in `.devkit-spec/tasks.json` |
| 3 | **Governance** | `/devkit-spec:validate` | Rulesets pass: `extended`, `security`, `performance` |
| 4 | **ADRs Accepted** | `/devkit-spec:adr` | Required ADRs `status: accepted` |
| 5 | **Code Generated** | `/devkit-spec:generate` | Code in `.devkit-spec/generated/`, reviewed |
| 6 | **Tests Generated** | `/devkit-spec:test` | Tests in `.devkit-spec/tests/`, reviewed |
| 7 | **Contracts Verified** | `/devkit-spec:contract` | Pact contracts verified, published |
| 8 | **Traceability Complete** | `/devkit-spec:trace` | RTM done, coverage ≥ threshold (default 80%) |
| 9 | **Review Approved** | `/devkit-spec:review` | `spec-architect` approved |

## Usage

```bash
# Try to apply — AI checks all gates
/devkit-spec:apply SPEC-042

# Force apply (skip gates - NOT RECOMMENDED)
/devkit-spec:apply SPEC-042 --force

# Auto-commit after apply
/devkit-spec:apply SPEC-042 --commit "feat: implement SPEC-042 payment refunds"
```

## If Gates Missing — AI Blocks and Tells You What's Missing

```
❌ Cannot apply SPEC-042 — Gates not passed:

  ✅ Gate 1: Spec Authored          (status: approved)
  ✅ Gate 3: Governance             (extended, security, performance: PASS)
  ✅ Gate 5: Code Generated         (reviewed by @dev1)
  ✅ Gate 7: Contracts Verified
  ✅ Gate 8: Traceability Complete  (coverage: 87% ≥ 80%)
  ✅ Gate 9: Review Approved        (spec-architect: @architect)

  ❌ Gate 2: Tasks Defined          → Run: /devkit-spec:plan SPEC-042
  ❌ Gate 4: ADRs Accepted          → ADR-012 pending review
  ❌ Gate 6: Tests Generated        → Run: /devkit-spec:test SPEC-042

Missing: 3 gates. Complete them then retry.
```

## If All Gates Pass — Executes Pipeline

```
✅ All 9 gates passed for SPEC-042. Applying pipeline...

[1/6] Moving generated code → src/
       .devkit-spec/generated/types/ → src/types/
       .devkit-spec/generated/client/ → src/client/
       .devkit-spec/generated/server/ → src/server/
       .devkit-spec/generated/validation/ → src/middleware/

[2/6] Moving tests → tests/
       .devkit-spec/tests/contract/ → tests/contract/
       .devkit-spec/tests/property/ → tests/property/
       .devkit-spec/tests/integration/ → tests/integration/

[3/6] Publishing contracts → Pact Broker
       PUT /pacts/provider/PaymentService/consumer/OrderService/version/1.0.0

[4/6] Finalizing ADRs → docs/adr/
       .devkit-spec/adrs/draft-ADR-012.md → docs/adr/ADR-012.md
       Updated docs/adr/README.md index

[5/6] Updating traceability → docs/traceability/
       RTM: docs/traceability/rtm-SPEC-042.md
       Coverage: docs/traceability/coverage-SPEC-042.md
       Compliance: docs/traceability/compliance-SPEC-042.html

[6/6] Updating spec status
       SPEC-042.md: status: approved → implemented

✅ SPEC-042 applied successfully.

📝 Commit created: abc1234 "feat: implement SPEC-042 payment refunds"
📊 Pipeline state saved: .devkit-spec/pipeline-state-SPEC-042.json
```

## Pipeline State (`.devkit-spec/pipeline-state-{SPEC}.json`)

```json
{
  "spec": "SPEC-042",
  "version": "1.0.0",
  "gates": {
    "spec-authored": { "status": "passed", "at": "2026-12-12T10:00:00Z", "spec": "SPEC-042.md" },
    "tasks-defined": { "status": "passed", "at": "2026-12-12T10:15:00Z", "taskCount": 12 },
    "governance": { "status": "passed", "rulesets": ["extended","security","performance"], "at": "2026-12-12T10:30:00Z" },
    "adrs": { "status": "passed", "adrs": ["ADR-012"], "at": "2026-12-12T11:00:00Z" },
    "code-generated": { "status": "passed", "reviewedBy": "@dev1", "at": "2026-12-12T12:00:00Z", "files": 23 },
    "tests-generated": { "status": "passed", "reviewedBy": "@dev1", "at": "2026-12-12T12:30:00Z", "testFiles": 18 },
    "contracts": { "status": "passed", "verified": true, "published": true, "at": "2026-12-12T13:00:00Z" },
    "traceability": { "status": "passed", "coverage": 0.87, "threshold": 0.8, "at": "2026-12-12T13:30:00Z" },
    "review": { "status": "passed", "approvedBy": "@architect", "at": "2026-12-12T14:00:00Z" }
  },
  "appliedAt": "2026-12-12T14:30:00Z",
  "commit": "abc1234",
  "pipelineVersion": "1.0"
}
```

## What Each Gate Checks

### Gate 1: Spec Authored
- Spec file exists in `specs/`
- Frontmatter has `status: approved`
- All required sections present

### Gate 2: Tasks Defined
- `.devkit-spec/tasks-{SPEC}.json` exists
- Tasks have: id, title, estimate, owner, dependencies
- Sum of estimates ≤ sprint capacity

### Gate 3: Governance
- `/devkit-spec:validate` ran with required rulesets
- No errors (warnings allowed if configured)
- Results saved in `.devkit-spec/validation-{SPEC}.json`

### Gate 4: ADRs Accepted
- All ADRs in `specs/{SPEC}.md` frontmatter `relatedAdrs` have `status: accepted`
- ADR files exist in `docs/adr/`

### Gate 5: Code Generated
- `.devkit-spec/generated/` has code for all target languages
- Developer reviewed (tracked in `reviewedBy`)

### Gate 6: Tests Generated
- `.devkit-spec/tests/` has contract/property/integration tests
- Developer reviewed

### Gate 7: Contracts Verified
- Pact contracts verified against provider
- Published to broker (if configured)

### Gate 8: Traceability Complete
- RTM generated: requirements ↔ code ↔ tests
- Coverage ≥ threshold (configurable, default 80%)
- Compliance report generated

### Gate 9: Review Approved
- `spec-architect` agent approved
- Approval recorded with reviewer and timestamp

---

**Use `/devkit-spec:apply SPEC-042` when you're ready to ship.**