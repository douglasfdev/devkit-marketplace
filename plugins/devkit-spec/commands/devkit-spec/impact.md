---
name: devkit-spec:impact
description: Analyze specification change impact (breaking changes, migration)
arguments:
  - name: action
    description: Action to perform
    required: true
    choices: [analyze, migrate, apply]
  - name: from
    description: Base spec version (e.g., SPEC-042@v1)
    required: true
  - name: to
    description: Target spec version (e.g., SPEC-042@v2)
    required: true
  - name: format
    description: Output format
    choices: [markdown, json, html]
    default: markdown
  - name: consumers
    description: Check consumer impact (requires Pact Broker)
    default: true
---

# /devkit-spec:impact

**Breaking Change Analysis** — Detect breaking changes, assess consumer impact, generate migration guides.

Invokes `spec-change-impact` skill.

## Usage

```bash
# Analyze impact between two spec versions
/devkit-spec:impact analyze --from SPEC-042@v1 --to SPEC-042@v2

# Generate migration guide
/devkit-spec:impact migrate --from SPEC-042@v1 --to SPEC-042@v2 --format markdown

# Apply — save impact analysis to pipeline
/devkit-spec:impact apply --from SPEC-042@v1 --to SPEC-042@v2
```

## Output: Change Classification

```
📊 Impact Analysis: SPEC-042@v1 → SPEC-042@v2

## Summary
- Breaking Changes: 2
- Non-Breaking Changes: 5
- Patch Changes: 3
- **Version Bump Required: MINOR** (has non-breaking) → 1.1.0

## Breaking Changes ⚠️

### BREAKING-001: Removed field `payment.method`
- **Location**: `components.schemas.PaymentResponse.properties.method`
- **Type**: Field removed
- **Impact**: HIGH — consumers reading `payment.method` will fail
- **Consumers Affected**: order-service, reporting-service
- **Migration**: Use `payment.paymentMethod` instead (added in v1.1)
- **Deprecation Window**: 90 days (until 2027-03-12)

### BREAKING-002: Changed `refund.status` enum
- **Location**: `components.schemas.RefundResponse.properties.status`
- **Type**: Enum value removed (`cancelled` → replaced by `failed`)
- **Impact**: MEDIUM — consumers checking for `cancelled` need update
- **Consumers Affected**: order-service
- **Migration**: Handle both `failed` and `cancelled` during transition

## Non-Breaking Changes ✅

| Change | Location | Description |
|--------|----------|-------------|
| Added field `refund.metadata` | RefundResponse | Optional metadata object |
| Added enum value `requires_approval` | RefundStatus | For large refunds > $10k |
| Added `estimatedCompletion` | RefundResponse | Timestamp for completion estimate |
| New endpoint `GET /refunds/{id}/events` | paths | Event stream for refund lifecycle |
| Extended `PaymentRequest` with `customerId` | PaymentRequest | Optional customer reference |

## Patch Changes 🔧

| Change | Location | Description |
|--------|----------|-------------|
| Fixed typo in `RefundReason` description | components.schemas | "fraudulent" → "fraud" |
| Updated example for `RefundRequest` | paths./refunds.post | Added idempotencyKey example |
| Clarified error code `REFUND_003` | components.responses | Better description |

## Consumer Impact (from Pact Broker)

| Consumer | Version | Status | Breaking Changes Affecting |
|----------|---------|--------|---------------------------|
| order-service | 2.1.0 | ❌ BLOCKED | BREAKING-001, BREAKING-002 |
| reporting-service | 1.5.0 | ❌ BLOCKED | BREAKING-001 |
| notification-service | 3.0.0 | ✅ OK | None |

## Migration Guide

```markdown
# Migration Guide: SPEC-042 v1 → v2

## Required Changes (Breaking)

### 1. Replace `payment.method` with `payment.paymentMethod`
**Deadline**: 2027-03-12 (90 days)

**Before:**
```typescript
const method = payment.method; // "card" | "bank_transfer" | "wallet"
```

**After:**
```typescript
const method = payment.paymentMethod; // same values
```

### 2. Handle `refund.status` enum change
**Deadline**: 2027-03-12

**Before:**
```typescript
if (refund.status === 'cancelled') { ... }
```

**After:**
```typescript
if (refund.status === 'failed' || refund.status === 'cancelled') { ... }
// Or use helper:
import { isTerminalRefundStatus } from '@payment/sdk';
if (isTerminalRefundStatus(refund.status)) { ... }
```

## Recommended Changes (Non-Breaking)

### 1. Use new `refund.metadata` for extensibility
```typescript
const refund = await createRefund({ metadata: { source: 'admin-panel' } });
```

### 2. Subscribe to refund events
```typescript
eventSource.on('refund.events', (event) => {
  if (event.type === 'refund.completed') { ... }
});
```

## Deprecation Policy

- Breaking changes: 90-day deprecation window
- Old version supported during window
- Consumers notified via: Pact Broker, changelog, direct email
- Feature flag available for gradual rollout
```

## Delegation

- `spec-change-impact` skill: OpenAPI diff, breaking change detection, consumer impact, migration guide generation
- Uses `git-context` MCP for historical comparison
- Integrates with Pact Broker for consumer verification