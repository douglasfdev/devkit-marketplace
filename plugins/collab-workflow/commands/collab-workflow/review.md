---
name: collab-workflow:review
description: Architecture review via architecture-reviewer agent
arguments:
  - name: action
    description: Action to perform
    required: true
    choices: [request, status, approve, reject, apply]
  - name: type
    description: Review type
    choices: [architecture, code, design, security]
    default: architecture
  - name: spec
    description: Specification ID
  - name: path
    description: Code path for code review
  - name: reviewers
    description: Comma-separated reviewers
---

# /collab-workflow:review

**Architecture & Code Review** — Comprehensive reviews via architecture-reviewer agent.

Invokes `architecture-reviewer` agent.

## Usage

```bash
# Request architecture review for spec
/collab-workflow:review request --type architecture --spec SPEC-042 --reviewers @architect

# Request code review
/collab-workflow:review request --type code --path src/payments --reviewers @dev1,@dev2

# Request design review
/collab-workflow:review request --type design --spec SPEC-042 --reviewers @architect

# Request security review
/collab-workflow:review request --type security --path src/payments --reviewers @security

# Check status
/collab-workflow:review status --spec SPEC-042

# Approve
/collab-workflow:review approve --spec SPEC-042 --comment "Architecture sound"

# Reject
/collab-workflow:review reject --spec SPEC-042 --comment "Missing error handling"

# Apply
/collab-workflow:review apply --spec SPEC-042
```

## Review Types

| Type | Agent | Focus |
|------|-------|-------|
| `architecture` | `architecture-reviewer` | Scalability, maintainability, security, performance |
| `code` | `architecture-reviewer` | Code quality, patterns, security, performance |
| `design` | `architecture-reviewer` | Data models, API design, integration patterns |
| `security` | `architecture-reviewer` + `code-auditor` | Threat model, auth, data protection, vulnerabilities |

## Architecture Review Output

```
🏗️ Architecture Review: SPEC-042 Payment Refunds

Reviewer: @architect
Status: ✅ APPROVED
Date: 2026-12-12

## Assessment

### Scalability: 5/5
- Stateless refund service, horizontal scaling ready
- Redis idempotency cache with sentinel
- Async webhook for completion notification

### Maintainability: 4/5
- Clean separation: API → Service → Gateway adapter
- Minor: Consider extracting refund state machine
- Good: Contract tests enforce API stability

### Security: 5/5
- Idempotency keys prevent duplicate charges (ADR-012)
- JWT auth on all mutations
- No PII in refund payloads
- PCI DSS: No PAN storage, tokenization via gateway

### Performance: 5/5
- p99 < 30s target achievable
- Gateway calls async where possible
- Proper indexing on refund lookups

## Findings
✅ No critical issues
⚠️  Suggestion: Add circuit breaker for gateway calls
⚠️  Suggestion: Consider refund retry policy config

## Approval
Approved by @architect
```

## Delegation

- `architecture-reviewer` agent: comprehensive review
- Can delegate to `code-auditor` for security-focused reviews
- Uses `git-context` MCP for historical context