---
name: devkit-spec:audit
description: Compliance and traceability audits
arguments:
  - name: action
    description: Action to perform
    required: true
    choices: [traceability, compliance, full, apply]
  - name: spec
    description: Specification ID (optional, audits all if omitted)
  - name: format
    description: Output format
    choices: [markdown, html, json]
    default: markdown
  - name: threshold
    description: Coverage threshold (0-1)
    default: 0.8
---

# /devkit-spec:audit

**Compliance Audit** — Traceability completeness and regulatory compliance audits.

Invokes `traceability-auditor` agent.

## Usage

```bash
# Traceability audit for specific spec
/devkit-spec:audit traceability --spec SPEC-042

# Full compliance audit (all specs)
/devkit-spec:audit compliance

# Full audit (traceability + compliance)
/devkit-spec:audit full --spec SPEC-042

# Apply — save audit results
/devkit-spec:audit apply --spec SPEC-042
```

## Traceability Audit

Checks traceability completeness across the specification portfolio.

```
🔍 Traceability Audit: SPEC-042

## Overall Score: 89/100 (PASS ≥ 80)

### Requirements Coverage
| Metric | Score | Status |
|--------|-------|--------|
| Requirements → Spec | 100% (12/12) | ✅ |
| Spec → Code | 94% (38/41 files) | ✅ |
| Code → Unit Tests | 87% | ✅ |
| Code → Contract Tests | 92% | ✅ |
| Code → Integration Tests | 81% | ⚠️ |
| Requirements → Tests | 89% | ✅ |

### Gap Analysis
| Gap | Severity | Recommendation |
|-----|----------|----------------|
| Integration test coverage 81% | Medium | Add 3 more integration test scenarios |
| Chaos test coverage 50% | Low | Implement remaining 2 chaos scenarios |
| ADR-015 not linked to SPEC-042 | Low | Update spec frontmatter |

### Artifact Status
| Artifact | Status | Location |
|----------|--------|----------|
| RTM | ✅ Complete | docs/traceability/rtm-SPEC-042.md |
| Coverage Map | ✅ Complete | docs/traceability/coverage-SPEC-042.md |
| Compliance Report | ✅ Complete | docs/traceability/compliance-SPEC-042.html |
| ADR Index | ✅ Updated | docs/adr/README.md |
```

## Compliance Audit

Checks regulatory and organizational compliance.

```
📋 Compliance Audit: Payment Domain

## Standards
| Standard | Scope | Status | Evidence |
|----------|-------|--------|----------|
| PCI DSS | Payment data | ✅ PASS | No PAN in specs, tokenization (ADR-008) |
| GDPR | Personal data | ✅ PASS | Data mapping in SPEC-015, retention policy |
| SOX | Financial controls | ✅ PASS | Audit trail in specs, idempotency (ADR-012) |
| ISO 27001 | InfoSec | ✅ PASS | Security ruleset, threat models |

## Organizational Policies
| Policy | Status | Notes |
|--------|--------|-------|
| API Design Standards | ✅ PASS | Extended ruleset passes |
| Security Review Required | ✅ PASS | spec-architect approved |
| ADR for Breaking Changes | ✅ PASS | ADR-012 accepted |
| Contract Testing Mandatory | ✅ PASS | Pact verified |
| Traceability Threshold 80% | ✅ PASS | 89% achieved |

## Findings
| ID | Severity | Category | Description | Remediation |
|----|----------|----------|-------------|-------------|
| COMP-001 | Low | Documentation | Response size budget exceeded | Optimize payload or increase budget |
| COMP-002 | Low | Testing | Chaos test coverage 50% | Add 2 more chaos scenarios |
```

## Full Audit (Traceability + Compliance)

Combines both audits with cross-references.

## Pipeline Integration

- Runs independently of pipeline gates
- Can be triggered anytime: `/devkit-spec:audit full`
- Results saved to `.devkit-spec/audit-{timestamp}.json`
- CI integration: scheduled weekly audit

## Delegation

- `traceability-auditor` agent: traceability gaps, compliance reports, audit readiness
- Uses `trace-docs` skill for artifact generation
- Uses `git-context` MCP for historical analysis