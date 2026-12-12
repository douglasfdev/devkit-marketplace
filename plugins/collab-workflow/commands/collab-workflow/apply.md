---
name: collab-workflow:apply
description: Apply reviewed collaborative workflow outcomes
arguments:
  - name: target
    description: What to apply
    required: true
    choices: [plan, review, audit, all]
  - name: topic
    description: Planning topic
  - name: spec
    description: Specification ID
  - name: path
    description: Code path
---

# /collab-workflow:apply

**Apply Collaborative Outcomes** — Execute approved plans, reviews, and audit remediations.

## Usage

```bash
# Apply approved plan outcomes
/collab-workflow:apply plan --topic "Payment Refunds"

# Apply review decisions
/collab-workflow:apply review --spec SPEC-042

# Apply audit remediations
/collab-workflow:apply audit --path src/payments

# Apply all
/collab-workflow:apply all
```

## Apply Plan

Takes approved planning outcomes and creates actionable artifacts:

```bash
/collab-workflow:apply plan --topic "Payment Refunds"
```

**Actions:**
- Creates task breakdown (links to `/devkit-spec:plan`)
- Creates ADR drafts from design decisions
- Sets up project tracking (issues, milestones)
- Updates project documentation

## Apply Review

Implements approved review decisions:

```bash
/collab-workflow:apply review --spec SPEC-042
```

**Actions:**
- Creates tickets for review findings
- Updates spec with required changes
- Triggers `/devkit-spec:review apply` if architectural review passed

## Apply Audit

Executes approved audit remediations:

```bash
/collab-workflow:apply audit --path src/payments
```

**Actions:**
- Creates remediation tickets with priority
- Auto-fixes low-effort findings (formatting, simple patterns)
- Tracks compliance status

## Output

```
✅ Applied: Payment Refunds plan

Created:
- 8 tasks in project tracker (linked to SPEC-042)
- 1 ADR draft: ADR-012 (idempotency strategy)
- Milestone: "Refund API v1" (4 weeks)

📋 Applied: SPEC-042 review

Created:
- 3 tickets from architectural review suggestions
- Spec updated with minor naming fix

🔧 Applied: src/payments audit

Created:
- 6 remediation tickets (prioritized)
- Auto-fixed: 2 formatting issues
- Compliance tracker updated
```

## Integration

- Links to `/devkit-spec` pipeline for spec-driven work
- Creates GitHub/GitLab issues via API (if configured)
- Updates project documentation