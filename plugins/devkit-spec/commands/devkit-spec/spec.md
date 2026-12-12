---
name: devkit-spec:spec
description: Create, edit, or validate feature specifications (Markdown + YAML frontmatter)
arguments:
  - name: action
    description: Action to perform
    required: true
    choices: [create, edit, validate, apply]
  - name: spec
    description: Specification ID (e.g., SPEC-042)
  - name: title
    description: Feature title (for create)
  - name: type
    description: Spec type
    choices: [feature, technical, spike]
    default: feature
---

# /devkit-spec:spec

**Gate 1: Spec Authored** — Create and manage feature specifications using Markdown + YAML frontmatter.

Invokes `spec-authoring` skill.

## Usage

```bash
# Create new feature spec
/devkit-spec:spec create --spec SPEC-042 --title "Payment Refunds" --type feature

# Edit existing spec
/devkit-spec:spec edit --spec SPEC-042

# Validate spec structure
/devkit-spec:spec validate --spec SPEC-042

# Apply — marks spec as approved
/devkit-spec:spec apply --spec SPEC-042
```

## Feature Spec Template

Creates `specs/features/SPEC-042.md`:

```markdown
---
specVersion: "1.0"
specType: "feature"
id: "SPEC-042"
title: "Payment Refunds"
status: "draft"
version: "1.0.0"
author: "@username"
reviewers: ["@reviewer1", "@architect"]
created: "2026-12-12"
updated: "2026-12-12"
tags: ["payment", "refund"]
relatedSpecs: ["SPEC-015"]
dependsOn: []
blocks: []
relatedAdrs: ["ADR-012"]
---

# Payment Refunds

## Context & Problem Statement
Customers need to request refunds for failed or cancelled payments.
Current system only supports voids, not post-settlement refunds.

## User Stories
- **US-042**: As a customer, I want to request a refund for a completed payment, so that I get my money back for cancelled orders.
  - Acceptance Criteria:
    - Given a succeeded payment, When I request refund, Then refund is initiated within 5s
    - Given a refund request, When processed, Then original payment method is credited
    - Given a refund > 30 days old, When requested, Then requires manual approval

## Functional Requirements
### FR-01: Refund Initiation
- Priority: Must
- Description: API to initiate refund for succeeded payment
- Acceptance Criteria: POST /refunds returns 202 with refundId
- Dependencies: SPEC-015 (Payment API)

### FR-02: Refund Status Tracking
- Priority: Must
- Description: Poll refund status until completed
- Acceptance Criteria: GET /refunds/{id} returns status

## Non-Functional Requirements
### NFR-01: Refund Processing Time
- Category: Performance
- Metric: p99 < 30s for refund initiation
- Verification: Load test

### NFR-02: Idempotency
- Category: Reliability
- Metric: Duplicate requests with same idempotency key return same refund
- Verification: Contract test

## API Contract
See: `specs/openapi/SPEC-042.yaml` (linked via relatedSpecs)

## Error Scenarios
| Code | HTTP | Condition | Recovery |
|------|------|-----------|----------|
| REFUND_001 | 404 | Payment not found | Check paymentId |
| REFUND_002 | 409 | Payment not succeeded | Only succeeded payments refundable |
| REFUND_003 | 422 | Refund amount > payment | Partial refunds allowed via amount field |

## Security Considerations
- Authentication: Bearer token (JWT)
- Authorization: refund:write scope
- Idempotency key required for all mutations

## Observability
- Metrics: refund.initiated, refund.completed, refund.failed
- Logs: refund.requested, refund.processed, refund.credited
- Traces: span per refund operation

## Rollout Plan
- Phase 1: Internal only (canary)
- Phase 2: 10% traffic
- Phase 3: 100%
- Rollback: Feature flag `refunds.enabled=false`
```

## Pipeline Integration

Updates gate 1 in pipeline state. Enables `/devkit-spec:plan`.