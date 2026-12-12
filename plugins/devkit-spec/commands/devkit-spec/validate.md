---
name: devkit-spec:validate
description: Validate specifications against rulesets (Spectral + custom)
arguments:
  - name: spec
    description: Specification file or ID
    required: true
  - name: ruleset
    description: Rulesets to apply
    choices: [extended, security, performance, all]
    default: extended
  - name: fail-on-warn
    description: Exit with error on warnings
    default: false
  - name: format
    description: Output format
    choices: [text, json, sarif]
    default: text
  - name: apply
    description: Save results to pipeline state
    default: true
---

# /devkit-spec:validate

**Gate 3: Governance** — Validate specs against structure, style, security, and performance rules.

Invokes `spec-validation` skill with Spectral + custom rulesets.

## Usage

```bash
# Default validation (extended ruleset)
/devkit-spec:validate SPEC-042

# With security ruleset
/devkit-spec:validate SPEC-042 --ruleset security

# All rulesets, fail on warnings
/devkit-spec:validate SPEC-042 --ruleset all --fail-on-warn true

# SARIF output for CI integration
/devkit-spec:validate SPEC-042 --format sarif --output validation-results.sarif
```

## Rulesets

| Ruleset | Description | Checks |
|---------|-------------|--------|
| `extended` | OpenAPI best practices | Naming, examples, descriptions, pagination, versioning |
| `security` | Security requirements | Auth on all ops, no secrets, rate limiting, encryption |
| `performance` | Performance hints | Response size limits, caching headers, query complexity |
| `all` | All above combined | — |

## Custom Rules (from plugin.json)

```yaml
# plugins/devkit-spec/rules/extended.yaml
extends: spectral:oas
rules:
  operation-summary: error
  operation-description: error
  parameter-description: error
  response-contains-header: error
  no-server-example.com: error

# plugins/devkit-spec/rules/security.yaml
rules:
  security-defined: error
  no-basic-auth: error
  oauth2-explicit-flows: error
  tls-required: error

# plugins/devkit-spec/rules/performance.yaml
rules:
  response-size-limit: warn
  caching-headers: warn
  query-complexity-limit: warn
```

## Output Example

```
✅ Validation PASSED for SPEC-042 (ruleset: extended,security)

Ruleset: extended
  ✅ operation-summary
  ✅ operation-description
  ✅ parameter-description
  ✅ response-contains-header
  ✅ no-server-example.com

Ruleset: security
  ✅ security-defined
  ✅ no-basic-auth
  ✅ oauth2-explicit-flows
  ✅ tls-required

Ruleset: performance
  ⚠️  response-size-limit (GET /refunds: estimated 50KB > 10KB)
  ✅ caching-headers
  ✅ query-complexity-limit

Summary: 14 passed, 1 warning, 0 errors
```

## Pipeline Integration

After `/devkit-spec:validate SPEC-042 --ruleset extended,security,performance`:
- Results saved to `.devkit-spec/validation-SPEC-042.json`
- Gate 3 → passed if no errors (warnings allowed)
- Enables gate 4 (ADRs)

## CI Integration

```yaml
# .github/workflows/spec-validation.yml
- name: Validate Specs
  run: |
    npx github:douglasfdev/devkit-marketplace install skill:spec-validation --target opencode --dest=.
    /devkit-spec:validate SPEC-042 --ruleset all --format sarif --output validation.sarif
- name: Upload SARIF
  uses: github/codeql-action/upload-sarif@v3
  with:
    sarif_file: validation.sarif
```