---
name: devkit-spec:review
description: Architectural review and approval workflow
arguments:
  - name: action
    description: Action to perform
    required: true
    choices: [request, status, approve, reject, detailed, apply]
  - name: spec
    description: Specification ID
  - name: reviewers
    description: Comma-separated reviewers
  - name: type
    description: Review type
    choices: [architectural, detailed, security, performance]
    default: architectural
  - name: comment
    description: Review comment
---

# /devkit-spec:review

**Gate 9: Review Approved** — Architectural review workflow with spec-architect agent.

Invokes `spec-architect` agent (architectural) + `spec-reviewer` agent (detailed).

## Usage

```bash
# Request architectural review
/devkit-spec:review request --spec SPEC-042 --reviewers @architect,@tech-lead --type architectural

# Request detailed line-by-line review
/devkit-spec:review detailed --spec SPEC-042 --reviewers @reviewer1,@reviewer2

# Check review status
/devkit-spec:review status --spec SPEC-042

# Approve (reviewer action)
/devkit-spec:review approve --spec SPEC-042 --comment "LGTM, architecture sound"

# Reject (reviewer action)
/devkit-spec:review reject --spec SPEC-042 --comment "Missing error handling for gateway timeout"

# Apply — marks review as passed in pipeline
/devkit-spec:review apply --spec SPEC-042
```

## Review Types

| Type | Agent | Criteria | Typical Duration |
|------|-------|----------|------------------|
| `architectural` | `spec-architect` | Completeness, consistency, feasibility, alignment, testability | 1-2 days |
| `detailed` | `spec-reviewer` | Line-by-line, checklist, formatting, examples | 1 day |
| `security` | `spec-architect` + `code-auditor` | Auth, authz, data protection, threat model | 1-2 days |
| `performance` | `spec-architect` | Complexity, caching, query optimization, budgets | 1 day |

## Architectural Review (spec-architect agent)

```bash
/devkit-spec:review request --spec SPEC-042 --type architectural --reviewers @architect
```

**Agent checks:**

| Criterion | Checks |
|-----------|--------|
| **Completeness** | All sections present, user stories with AC, NFRs quantifiable, error scenarios, security, observability |
| **Consistency** | Naming conventions, shared schemas, error taxonomy, API patterns, data models, ADR references |
| **Feasibility** | Complexity estimation, tech constraints, performance achievable, security implementable, migration path |
| **Alignment** | Bounded contexts, integration patterns, data ownership, service boundaries, cross-cutting concerns |
| **Testability** | Requirements verifiable, contract testable, observable, chaos-ready |

**Output:**
```
📋 Architectural Review: SPEC-042

Status: ✅ APPROVED
Reviewer: @architect
Reviewed: 2026-12-12T14:00:00Z

## Scores
| Criterion | Score (1-5) | Notes |
|-----------|-------------|-------|
| Completeness | 5 | All sections complete, excellent AC |
| Consistency | 4 | Minor naming inconsistency in error codes |
| Feasibility | 5 | Well-scoped, clear migration path |
| Alignment | 5 | Fits payment domain, proper boundaries |
| Testability | 5 | Contract tests defined, observable |

## Findings
⚠️  Minor: Error code `REFUND_003` should follow `REFUND_AMOUNT_EXCEEDS_PAYMENT` pattern
✅  ADR-012 properly linked and accepted
✅  Idempotency strategy sound (ADR-012)
✅  Observability complete

## Approval
Approved by @architect with 1 minor suggestion.
Spec status: approved → ready for implementation
```

## Detailed Review (spec-reviewer agent)

```bash
/devkit-spec:review detailed --spec SPEC-042 --reviewers @reviewer1,@reviewer2
```

**Agent checks:**
- Line-by-line spec review
- Checklist validation
- Formatting and style
- Example completeness
- Cross-reference validity

## Pipeline Integration

After `/devkit-spec:review apply SPEC-042`:
- Gate 9 → passed
- All 9 gates complete → `/devkit-spec:apply` can proceed

## Review Workflow

```mermaid
graph TD
    A[Request Review] --> B{Type}
    B -->|Architectural| C[spec-architect agent]
    B -->|Detailed| D[spec-reviewer agent]
    C --> E[Review Report]
    D --> E
    E --> F{Approved?}
    F -->|Yes| G[Gate 9: PASSED]
    F -->|No| H[Return with Comments]
    H --> A
```

## Delegation

- `spec-architect` agent: architectural review, ADR approval, feasibility
- `spec-reviewer` agent: detailed line-by-line, checklist, workflow
- `traceability-auditor` agent: consulted for requirement coverage