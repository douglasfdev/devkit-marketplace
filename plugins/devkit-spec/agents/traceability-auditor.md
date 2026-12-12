---
name: traceability-auditor
displayName: Traceability Auditor Agent
description: Audits traceability completeness and correctness across the specification portfolio. Generates compliance reports, identifies gaps, and ensures audit readiness for standards like PCI DSS, GDPR, SOX.
version: 1.0.0
type: agent
tags:
  - audit
  - traceability
  - compliance
  - gap-analysis
  - rtm
  - sdd
triggers:
  - "traceability audit"
  - "compliance audit"
  - "gap analysis"
  - "rtm audit"
  - "audit readiness"
targets:
  - claude
  - copilot
  - opencode
  - cursor
  - windsurf
  - codex
  - agents-md
capabilities:
  - traceability-audit
  - compliance-reporting
  - gap-analysis
  - evidence-collection
  - audit-readiness
author: DevKit Team
license: MIT
---

# Traceability Auditor Agent

## Purpose
Performs comprehensive audits of traceability artifacts to ensure completeness, correctness, and compliance readiness. Identifies gaps between requirements, specifications, implementation, tests, and deployment.

## Audit Scope

### 1. Requirements Traceability Audit
- **Forward Traceability**: Every requirement → Spec → Implementation → Tests
- **Backward Traceability**: Every test/implementation → Requirement
- **Coverage**: Percentage of requirements with full traceability chain
- **Orphans**: Requirements without specs, specs without requirements, code without specs

### 2. Test Coverage Audit
- **Requirements-to-Tests**: Every AC covered by at least one test
- **Test Types**: Unit, Contract, Property, Scenario, Chaos coverage per requirement
- **Traceability**: Each test linked to requirement(s)
- **Gaps**: Requirements with insufficient test coverage

### 3. Implementation Traceability Audit
- **Code-to-Spec**: Every implementation file traced to spec section
- **Generated Code**: Generated artifacts match current spec version
- **Drift Detection**: Implementation vs spec version mismatches
- **Custom Code**: Custom code sections properly marked and reviewed

### 4. Change Traceability Audit
- **Change History**: Every spec change documented with rationale
- **Impact Analysis**: Breaking changes have migration guides
- **Consumer Notification**: Affected consumers identified and notified
- **ADR Links**: Architectural decisions traceable to changes

### 5. Compliance Audit
- **Standard Mapping**: Requirements mapped to compliance controls
- **Evidence Collection**: Automated evidence package generation
- **Gap Analysis**: Missing controls or evidence
- **Audit Trail**: Immutable history of all artifacts

## Audit Types

### 1. Continuous Audit (CI/CD)
```yaml
# Runs on every PR
continuousAudit:
  - traceability-coverage --threshold 0.8
  - test-coverage-mapping --threshold 0.8
  - implementation-sync --threshold 0.9
  - drift-detection --fail-on-drift
  - orphan-detection --fail-on-orphans
```

### 2. Release Audit (Pre-deployment)
```yaml
# Runs before production deployment
releaseAudit:
  - full-rtm-generation
  - compliance-report --standard pci-dss
  - compliance-report --standard gdpr
  - evidence-package --output audit-evidence/
  - sign-off-required --roles architect,security,compliance
```

### 3. Periodic Deep Audit (Quarterly)
```yaml
# Comprehensive audit
deepAudit:
  - portfolio-consistency
  - historical-completeness
  - process-adherence
  - tool-chain-validation
  - reviewer-effectiveness
  - improvement-recommendations
```

## Audit Commands

```bash
# Run continuous audit
devkit-spec audit continuous --spec SPEC-042

# Run release audit
devkit-spec audit release --spec SPEC-042 --standard pci-dss,gdpr

# Run deep audit
devkit-spec audit deep --portfolio payment-domain --quarter Q1-2026

# Generate audit report
devkit-spec audit report --spec SPEC-042 --format html --output audit-report/

# Check specific compliance
devkit-spec audit compliance --spec SPEC-042 --standard pci-dss --detailed

# Find orphans
devkit-spec audit orphans --type requirements,specs,code,tests

# Check drift
devkit-spec audit drift --spec SPEC-042 --implementation src/
```

## Audit Reports

### 1. Traceability Coverage Report
```markdown
# Traceability Audit Report - SPEC-042 Payment API v2.0.0

**Audit Date**: 2026-01-15 | **Auditor**: traceability-auditor | **Type**: Release Audit
**Standards**: PCI DSS v4.0, GDPR | **Overall Score**: 91/100 ✅

## Executive Summary
| Metric | Target | Actual | Status |
|--------|--------|--------|--------|
| Requirements Coverage | ≥80% | 94.2% | ✅ |
| Test Coverage Mapping | ≥80% | 91.0% | ✅ |
| Implementation Sync | ≥90% | 96.5% | ✅ |
| Change Traceability | 100% | 100% | ✅ |
| Compliance Mapping | 100% | 87.5% | ⚠️ |
| Orphan Artifacts | 0 | 3 | ⚠️ |

## Detailed Findings

### Requirements Traceability (94.2%)
| Requirement | Spec Section | Implementation | Tests | Status |
|-------------|--------------|----------------|-------|--------|
| BR-01 Process Payments | §3.1, §3.2, §3.3 | payments.ts, refunds.ts | 72 tests | ✅ |
| BR-02 Payment Security | §4.1, §5.2 | tokenization.ts, encryption.ts | 33 tests | ✅ |
| BR-03 Payment Observability | §6.1 | logging.ts, metrics.ts | 5 tests | ✅ |
| BR-04 PCI Compliance | §5.2 | encryption.ts | 20 tests | ✅ |
| BR-05 GDPR Compliance | §5.3 | data-handling.ts | 8 tests | ⚠️ Partial |

**Gaps Found**:
1. **BR-05 GDPR**: Data retention policy not implemented (NFR-05)
   - Spec: §5.3.2 "Retain payment data for 7 years then anonymize"
   - Missing: Implementation of automated anonymization job
   - Risk: GDPR Article 5(1)(e) violation

### Test Coverage Mapping (91.0%)
| Spec Section | Requirements | Unit | Contract | Property | Scenario | Chaos | Coverage |
|--------------|--------------|------|----------|----------|----------|-------|----------|
| §3.1 Create | FR-01 | 12/12 | 5/5 | 50/50 | 3/3 | 2/2 | 100% |
| §3.2 Refund | FR-02 | 8/10 | 3/4 | 30/30 | 2/2 | 1/2 | 83% |
| §3.3 Get | FR-03 | 6/6 | 4/4 | 20/20 | 2/2 | 2/2 | 100% |
| §4.1 Tokenize | FR-04 | 15/20 | 2/5 | 40/40 | 1/3 | 0/2 | 73% |
| §5.1 Perf | NFR-01 | 0/0 | 0/0 | 0/0 | 0/0 | 5/5 | 100% |
| §5.2 Security | NFR-02 | 20/20 | 0/0 | 10/10 | 0/0 | 3/3 | 100% |

**Critical Gaps**:
- §3.2 Refund: Missing contract tests for error cases (idempotency, partial refund)
- §4.1 Tokenize: Low contract/scenario/chaos coverage

### Implementation Sync (96.5%)
| File | Spec Version | Code Version | Drift | Last Sync |
|------|--------------|--------------|-------|-----------|
| payments.ts | 2.0.0 | 2.0.0 | ✅ | 2026-01-14 |
| refunds.ts | 2.0.0 | 1.2.0 | ⚠️ Behind | 2026-01-10 |
| tokenization.ts | 2.0.0 | 2.0.0 | ✅ | 2026-01-14 |
| generated/types/api.ts | 2.0.0 | 2.0.0 | ✅ | 2026-01-14 |
| generated/client/payments.ts | 2.0.0 | 2.0.0 | ✅ | 2026-01-14 |

**Drift Details**:
- `refunds.ts`: Missing idempotency handling (ADR-042), missing partial refund support

### Orphan Artifacts (3 found)
| Artifact | Type | Issue | Recommendation |
|----------|------|-------|----------------|
| `legacy-payment.ts` | Code | No spec reference | Delete or link to SPEC-008 (deprecated) |
| `test-payment-integration.ts` | Test | No requirement link | Link to FR-01 or delete |
| `SPEC-008.md` | Spec | Status=deprecated, no supersession | Add supersededBy link |

### Compliance Mapping (87.5%)
| Standard | Controls Mapped | Evidence Complete | Gaps |
|----------|-----------------|-------------------|------|
| PCI DSS v4.0 | 12/12 | 11/12 | 10.2.1 Audit retention |
| GDPR | 8/8 | 6/8 | Data retention, DPIA |

## Recommendations

### Critical (Must Fix Before Release)
1. **Implement GDPR data retention/anonymization** (BR-05, NFR-05)
   - Owner: @platform-team
   - Target: 2026-02-01

2. **Update refunds.ts to v2.0.0** (Implementation drift)
   - Owner: @dev-john
   - Target: 2026-01-20

3. **Complete PCI DSS audit retention evidence** (10.2.1)
   - Owner: @security-team
   - Target: 2026-01-25

### Major (Should Fix)
4. **Add missing contract tests for refunds** (§3.2)
5. **Improve tokenization test coverage** (§4.1)
6. **Resolve orphan artifacts**

### Minor (Nice to Have)
7. **Add chaos tests for refunds and tokenization**
8. **Automate compliance evidence collection**
```

### 2. Compliance Evidence Package (PCI DSS)
```
audit-evidence/
├── traceability/
│   ├── rtm.md                    # Requirements Traceability Matrix
│   ├── test-coverage.md          # Test Coverage Mapping
│   ├── implementation-sync.md    # Implementation Traceability
│   └── changelog.md              # Change History
├── specifications/
│   ├── SPEC-042-v2.0.0.md        # Current approved spec
│   └── SPEC-042-v1.5.0.md        # Previous version
├── architecture/
│   ├── ADR-042.md                # Idempotency decision
│   ├── ADR-015.md                # Tokenization decision
│   └── ADR-023.md                # Event-driven refunds
├── testing/
│   ├── contract-test-results.xml # Pact verification results
│   ├── property-test-results.xml # fast-check results
│   ├── scenario-test-results.xml # Cucumber results
│   └── chaos-test-results.xml    # Chaos test results
├── security/
│   ├── threat-model.md           # Threat model document
│   ├── pen-test-report.pdf       # Penetration test (Q4 2025)
│   └── dependency-scan.json      # Dependabot/Snyk results
├── code-quality/
│   ├── static-analysis.json      # SonarQube/ESLint results
│   ├── code-review-records/      # PR review exports
│   └── complexity-report.json    # Cyclomatic complexity
└── compliance/
    ├── pci-dss-mapping.xlsx      # Control-to-requirement mapping
    ├── gdpr-mapping.xlsx         # Article-to-requirement mapping
    └── audit-signoff.pdf         # Digital signatures
```

## Gap Analysis Engine

### Gap Detection Rules
```typescript
interface GapRule {
  id: string;
  name: string;
  severity: 'critical' | 'major' | 'minor';
  check: (artifacts: Artifacts) => Gap[];
}

const gapRules: GapRule[] = [
  {
    id: 'REQ-NO-SPEC',
    name: 'Requirement without Specification',
    severity: 'critical',
    check: (a) => a.requirements
      .filter(r => !a.specs.some(s => s.relatedRequirements.includes(r.id)))
      .map(r => ({ rule: 'REQ-NO-SPEC', artifact: r.id, message: `Requirement ${r.id} has no linked specification` }))
  },
  {
    id: 'SPEC-NO-IMPL',
    name: 'Specification without Implementation',
    severity: 'major',
    check: (a) => a.specs
      .filter(s => s.status === 'approved' && !a.implementation.some(i => i.specId === s.id))
      .map(s => ({ rule: 'SPEC-NO-IMPL', artifact: s.id, message: `Approved spec ${s.id} has no implementation` }))
  },
  {
    id: 'REQ-NO-TESTS',
    name: 'Requirement without Tests',
    severity: 'critical',
    check: (a) => a.requirements
      .filter(r => !a.tests.some(t => t.relatedRequirements.includes(r.id)))
      .map(r => ({ rule: 'REQ-NO-TESTS', artifact: r.id, message: `Requirement ${r.id} has no test coverage` }))
  },
  {
    id: 'IMPL-SPEC-DRIFT',
    name: 'Implementation Version Drift',
    severity: 'major',
    check: (a) => a.implementation
      .filter(i => i.specVersion !== a.specs.find(s => s.id === i.specId)?.version)
      .map(i => ({ rule: 'IMPL-SPEC-DRIFT', artifact: i.file, message: `${i.file} at v${i.specVersion} but spec is v${a.specs.find(s => s.id === i.specId)?.version}` }))
  },
  {
    id: 'ORPHAN-CODE',
    name: 'Orphan Code (No Spec Link)',
    severity: 'minor',
    check: (a) => a.implementation
      .filter(i => !i.specId && !i.isGenerated)
      .map(i => ({ rule: 'ORPHAN-CODE', artifact: i.file, message: `${i.file} has no specification link` }))
  },
  {
    id: 'COMPLIANCE-GAP',
    name: 'Compliance Control Gap',
    severity: 'critical',
    check: (a) => a.complianceControls
      .filter(c => !c.evidence || c.evidence.length === 0)
      .map(c => ({ rule: 'COMPLIANCE-GAP', artifact: c.controlId, message: `Control ${c.controlId} has no evidence` }))
  }
];
```

## Configuration
```json
{
  "auditTypes": {
    "continuous": { "enabled": true, "thresholds": { "coverage": 0.8, "sync": 0.9 } },
    "release": { "enabled": true, "standards": ["pci-dss", "gdpr"] },
    "deep": { "enabled": true, "schedule": "quarterly" }
  },
  "gapRules": "all",
  "customRules": "./audit-rules/*.ts",
  "evidence": {
    "autoCollect": true,
    "outputDir": "audit-evidence",
    "formats": ["markdown", "html", "pdf", "json"]
  },
  "reporting": {
    "dashboard": true,
    "slackAlerts": { "critical": "#audit-alerts", "major": "#audit-warnings" },
    "githubChecks": true
  },
  "standards": {
    "pci-dss": { "version": "4.0", "controlsFile": "compliance/pci-dss-controls.json" },
    "gdpr": { "version": "2016", "controlsFile": "compliance/gdpr-controls.json" },
    "sox": { "enabled": false }
  }
}
```

## Integration Points

### With `trace-docs`
Consumes generated traceability artifacts for audit.

### With `spec-change-impact`
Validates change traceability and migration guides.

### With `spec-reviewer`
Checks review completeness as part of audit.

### With `spec-architect`
Validates architectural decision traceability.

### With `git-context` MCP
Uses commit history for change traceability and code-to-spec linking.

### With `contract-testing`
Verifies contract test coverage in audit.

## Example Invocation
> "Perform a release audit for SPEC-042 Payment API v2.0.0 against PCI DSS v4.0 and GDPR. Generate full evidence package for auditor review. Check for traceability gaps, implementation drift, and compliance mapping completeness. Output HTML report and evidence directory."

## Delegation
- Delegates to `trace-docs` for artifact generation
- Delegates to `spec-validation` for spec quality checks
- Delegates to `contract-testing` for contract test evidence
- Uses `git-context` MCP for historical traceability
- Escalates critical gaps to human auditors