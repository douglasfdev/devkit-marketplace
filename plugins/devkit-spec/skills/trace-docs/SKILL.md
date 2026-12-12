---
name: trace-docs
displayName: Traceability Documentation
description: Generates comprehensive traceability artifacts: requirements traceability matrix (RTM), test coverage mapping, implementation traceability, change history, compliance reports, and living documentation from specifications.
version: 1.0.0
type: skill
tags:
  - traceability
  - documentation
  - rtm
  - compliance
  - audit
  - coverage
  - sdd
  - devkit-spec:trace
  - devkit-spec:doc
triggers:
  - "traceability"
  - "traceability matrix"
  - "rtm"
  - "requirements coverage"
  - "test coverage mapping"
  - "compliance report"
  - "audit trail"
  - "living documentation"
  - "devkit-spec:trace"
  - "devkit-spec:doc"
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

# Traceability Documentation Skill (devkit-spec:trace / devkit-spec:doc)

## Pipeline Gate Enforcement

**Gate 8: Traceability Complete** — This skill owns Gate 8. **Requires Gates 1-7 passed** (spec authored, tasks, governance, ADRs, code, tests, contracts).

Before generating traceability artifacts, this skill checks:
- Gate 1-4: Spec approved, tasks, validation, ADRs
- Gate 5: Code generated in `.devkit-spec/generated/`
- Gate 6: Tests generated in `.devkit-spec/tests/`
- Gate 7: Contracts verified (`.devkit-spec/tests/contract/` verified)

If any gate missing: **BLOCKS** with message listing exactly which gates to complete.

After successful generation, this skill:
- Generates RTM, coverage mapping, compliance report in `.devkit-spec/trace/`
- Outputs to `docs/traceability/` on apply
- Records gate 8 as "passed" in `.devkit-spec/pipeline-state-{SPEC}.json` with coverage %
- Enables next gate: `/devkit-spec/review` (Gate 9)

```bash
# User invokes
/devkit-spec/trace SPEC-042

# Skill checks pipeline-state.json:
#   gate 1-7: all passed ✓
# If gate 7 missing → BLOCKS: "Run /devkit-spec/contract verify first"
# Coverage threshold check: must meet minimum (default 80%)
```
Creates and maintains end-to-end traceability from business requirements through specifications, implementation, tests, and deployment. Produces living documentation that stays in sync with code.

## Core Concept: The Traceability Chain

```
Business Requirement (BR)
    │
    ├─► User Story (US) ──► Acceptance Criteria (AC)
    │                           │
    │                           ├─► Functional Requirement (FR)
    │                           │       │
    │                           │       ├─► Specification Section (SPEC)
    │                           │       │       │
    │                           │       │       ├─► API Endpoint / Data Model
    │                           │       │       │       │
    │                           │       │       │       ├─► Generated Types (CODE)
    │                           │       │       │       │       │
    │                           │       │       │       │       ├─► Implementation (IMPL)
    │                           │       │       │       │       │       │
    │                           │       │       │       │       │       ├─► Unit Tests (UT)
    │                           │       │       │       │       │       ├─► Contract Tests (CT)
    │                           │       │       │       │       │       ├─► Property Tests (PT)
    │                           │       │       │       │       │       └─► Scenario Tests (ST)
    │                           │       │       │       │       │
    │                           │       │       │       │       └─► Deployment (DEPLOY)
    │                           │       │       │       │
    │                           │       │       │       └─► ADR (Architecture Decision)
    │                           │       │       │
    │                           │       │       └─► NFR / Security / Observability
    │                           │       │
    │                           │       └─► Test Cases (TC)
    │                           │
    │                           └─► Non-Functional Requirement (NFR)
    │
    └─► Compliance Requirement (CR) ──► Control / Evidence
```

## Generated Artifacts

### 1. Requirements Traceability Matrix (RTM)
```markdown
# Requirements Traceability Matrix - Payment Service

Generated: 2026-01-15 | Spec Version: 2.0.0 | Coverage: 94.2%

## Summary
| Metric | Count | Coverage |
|--------|-------|----------|
| Business Requirements | 5 | 100% |
| User Stories | 12 | 100% |
| Functional Requirements | 28 | 96% |
| Non-Functional Requirements | 8 | 87% |
| Acceptance Criteria | 45 | 93% |
| Test Cases | 127 | 91% |

## Detailed Matrix

| BR-ID | BR Title | US-ID | US Title | FR-ID | FR Title | SPEC Section | API Endpoint | Implementation | Unit Tests | Contract Tests | Scenario Tests | Status |
|-------|----------|-------|----------|-------|----------|--------------|--------------|----------------|------------|----------------|----------------|--------|
| BR-01 | Process payments | US-01 | Customer pays order | FR-01 | Create payment | SPEC-042 §3.1 | POST /payments | `payments.ts:create()` | 12 tests | 5 pacts | 3 scenarios | ✅ |
| BR-01 | Process payments | US-02 | Admin refunds | FR-02 | Refund payment | SPEC-042 §3.2 | POST /refunds | `refunds.ts:create()` | 8 tests | 3 pacts | 2 scenarios | ✅ |
| BR-01 | Process payments | US-03 | View payment status | FR-03 | Get payment | SPEC-042 §3.3 | GET /payments/{id} | `payments.ts:get()` | 6 tests | 4 pacts | 2 scenarios | ✅ |
| BR-02 | Payment security | US-04 | Secure card data | FR-04 | Tokenize cards | SPEC-042 §4.1 | POST /tokens | `tokens.ts:create()` | 15 tests | 2 pacts | 1 scenario | ⚠️ |
| BR-02 | Payment security | US-05 | PCI compliance | NFR-01 | No raw PAN storage | SPEC-042 §5.2 | N/A | `encryption.ts` | 20 tests | 0 | 0 | ✅ |

**Legend**: ✅ Covered | ⚠️ Partial | ❌ Missing | 🔄 In Progress
```

### 2. Test Coverage Mapping
```markdown
# Test Coverage Mapping - Payment Service

## By Specification Section

| SPEC Section | Requirement | Unit Tests | Contract Tests | Property Tests | Scenario Tests | Chaos Tests | Total | Gap |
|--------------|-------------|------------|----------------|----------------|----------------|-------------|-------|-----|
| §3.1 Create Payment | FR-01 | 12/12 ✅ | 5/5 ✅ | 50/50 ✅ | 3/3 ✅ | 2/2 ✅ | 72/72 | 0% |
| §3.2 Refund Payment | FR-02 | 8/10 ⚠️ | 3/4 ⚠️ | 30/30 ✅ | 2/2 ✅ | 1/2 ⚠️ | 44/48 | 8% |
| §3.3 Get Payment | FR-03 | 6/6 ✅ | 4/4 ✅ | 20/20 ✅ | 2/2 ✅ | 2/2 ✅ | 34/34 | 0% |
| §4.1 Tokenize Cards | FR-04 | 15/20 ⚠️ | 2/5 ❌ | 40/40 ✅ | 1/3 ❌ | 0/2 ❌ | 58/70 | 17% |
| §5.1 Performance | NFR-01 | 0/0 | 0/0 | 0/0 | 0/0 | 5/5 ✅ | 5/5 | 0% |
| §5.2 Security | NFR-02 | 20/20 ✅ | 0/0 | 10/10 ✅ | 0/0 | 3/3 ✅ | 33/33 | 0% |

## Missing Coverage Details
| Requirement | Missing Test Type | Suggested Test |
|-------------|-------------------|----------------|
| FR-02 (partial) | Unit: 2 edge cases | Refund idempotency, partial refund |
| FR-02 | Contract: 1 error case | Refund on already refunded payment |
| FR-04 | Unit: 5 cases | Network timeout, invalid token format |
| FR-04 | Contract: 3 cases | Expired card, revoked token |
| FR-04 | Scenario: 2 | Customer updates card, token rotation |
| FR-04 | Chaos: 2 | Token service down, network partition |
```

### 3. Implementation Traceability
```markdown
# Implementation Traceability - Payment Service

## Code ↔ Specification Mapping

| File | Function/Class | SPEC Section | Requirements | Tests | Complexity | Last Sync |
|------|----------------|--------------|--------------|-------|------------|-----------|
| `src/services/payments.ts` | `createPayment()` | §3.1 | FR-01, NFR-01, NFR-02 | UT:12, CT:5, PT:50 | Cyclomatic: 8 | 2026-01-14 |
| `src/services/payments.ts` | `getPayment()` | §3.3 | FR-03 | UT:6, CT:4, PT:20 | Cyclomatic: 3 | 2026-01-14 |
| `src/services/refunds.ts` | `createRefund()` | §3.2 | FR-02, NFR-02 | UT:8, CT:3, PT:30 | Cyclomatic: 12 | 2026-01-10 |
| `src/validation/payments.ts` | `validateCreatePayment()` | §3.1 | FR-01 | PT:50 | Cyclomatic: 1 | 2026-01-14 |
| `src/generated/types/api.ts` | `PaymentRequest` | §3.1 | FR-01 | N/A (generated) | N/A | 2026-01-14 |
| `src/generated/client/payments.ts` | `PaymentsClient` | §3.1, §3.3 | FR-01, FR-03 | CT:9 | N/A | 2026-01-14 |

## Drift Detection
| File | Spec Version | Code Version | Drift Status | Last Check |
|------|--------------|--------------|--------------|------------|
| `src/services/payments.ts` | 2.0.0 | 2.0.0 | ✅ In Sync | 2026-01-15 10:30 |
| `src/services/refunds.ts` | 2.0.0 | 1.2.0 | ⚠️ Behind Spec | 2026-01-15 10:30 |
| `src/generated/types/api.ts` | 2.0.0 | 2.0.0 | ✅ In Sync | 2026-01-15 10:30 |
```

### 4. Change History & Audit Trail
```markdown
# Change History - SPEC-042 Payment API

## Version 2.0.0 (2026-01-15) - Breaking
**Author**: @architect-jane | **PR**: #1247 | **Approved By**: @tech-lead, @security-lead

### Changes
| Type | Section | Description | Impact | Migration |
|------|---------|-------------|--------|-----------|
| Breaking | §3.1 | Added required `metadata` field | All consumers | Add `{}` to requests |
| Breaking | §3.3 | Removed `metadata` from response | Consumers reading field | Remove references |
| Non-Breaking | §3.1 | Added `captureAt` to response | None | Optional adoption |
| Non-Breaking | NEW | Added `GET /payments/{id}/refunds` | New capability | N/A |

### Traceability Impact
- RTM updated: 3 FRs modified, 1 FR added
- Test coverage: 12 new contract tests needed
- Implementation: 2 services need update
- ADR-042 created: "Payment metadata handling"

---

## Version 1.2.0 (2026-01-05) - Minor
**Author**: @dev-john | **PR**: #1189

### Changes
| Type | Section | Description |
|------|---------|-------------|
| Non-Breaking | §3.2 | Added `reason` field to RefundRequest (optional) |
| Non-Breaking | §5.1 | Updated p99 latency target: 200ms → 150ms |

---

## Version 1.1.0 (2025-12-20) - Minor
...
```

### 5. Compliance Report
```markdown
# Compliance Report - Payment Service (PCI DSS v4.0)

Generated: 2026-01-15 | Scope: Payment Processing | Status: ✅ COMPLIANT

## Requirement Mapping

| PCI Requirement | SPEC Section | Implementation | Evidence | Tests | Status |
|-----------------|--------------|----------------|----------|-------|--------|
| 3.2.1 - No PAN storage | §5.2, NFR-02 | `encryption.ts`, `tokenization.ts` | Code review, schema | 20 security tests | ✅ |
| 3.4.1 - Render PAN unreadable | §5.2 | AES-256-GCM encryption | Key management docs | 15 crypto tests | ✅ |
| 6.4.3 - Secure development | §3.1-3.3 | Spec-driven, contract tests | CI/CD pipeline | 127 tests | ✅ |
| 6.5.1 - Injection flaws | §3.1 | Input validation middleware | Schema validation | 50 property tests | ✅ |
| 8.3.1 - MFA for admin | §4.2 | Admin API with MFA | Auth config | 8 auth tests | ✅ |
| 10.2.1 - Audit trails | §6.1 | Structured logging, audit log | Log samples | 5 audit tests | ⚠️ |
| 12.10.1 - Incident response | §7.1 | Runbooks, alerts | Runbook docs | 0 tests | ❌ |

## Gap Analysis
| Gap | PCI Ref | Remediation | Owner | Target Date |
|-----|---------|-------------|-------|-------------|
| Audit log retention policy | 10.2.1 | Define 1-year retention, immutable storage | @platform-team | 2026-02-01 |
| Incident response testing | 12.10.1 | Quarterly tabletop exercises | @security-team | 2026-03-01 |

## Evidence Package
- [ ] RTM (this document)
- [ ] Specifications (SPEC-042 v2.0.0)
- [ ] Architecture (ADR-042, ADR-015)
- [ ] Test Results (CI artifacts)
- [ ] Code Review Records (PR #1247)
- [ ] Penetration Test Report (Q4 2025)
- [ ] Dependency Scan (Dependabot)
```

### 6. Living Documentation Site
```yaml
# .devkit-spec/docs.config.yaml
site:
  title: "Payment Service Documentation"
  version: "2.0.0"
  repo: "https://github.com/org/payment-service"
  
sections:
  - id: "overview"
    title: "Overview"
    source: "specs/SPEC-042.md#context"
    
  - id: "api-reference"
    title: "API Reference"
    source: "src/generated/openapi.yaml"
    renderer: "redoc"
    
  - id: "traceability"
    title: "Traceability Matrix"
    source: "docs/traceability/rtm.md"
    autoGenerate: true
    
  - id: "compliance"
    title: "Compliance"
    source: "docs/compliance/pci-dss.md"
    
  - id: "adr"
    title: "Architecture Decisions"
    source: "docs/adr/"
    index: true
    
  - id: "migrations"
    title: "Migration Guides"
    source: "docs/migrations/"
    
  - id: "changelog"
    title: "Change History"
    source: "docs/traceability/changelog.md"
    autoGenerate: true
```

## Commands

```bash
# Generate all traceability artifacts
devkit-spec trace --all

# Generate specific artifacts
devkit-spec trace --rtm --coverage --implementation --changelog --compliance

# Generate for specific spec
devkit-spec trace SPEC-042.md --output docs/traceability/

# Watch mode (regenerate on changes)
devkit-spec trace --watch

# Validate traceability completeness
devkit-spec trace --validate --threshold 0.8

# Export formats
devkit-spec trace --format markdown,html,pdf,json
```

## Configuration
```json
{
  "outputDir": "docs/traceability",
  "formats": ["markdown", "html", "pdf"],
  "includeDiagrams": true,
  "diagramEngine": "mermaid",
  "traceabilityMatrix": true,
  "requirementsCoverage": true,
  "testCoverageMapping": true,
  "implementationTraceability": true,
  "changeHistory": true,
  "complianceReports": {
    "pci-dss": true,
    "gdpr": true,
    "sox": false
  },
  "livingDocs": {
    "enabled": true,
    "config": ".devkit-spec/docs.config.yaml",
    "deployTarget": "github-pages"
  },
  "thresholds": {
    "requirementsCoverage": 0.8,
    "testCoverage": 0.8,
    "implementationSync": 0.9
  }
}
```

## Diagram Generation (Mermaid)

### Traceability Flow Diagram
```mermaid
graph TD
    BR[BR-01: Process Payments] --> US1[US-01: Customer Pays]
    BR --> US2[US-02: Admin Refunds]
    US1 --> FR1[FR-01: Create Payment]
    US1 --> FR2[FR-02: Refund Payment]
    US2 --> FR3[FR-03: Get Payment]
    FR1 --> SPEC[SPEC-042 §3.1]
    FR2 --> SPEC
    FR3 --> SPEC
    SPEC --> API[POST /payments]
    SPEC --> API2[POST /refunds]
    SPEC --> API3[GET /payments/{id}]
    API --> IMPL1[payments.ts:create]
    API2 --> IMPL2[refunds.ts:create]
    API3 --> IMPL3[payments.ts:get]
    IMPL1 --> UT[Unit Tests: 12]
    IMPL1 --> CT[Contract Tests: 5]
    IMPL1 --> PT[Property Tests: 50]
    IMPL1 --> ST[Scenario Tests: 3]
```

### Coverage Heatmap
```mermaid
graph LR
    subgraph "SPEC-042"
        S1[§3.1 Create]:::full
        S2[§3.2 Refund]:::partial
        S3[§3.3 Get]:::full
        S4[§4.1 Tokenize]:::low
        S5[§5.1 Perf]:::full
        S6[§5.2 Security]:::full
    end
    classDef full fill:#4caf50,color:#fff
    classDef partial fill:#ff9800,color:#fff
    classDef low fill:#f44336,color:#fff
```

## Integration Points

### With `spec-authoring`
Auto-updates RTM on spec changes.

### With `spec-to-code`
Links generated code to spec sections.

### With `spec-test-generation`
Maps tests to requirements automatically.

### With `spec-change-impact`
Updates changelog and RTM on version bumps.

### With `adr-management`
Links ADRs to affected requirements.

### With `git-context` MCP
Uses commit history for change tracking and code-to-spec linking.

## Example Invocation
> "Generate full traceability documentation for the Payment Service: RTM, test coverage mapping, implementation traceability, changelog, and PCI DSS compliance report. Output to docs/traceability/ in Markdown and HTML. Deploy living docs to GitHub Pages."

## Delegation
- Uses `git-context` MCP for commit-to-requirement linking
- Delegates to `spec-validation` for coverage thresholds
- Integrates with `adr-management` for decision traceability
- Feeds `traceability-auditor` agent for compliance checks