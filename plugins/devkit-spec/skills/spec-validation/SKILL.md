---
name: spec-validation
displayName: Specification Validation
description: Validates specifications against structure, completeness, style, security, and performance rulesets. Integrates with Spectral, custom rules, and CI pipelines.
version: 1.0.0
type: skill
tags:
  - validation
  - linting
  - spectral
  - quality-gates
  - ci
  - sdd
triggers:
  - "validate spec"
  - "lint spec"
  - "check specification"
  - "spec quality"
  - "validate openapi"
  - "validate asyncapi"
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

# Specification Validation Skill

## Pipeline Gate Enforcement

**Gate 3: Governance** — This skill owns Gate 3. **Requires Gate 1 passed** (spec authored with `status: approved`).

Before validating, this skill checks:
- Spec exists and has `status: approved` in frontmatter (Gate 1 passed)
- If Gate 1 not passed: **BLOCKS** with message: "Run `/devkit-spec/openapi` or `/devkit-spec/spec` first to create and approve the spec"

After successful validation, this skill:
- Records gate 3 as "passed" in `.devkit-spec/pipeline-state-{SPEC}.json` with rulesets used
- Enables next gate: `/devkit-spec/adr` (Gate 4)

```bash
# User invokes
/devkit-spec/validate SPEC-042 --ruleset extended,security

# Skill checks pipeline-state.json:
#   gate 1: { status: "passed", spec: "SPEC-042.md" } ✓
#   gate 2: { status: "passed", ... } ✓ (plan must be done too)
# If gate 1 or 2 missing → BLOCKS with specific command to run
```
Ensures specifications meet quality standards before implementation. Runs multiple validation layers: structural, semantic, style, security, and custom organizational rules.

## Validation Layers

### 1. Structural Validation
- Required fields present (id, title, version, status, etc.)
- Valid YAML/JSON syntax
- Cross-references resolve (relatedSpecs, dependsOn, blocks)
- IDs follow naming convention (SPEC-XXX, FR-XXX, NFR-XXX)
- Status transitions valid (draft → review → approved → implemented)

### 2. Completeness Validation
- All user stories have acceptance criteria (Gherkin format)
- All functional requirements have priority (MoSCoW)
- All NFRs have measurable metrics and verification methods
- API contracts have examples for all responses
- Error scenarios cover all failure paths
- Security considerations addressed
- Observability defined

### 3. Style & Consistency (Spectral)
```yaml
# .spectral.yaml - Extended ruleset
extends: ["spectral:oas", "spectral:asyncapi"]
rules:
  # Naming conventions
  operation-id-format:
    message: "Operation ID must be camelCase"
    severity: error
  parameter-name-casing:
    message: "Parameters must be camelCase"
    severity: error
  
  # Completeness
  operation-summary:
    message: "All operations must have summary"
    severity: error
  operation-description:
    message: "All operations should have description"
    severity: warn
  
  # Security
  security-defined:
    message: "Security scheme must be defined and applied"
    severity: error
  no-unencrypted-endpoints:
    message: "All endpoints must require authentication"
    severity: error
  
  # Performance hints
  pagination-on-collections:
    message: "Collection endpoints must support pagination"
    severity: warn
  response-cache-headers:
    message: "GET endpoints should define cache headers"
    severity: info
  
  # Custom organizational rules
  spec-traceability:
    message: "Specification must link to traceability matrix"
    severity: error
  spec-adr-reference:
    message: "Architectural decisions must reference ADRs"
    severity: warn
```

### 4. Security Ruleset
- No hardcoded secrets in examples
- All endpoints define authentication
- PII fields marked with `x-pii: true`
- Rate limiting specified
- Input validation schemas present
- CORS policy defined

### 5. Performance Ruleset
- Pagination on all collections
- Response size limits documented
- Caching strategy defined
- Database query hints (indexes) referenced
- Circuit breaker / timeout configs

### 6. Custom Organizational Rules
- Domain-specific naming conventions
- Required metadata fields
- Approval workflow enforcement
- Deprecation policy compliance

## Validation Commands

### CLI Usage
```bash
# Validate single spec
devkit-spec validate specs/SPEC-042.md

# Validate with specific rulesets
devkit-spec validate specs/SPEC-042.md --ruleset extended,security,performance

# Validate all specs in directory
devkit-spec validate specs/ --recursive

# Output formats
devkit-spec validate specs/SPEC-042.md --format json  # For CI parsing
devkit-spec validate specs/SPEC-042.md --format junit # For test reporters
devkit-spec validate specs/SPEC-042.md --format sarif # For GitHub code scanning

# Fail on warnings
devkit-spec validate specs/SPEC-042.md --fail-on-warn

# Only show errors
devkit-spec validate specs/SPEC-042.md --severity error
```

### CI Integration
```yaml
# .github/workflows/spec-validation.yml
name: Spec Validation
on: [pull_request]
jobs:
  validate:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20' }
      - run: npm ci
      - run: npx devkit-spec validate specs/ --format sarif --output spectral.sarif
      - uses: github/codeql-action/upload-sarif@v3
        with: { sarif_file: spectral.sarif }
```

### Pre-commit Hook
```yaml
# .pre-commit-config.yaml
repos:
  - repo: local
    hooks:
      - id: spec-validation
        name: Validate Specifications
        entry: npx devkit-spec validate
        args: ["specs/", "--format", "json"]
        language: system
        pass_filenames: false
        stages: [commit, push]
```

## Validation Report

### Console Output
```
📋 Validating specs/SPEC-042.md

✅ Structural: PASS (12/12 checks)
✅ Completeness: PASS (8/8 checks)
⚠️  Style (Spectral): 3 warnings
   - warn: operation-description missing on POST /orders
   - warn: pagination-on-collections missing on GET /orders
   - info: response-cache-headers missing on GET /orders
❌ Security: 1 error
   - error: security-defined - GET /health missing auth
✅ Performance: PASS
✅ Custom Rules: PASS

Overall: ❌ FAILED (1 error, 3 warnings)
```

### JSON Output (for tooling)
```json
{
  "spec": "SPEC-042",
  "version": "1.0.0",
  "valid": false,
  "summary": { "errors": 1, "warnings": 3, "info": 2 },
  "results": [
    {
      "rule": "security-defined",
      "severity": "error",
      "message": "GET /health missing authentication",
      "path": "paths./health.get.security",
      "line": 42
    }
  ]
}
```

## Auto-fix Capabilities
```bash
# Auto-fix style issues
devkit-spec validate specs/SPEC-042.md --fix

# Auto-add missing security schemes
devkit-spec validate specs/SPEC-042.md --fix --ruleset security
```

## Configuration
```json
{
  "rulesets": ["extended", "security", "performance"],
  "failOnWarnings": false,
  "customRules": "./rules/*.yaml",
  "spectralConfig": ".spectral.yaml",
  "outputFormat": "console",
  "severityThreshold": "error",
  "autoFix": false,
  "ignorePatterns": ["**/archive/**", "**/*.draft.md"]
}
```

## Integration Points

### With `spec-authoring`
Real-time validation during authoring (LSP integration).

### With `spec-change-impact`
Validates breaking change annotations.

### With `trace-docs`
Ensures traceability links are valid.

### With `spec-reviewer`
Pre-review validation gate.

## Example Invocation
> "Validate all specifications in the specs/ directory against the extended and security rulesets. Output SARIF for GitHub code scanning. Fail the build on any errors."

## Delegation
- Uses `spectral` engine for OpenAPI/AsyncAPI validation
- Delegates to `git-context` MCP for changed-files-only validation
- Integrates with `spec-reviewer` agent for review gates