---
name: devkit-spec:trace
description: Generate traceability artifacts (RTM, coverage, compliance)
arguments:
  - name: action
    description: Action to perform
    required: true
    choices: [matrix, coverage, compliance, apply]
  - name: spec
    description: Specification ID
  - name: format
    description: Output format
    choices: [markdown, html, pdf, json]
    default: [markdown, html]
  - name: output
    description: Output directory
    default: docs/traceability
---

# /devkit-spec:trace

**Gate 8: Traceability Complete** — Generate traceability artifacts linking requirements → code → tests.

Invokes `trace-docs` skill.

## Usage

```bash
# Generate Requirements Traceability Matrix (RTM)
/devkit-spec:trace matrix --spec SPEC-042

# Generate test coverage mapping
/devkit-spec:trace coverage --spec SPEC-042

# Generate compliance report
/devkit-spec:trace compliance --spec SPEC-042

# Generate all artifacts
/devkit-spec:trace matrix --spec SPEC-042 --format markdown,html
/devkit-spec:trace coverage --spec SPEC-042
/devkit-spec:trace compliance --spec SPEC-042

# Apply — save to pipeline state
/devkit-spec:trace apply --spec SPEC-042
```

## Outputs

### 1. Requirements Traceability Matrix (RTM)

`docs/traceability/rtm-SPEC-042.md`:

```markdown
# Requirements Traceability Matrix: SPEC-042

| Req ID | Description | Source | Spec Section | Code | Tests | Status |
|--------|-------------|--------|--------------|------|-------|--------|
| FR-01 | Refund Initiation | US-042 | §3.1 | `src/refunds/initiate.ts` | `contract: createRefund`, `integration: refundFlow` | ✅ |
| FR-02 | Refund Status | US-042 | §3.2 | `src/refunds/status.ts` | `contract: getRefund`, `integration: refundStatus` | ✅ |
| NFR-01 | p99 < 30s | US-042 | §4.1 | `src/middleware/timeout.ts` | `chaos: gatewayTimeout` | ✅ |
| NFR-02 | Idempotency | ADR-012 | §5 | `src/middleware/idempotency.ts` | `property: idempotencyKey` | ✅ |
| SEC-01 | Auth on mutations | ADR-008 | §6 | `src/middleware/auth.ts` | `contract: authRequired` | ✅ |
```

### 2. Test Coverage Mapping

`docs/traceability/coverage-SPEC-042.md`:

```markdown
# Test Coverage Mapping: SPEC-042

## Overall Coverage: 87% (threshold: 80%)

| Layer | Files | Lines | Branches | Functions |
|-------|-------|-------|----------|-----------|
| Types | 12 | 94% | 89% | 91% |
| Client SDK | 8 | 89% | 85% | 87% |
| Server Stubs | 15 | 82% | 78% | 84% |
| Validation | 6 | 91% | 88% | 90% |
| **Total** | **41** | **87%** | **83%** | **86%** |

## Requirement Coverage

| Requirement | Unit | Contract | Property | Integration | Chaos | Total |
|-------------|------|----------|----------|-------------|-------|-------|
| FR-01 | 8/10 | 5/5 | 12/15 | 3/3 | 1/2 | 87% |
| FR-02 | 6/8 | 4/4 | 8/10 | 2/2 | 1/1 | 85% |
| NFR-01 | N/A | N/A | N/A | N/A | 2/2 | 100% |
| NFR-02 | 5/5 | 3/3 | 15/15 | 1/1 | 1/1 | 95% |
```

### 3. Compliance Report

`docs/traceability/compliance-SPEC-042.html`:

```html
<!DOCTYPE html>
<html>
<head><title>Compliance Report: SPEC-042</title></head>
<body>
<h1>Compliance Report: SPEC-042 Payment Refunds</h1>
<p>Generated: 2026-12-12 | Pipeline: devkit-spec v1.0</p>

<h2>Standards Compliance</h2>
<table>
<tr><th>Standard</th><th>Status</th><th>Evidence</th></tr>
<tr><td>OpenAPI 3.1</td><td>✅ PASS</td><td>Spectral extended ruleset</td></tr>
<tr><td>Security (OWASP API Top 10)</td><td>✅ PASS</td><td>Security ruleset, auth on all mutations</td></tr>
<tr><td>Performance Budgets</td><td>⚠️ WARN</td><td>Response size 50KB > 10KB budget</td></tr>
<tr><td>Idempotency (ADR-012)</td><td>✅ PASS</td><td>Middleware + property tests</td></tr>
<tr><td>Observability</td><td>✅ PASS</td><td>Metrics, logs, traces defined</td></tr>
<tr><td>ADR Coverage</td><td>✅ PASS</td><td>All related ADRs accepted</td></tr>
</table>

<h2>Traceability Completeness</h2>
<ul>
<li>Requirements → Spec: 100% (12/12)</li>
<li>Spec → Code: 94% (38/41 files traced)</li>
<li>Code → Tests: 87% (threshold met)</li>
<li>Requirements → Tests: 89%</li>
<li>ADRs → Implementation: 100% (2/2 ADRs implemented)</li>
</ul>

<h2>Gaps</h2>
<ol>
<li>Chaos tests: Only 2/4 scenarios implemented (50%)</li>
<li>Response size exceeds budget (50KB vs 10KB)</li>
</ol>
</body>
</html>
```

## Pipeline Integration

After `/devkit-spec:trace apply SPEC-042`:
- Artifacts generated in `docs/traceability/`
- Gate 8 → passed if coverage ≥ threshold (default 80%)
- Enables gate 9 (review)

## Configuration (from plugin.json)

```json
"trace-docs": {
  "outputDir": "docs/traceability",
  "formats": ["markdown", "html", "pdf"],
  "includeDiagrams": true,
  "diagramEngine": "mermaid",
  "traceabilityMatrix": true,
  "requirementsCoverage": true,
  "testCoverageMapping": true,
  "coverageThreshold": 0.8
}
```

## Delegation

- `trace-docs` skill: RTM, coverage mapping, compliance reports, living docs
- Uses `spec-authoring` for spec parsing, `spec-test-generation` for test data
- Diagrams via Mermaid.js