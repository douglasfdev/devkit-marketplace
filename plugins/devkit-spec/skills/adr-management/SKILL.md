---
name: adr-management
displayName: Architecture Decision Record Management
description: Manages Architecture Decision Records (ADRs) linked to specifications. Provides templates, lifecycle management, automatic linking, and decision impact analysis.
version: 1.0.0
type: skill
tags:
  - adr
  - architecture
  - decision
  - documentation
  - governance
  - sdd
triggers:
  - "adr"
  - "architecture decision"
  - "decision record"
  - "architectural decision"
  - "create adr"
targets:
  - claude
  - copilot
  - opencode
  - cursor
  - windsurf
  - codex
  - agents-md
author: DevKit Team
license: MIT
---

# Architecture Decision Record Management Skill

## Pipeline Gate Enforcement

**Gate 4: ADRs Accepted** — This skill owns Gate 4. **Requires Gates 1-3 passed** (spec authored, tasks defined, governance validated).

Before creating/managing ADRs, this skill checks:
- Gate 1: Spec has `status: approved`
- Gate 2: Tasks defined in `.devkit-spec/tasks-{SPEC}.json`
- Gate 3: Validation passed (`.devkit-spec/validation-{SPEC}.json` exists, no errors)

If any gate missing: **BLOCKS** with message listing exactly which gates to complete.

After ADR creation, this skill:
- Creates ADR in `.devkit-spec/adrs/draft-ADR-XXX.md` (staging)
- Links ADR to spec via `relatedAdrs` in spec frontmatter
- Records gate 4 as "started" in `.devkit-spec/pipeline-state-{SPEC}.json`
- Enables next gate: `/devkit-spec/generate` (Gate 5) **only after ADR approved**

```bash
# User invokes
/devkit-spec/adr create "Idempotency keys" --spec SPEC-042

# Skill checks pipeline-state.json:
#   gate 1: { status: "passed" } ✓
#   gate 2: { status: "passed" } ✓
#   gate 3: { status: "passed" } ✓
# If any missing → BLOCKS with specific commands
```

## Purpose
Captures, manages, and links architectural decisions to specifications. Ensures decisions are documented, reviewable, and traceable to the requirements they affect.

## ADR Template

### Standard ADR (Markdown)
```markdown
---
adrId: "ADR-XXX"
title: "Short descriptive title"
status: "proposed"  # proposed | accepted | rejected | deprecated | superseded
date: "2026-01-15"
authors: ["@author1", "@author2"]
reviewers: ["@reviewer1"]
tags: ["payment", "api", "security"]
relatedSpecs: ["SPEC-042", "SPEC-015"]
supersedes: ["ADR-YYY"]
supersededBy: ["ADR-ZZZ"]
---

# ADR-XXX: {{title}}

## Status
{{status}} ({{date}})

## Context
What is the issue that we're seeing that is motivating this decision or change?
What forces are at play? (Technical, business, organizational, regulatory)

### Forces
- **Technical**: [e.g., Current API doesn't support idempotency]
- **Business**: [e.g., Need to reduce duplicate payments by 99%]
- **Regulatory**: [e.g., PCI DSS requires audit trail]
- **Organizational**: [e.g., Team capacity for implementation]

## Decision
What is the change that we're proposing or have agreed to do?

### Chosen Option
[Description of the selected approach]

### Options Considered
| Option | Description | Pros | Cons | Score |
|--------|-------------|------|------|-------|
| A | [Chosen] | ... | ... | 9/10 |
| B | [Alternative] | ... | ... | 6/10 |
| C | [Status Quo] | ... | ... | 3/10 |

### Decision Matrix
Criteria weighted by importance (1-5):
| Criterion | Weight | Option A | Option B | Option C |
|-----------|--------|----------|----------|----------|
| Implementation Effort | 5 | 3 | 4 | 5 |
| Performance | 4 | 5 | 4 | 2 |
| Security | 5 | 5 | 3 | 2 |
| Maintainability | 4 | 4 | 5 | 3 |
| **Weighted Score** | | **4.2** | **3.8** | **2.8** |

## Consequences

### Positive
- [Benefit 1]
- [Benefit 2]

### Negative
- [Drawback 1 - with mitigation]
- [Drawback 2 - with mitigation]

### Neutral
- [Observation 1]

## Implementation Plan
- [ ] Task 1: [Description] - Owner: @owner - Due: YYYY-MM-DD
- [ ] Task 2: [Description] - Owner: @owner - Due: YYYY-MM-DD

## Validation
How will we know this decision was correct?
- [ ] Metric 1: [Target]
- [ ] Metric 2: [Target]

## References
- SPEC-042: [Section]
- ADR-YYY: [Title]
- External: [Links]
```

### Lightweight ADR (for quick decisions)
```markdown
---
adrId: "ADR-XXX"
title: "Quick decision title"
status: "accepted"
date: "2026-01-15"
author: "@author"
tags: ["quick"]
---

# ADR-XXX: {{title}}

**Context**: [1-2 sentences]

**Decision**: [What we decided]

**Rationale**: [Why - 2-3 bullet points]

**Consequences**: [Key impacts]

**Related**: SPEC-XXX, ADR-YYY
```

## ADR Lifecycle

```mermaid
stateDiagram-v2
    [*] --> Proposed: Create ADR
    Proposed --> UnderReview: Request Review
    UnderReview --> Accepted: Approve
    UnderReview --> Rejected: Reject
    UnderReview --> Proposed: Request Changes
    Accepted --> Superseded: New ADR replaces
    Accepted --> Deprecated: No longer relevant
    Rejected --> [*]
    Superseded --> [*]
    Deprecated --> [*]
```

## Commands

```bash
# Create new ADR
devkit-spec adr create "Idempotency for Payment API" --spec SPEC-042 --type standard

# Create quick ADR
devkit-spec adr create "Use UUID v7 for IDs" --type lightweight

# List ADRs
devkit-spec adr list --status accepted --spec SPEC-042

# Show ADR
devkit-spec adr show ADR-042

# Update status
devkit-spec adr update ADR-042 --status accepted

# Link ADR to spec
devkit-spec adr link ADR-042 SPEC-042 --section "§3.1"

# Generate ADR index
devkit-spec adr index --output docs/adr/README.md

# Validate ADRs
devkit-spec adr validate --check-links --check-statuses
```

## Automatic Linking

### From Specifications
```markdown
<!-- In SPEC-042.md -->
## Architectural Decisions
- ADR-042: Idempotency for Payment API (covers §3.1, §3.2)
- ADR-015: Tokenization Strategy (covers §4.1)
- ADR-023: Event-Driven Refunds (covers §3.2)
```

### From Code (Auto-generated Comments)
```typescript
// src/services/payments.ts
/**
 * @adr ADR-042 - Idempotency for Payment API
 * @spec SPEC-042 §3.1
 * @requirement FR-01, NFR-02
 */
export async function createPayment(request: PaymentRequest): Promise<PaymentResponse> {
  // Implementation follows ADR-042: uses idempotency key from header
}
```

### From Tests
```typescript
// tests/contract/payments.contract.test.ts
/**
 * @adr ADR-042 - Tests idempotency behavior
 * @spec SPEC-042 §3.1
 */
describe('Idempotency', () => {
  it('returns same result for duplicate idempotency key', () => { ... });
});
```

## ADR Index Generation

```markdown
# Architecture Decision Records Index

## By Status
### Accepted (12)
| ID | Title | Date | Specs | Tags |
|----|-------|------|-------|------|
| ADR-042 | Idempotency for Payment API | 2026-01-10 | SPEC-042 | payment, api, reliability |
| ADR-015 | Tokenization Strategy | 2025-11-20 | SPEC-042, SPEC-015 | security, pci |
| ADR-023 | Event-Driven Refunds | 2026-01-05 | SPEC-042 | events, async |

### Proposed (3)
| ID | Title | Date | Author | Reviewers |
|----|-------|------|--------|-----------|
| ADR-051 | GraphQL for Payment Queries | 2026-01-12 | @dev-john | @architect, @tech-lead |

### Superseded (2)
| ID | Title | Superseded By | Date |
|----|-------|---------------|------|
| ADR-008 | Sync Payment Processing | ADR-042 | 2026-01-10 |

## By Specification
### SPEC-042 (Payment API)
- ADR-042: Idempotency (Accepted)
- ADR-015: Tokenization (Accepted)
- ADR-023: Event-Driven Refunds (Accepted)
- ADR-051: GraphQL Queries (Proposed)

## By Tag
### Security
- ADR-015: Tokenization Strategy
- ADR-031: Encryption at Rest

### Performance
- ADR-027: Caching Strategy
- ADR-042: Idempotency (reduces retries)
```

## Decision Impact Analysis

```bash
# Analyze impact of a decision
devkit-spec adr impact ADR-042

# Output:
# ADR-042 Impact Analysis
# 
# Affected Specifications: SPEC-042 (§3.1, §3.2), SPEC-015 (§2.1)
# Affected Requirements: FR-01, FR-02, NFR-02 (Reliability)
# Affected Code: payments.ts, refunds.ts, idempotency-middleware.ts
# Affected Tests: 12 contract tests, 8 unit tests, 3 scenario tests
# Affected ADRs: Supersedes ADR-008, Related to ADR-023
# 
# Migration Required: Yes (clients must send Idempotency-Key)
# Breaking Change: No (optional header, backward compatible)
# Rollback Plan: Feature flag to disable idempotency check
```

## Configuration
```json
{
  "adrDir": "docs/adr",
  "template": "templates/adr/standard.md",
  "lightweightTemplate": "templates/adr/lightweight.md",
  "requiredFields": ["status", "context", "decision", "consequences"],
  "autoLink": true,
  "indexFile": "docs/adr/README.md",
  "statuses": ["proposed", "under-review", "accepted", "rejected", "deprecated", "superseded"],
  "defaultStatus": "proposed",
  "linkPatterns": {
    "spec": "SPEC-\\d+",
    "adr": "ADR-\\d+",
    "requirement": "FR-\\d+|NFR-\\d+|BR-\\d+"
  }
}
```

## Templates Directory Structure
```
templates/adr/
├── standard.md           # Full template
├── lightweight.md        # Quick decision template
├── security.md           # Security-focused template
├── data-model.md         # Data/model decision template
├── technology-choice.md  # Tech selection template
└── index-template.md     # Index page template
```

## Integration Points

### With `spec-authoring`
Prompts for ADR when architectural decision detected in spec.

### With `spec-change-impact`
Links breaking changes to ADRs.

### With `trace-docs`
Includes ADRs in traceability matrix and compliance reports.

### With `spec-architect` agent
Agent reviews and approves ADRs.

### With `git-context` MCP
Links commits to ADRs via commit message conventions (`adr: ADR-042`).

## Example Invocation
> "Create an ADR for the decision to use idempotency keys for the Payment API. Link it to SPEC-042 sections 3.1 and 3.2. Use the standard template. Request review from @architect and @tech-lead."

## Delegation
- Delegates to `spec-architect` agent for review
- Integrates with `trace-docs` for decision traceability
- Uses `git-context` MCP for commit-to-ADR linking