---
name: collab-workflow:audit
description: Code audit via code-auditor agent
arguments:
  - name: action
    description: Action to perform
    required: true
    choices: [run, status, report, apply]
  - name: type
    description: Audit type
    choices: [security, performance, maintainability, compliance, full]
    default: full
  - name: path
    description: Code path to audit
  - name: include
    description: File patterns to include
    default: "**/*.ts,**/*.js,**/*.py,**/*.go"
  - name: exclude
    description: File patterns to exclude
    default: "**/*.test.ts,**/node_modules/**,**/dist/**"
  - name: severity
    description: Minimum severity
    choices: [low, medium, high, critical]
    default: medium
---

# /collab-workflow:audit

**Code Audit** — Comprehensive code auditing via code-auditor agent.

Invokes `code-auditor` agent.

## Usage

```bash
# Full audit
/collab-workflow:audit run --type full --path src/payments

# Security audit
/collab-workflow:audit run --type security --path src/payments --severity high

# Performance audit
/collab-workflow:audit run --type performance --path src/payments

# Compliance audit
/collab-workflow:audit run --type compliance --path src/payments

# Check status
/collab-workflow:audit status

# View report
/collab-workflow:audit report --format html

# Apply — save findings to project
/collab-workflow:audit apply
```

## Audit Types

| Type | Dimensions |
|------|------------|
| `security` | OWASP Top 10, secrets, injection, auth/authz, data exposure, dependencies |
| `performance` | Complexity, DB queries, memory, bundle size, caching, concurrency |
| `maintainability` | Cyclomatic complexity, coupling, duplication, naming, docs, test coverage |
| `compliance` | Licenses, GDPR/HIPAA/SOX, coding standards, ADR traceability |
| `full` | All above combined |

## Output: Audit Report

```
🔍 Code Audit Report: src/payments

## Metadata
- Scope: src/payments
- Commit: abc1234
- Date: 2026-12-12
- Auditor: code-auditor agent
- Severity Threshold: medium

## Risk Summary
- Critical: 0
- High: 2
- Medium: 5
- Low: 12

## Findings by Category

### Security
#### [SEC-001] High: Hardcoded API Key in Config
- File: src/config/gateway.ts:12
- Evidence: `const GATEWAY_KEY = "sk_live_..."`
- Impact: Full account compromise if repo exposed
- Remediation: Move to env var / secret manager
- Effort: Low

#### [SEC-002] Medium: Missing Rate Limiting on Refund Endpoint
- File: src/routes/refunds.ts:45
- Evidence: No rate limit middleware
- Impact: DoS via refund spam
- Remediation: Add rate limit middleware
- Effort: Low

### Performance
#### [PERF-001] High: N+1 Query in Refund List
- File: src/services/refundService.ts:78-85
- Evidence: Loop executing individual queries
- Impact: 500ms → 50ms with batch query
- Remediation: Use eager loading / batch fetch
- Effort: Medium

#### [PERF-002] Medium: Missing Cache on Gateway Health Check
- File: src/services/gatewayService.ts:32
- Evidence: Health check on every request
- Impact: Unnecessary latency
- Remediation: Add 30s cache
- Effort: Low

### Maintainability
#### [MAINT-001] Medium: High Cyclomatic Complexity
- File: src/services/refundService.ts:processRefund()
- Metric: 23 (threshold: 15)
- Impact: Hard to test, modify
- Remediation: Extract to smaller functions
- Effort: Medium

### Compliance
#### [COMP-001] Low: Dependency License
- Package: legacy-parser@1.2.0
- License: GPL-3.0 (incompatible)
- Remediation: Replace or get legal approval

## Remediation Backlog
| ID | Category | Severity | Effort | Owner | Target |
|----|----------|----------|--------|-------|--------|
| SEC-001 | Security | High | Low | @dev1 | Sprint 1 |
| SEC-002 | Security | Medium | Low | @dev2 | Sprint 1 |
| PERF-001 | Performance | High | Medium | @dev2 | Sprint 2 |
| PERF-002 | Performance | Medium | Low | @dev1 | Sprint 1 |
| MAINT-001 | Maintainability | Medium | Medium | @dev1 | Sprint 2 |
| COMP-001 | Compliance | Low | High | @legal | Sprint 3 |

## Compliance Status
- ✅ OWASP Top 10 covered
- ✅ Dependency licenses approved (except COMP-001)
- ✅ No secrets in codebase (except SEC-001)
- ✅ GDPR data mapping complete
```

## Pipeline Integration

- Runs on demand or scheduled
- Results saved to `.collab-workflow/audits/`
- Can block deploy if critical findings

## Delegation

- `code-auditor` agent: comprehensive audit
- Uses `git-context` MCP for hotspot analysis
- Delegates to `architecture-reviewer` for structural issues