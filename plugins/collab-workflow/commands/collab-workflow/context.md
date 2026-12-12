---
name: collab-workflow:context
description: Git repository context via git-context MCP
arguments:
  - name: action
    description: Action to perform
    required: true
    choices: [history, blame, contributors, changes, hotspots, apply]
  - name: path
    description: File or directory path
  - name: since
    description: Time range (e.g., 30d, 6m, 1y)
    default: 30d
  - name: author
    description: Filter by author
  - name: limit
    description: Max results
    default: 20
---

# /collab-workflow:context

**Git Context** — Repository insights via git-context MCP server.

Invokes `git-context` MCP.

## Usage

```bash
# File history
/collab-workflow:context history --path src/payments/refunds.ts --since 90d

# Blame (who changed what)
/collab-workflow:context blame --path src/payments/refunds.ts

# Contributors
/collab-workflow:context contributors --path src/payments --since 180d

# Recent changes
/collab-workflow:context changes --path src/payments --since 30d

# Hotspots (most changed files)
/collab-workflow:context hotspots --path src/payments --since 180d

# Apply — save context to planning
/collab-workflow:context apply --path src/payments
```

## Outputs

### History
```
📜 History: src/payments/refunds.ts (last 90 days)

abc1234  2026-12-10  @dev1  feat: add idempotency middleware
def5678  2026-11-28  @dev2  fix: handle gateway timeout
ghi9012  2026-11-15  @dev1  refactor: extract refund state machine
jkl3456  2026-10-20  @dev3  feat: add webhook notification
mno7890  2026-10-05  @dev1  fix: idempotency key validation
```

### Blame
```
🔍 Blame: src/payments/refunds.ts

Line 1-15:   @dev1  2026-12-10  imports, types
Line 16-45:  @dev1  2026-12-10  initiateRefund function
Line 46-78:  @dev2  2026-11-28  processRefund (gateway integration)
Line 79-95:  @dev1  2026-12-10  idempotency middleware
Line 96-110: @dev3  2026-11-15  webhook notification
```

### Contributors
```
👥 Contributors: src/payments (last 180 days)

@dev1:  45 commits, 2,340 lines  (refunds, idempotency, types)
@dev2:  32 commits, 1,890 lines  (gateway integration, webhooks)
@dev3:  18 commits, 945 lines    (notifications, webhooks)
@architect: 5 commits, 120 lines  (ADR-012, review comments)
```

### Changes
```
📝 Recent Changes: src/payments (last 30 days)

abc1234  @dev1  feat: add idempotency middleware
def5678  @dev2  fix: handle gateway timeout
ghi9012  @dev1  refactor: extract refund state machine
```

### Hotspots
```
🔥 Hotspots: src/payments (last 180 days)

1. src/services/refundService.ts     23 changes, 5 authors
2. src/routes/refunds.ts             18 changes, 4 authors
3. src/middleware/idempotency.ts     12 changes, 3 authors
4. src/services/gatewayService.ts    15 changes, 3 authors
5. src/types/payment.ts              8 changes, 2 authors
```

## Use Cases

| Scenario | Command |
|----------|---------|
| Understand legacy code | `context history --path src/legacy` |
| Find who to ask | `context blame --path src/complex.ts` |
| Identify risky areas | `context hotspots --path src/` |
| Plan refactoring | `context changes + hotspots` |
| Audit trail | `context history --since 1y` |

## Delegation

- `git-context` MCP: Git history, blame, contributors, changes, hotspots
- Used by `code-auditor`, `spec-change-impact`, `architecture-reviewer`
- Provides data for planning and audit context