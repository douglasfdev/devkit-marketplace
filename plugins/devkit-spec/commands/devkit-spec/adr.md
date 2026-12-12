---
name: devkit-spec:adr
description: Manage Architecture Decision Records (ADRs)
arguments:
  - name: action
    description: Action to perform
    required: true
    choices: [create, list, show, link, impact, approve, apply]
  - name: id
    description: ADR ID (e.g., ADR-012)
  - name: title
    description: ADR title (for create)
  - name: spec
    description: Related specification ID
  - name: template
    description: Template to use
    choices: [standard, lightweight, security, data-model, technology-choice]
    default: standard
  - name: status
    description: ADR status
    choices: [proposed, under-review, accepted, rejected, deprecated, superseded]
  - name: reviewers
    description: Comma-separated reviewers for approval
  - name: supersedes
    description: ADR ID this supersedes
---

# /devkit-spec:adr

**Gate 4: ADRs Accepted** — Manage Architectural Decision Records lifecycle.

Invokes `adr-management` skill + `spec-architect` agent for approval.

## Usage

```bash
# Create new ADR
/devkit-spec:adr create "Idempotency keys for Payment API" --spec SPEC-042 --template standard --reviewers @architect,@tech-lead

# List all ADRs
/devkit-spec:adr list

# Show ADR details
/devkit-spec:adr show ADR-012

# Link ADR to spec
/devkit-spec:adr link ADR-012 --spec SPEC-042

# Impact analysis
/devkit-spec:adr impact ADR-012

# Request approval from spec-architect
/devkit-spec:adr approve ADR-012 --reviewers @architect

# Apply — finalize ADR (move from draft to docs/adr/)
/devkit-spec:adr apply ADR-012
```

## Templates

| Template | Use Case |
|----------|----------|
| `standard` | General architectural decisions |
| `lightweight` | Quick decisions, low impact |
| `security` | Security-focused decisions |
| `data-model` | Data/schema changes |
| `technology-choice` | Tech selection (DB, framework, cloud) |

## ADR Frontmatter

```yaml
---
adrId: "ADR-012"
title: "Idempotency keys for Payment API"
status: "proposed"  # proposed → under-review → accepted
date: "2026-12-12"
authors: ["@dev1"]
reviewers: ["@architect", "@tech-lead"]
tags: ["payment", "api", "idempotency", "reliability"]
relatedSpecs: ["SPEC-042"]
supersedes: []
supersededBy: []
---

# ADR-012: Idempotency keys for Payment API

## Status
Proposed (2026-12-12)

## Context
Payment API needs to handle duplicate requests safely.
Network retries, client bugs, and user double-clicks cause duplicate payments.

## Decision
Require `Idempotency-Key` header on all mutating endpoints.
Store key + request hash + response for 24h.
Return cached response for duplicate keys.

## Consequences
### Positive
- Safe retries without duplicate charges
- Simple client implementation
- Works with any HTTP client

### Negative
- Additional header required
- Storage for 24h keys
- Cache invalidation complexity

## Alternatives Considered
1. **Database-level uniqueness** — Too rigid, doesn't handle partial failures
2. **Client-side deduplication** — Unreliable, client may crash
3. **Request fingerprinting** — Complex, false positives

## Implementation
- Middleware extracts `Idempotency-Key`
- Redis cache: `idem:{key}` → {hash, response, expires}
- Return 409 if key exists with different request hash

## Related
- SPEC-042 (Payment Refunds)
- ADR-008 (Event-driven architecture)
```

## Pipeline Integration

After `/devkit-spec:adr apply ADR-012`:
- Moves `.devkit-spec/adrs/draft-ADR-012.md` → `docs/adr/ADR-012.md`
- Updates `docs/adr/README.md` index
- Gate 4 → passed for all specs referencing this ADR
- Enables gate 5 (code generation)

## Approval Flow

```bash
# 1. Create ADR (status: proposed)
/devkit-spec:adr create "..." --spec SPEC-042 --reviewers @architect

# 2. Review (spec-architect agent)
/devkit-spec:adr approve ADR-012 --reviewers @architect

# 3. spec-architect reviews → accepts/rejects
#    If accepted: status → accepted

# 4. Apply
/devkit-spec:adr apply ADR-012
```

## Delegation

- `adr-management` skill: templates, lifecycle, linking
- `spec-architect` agent: review & approval
- `git-context` MCP: commit-to-ADR linking (`adr: ADR-012` in commit msg)