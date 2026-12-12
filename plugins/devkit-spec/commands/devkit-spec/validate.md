---
description: Validate specifications against rulesets (Spectral + custom)
---

⚠️ **GATE ENFORCEMENT: THIS COMMAND ONLY VALIDATES. DO NOT FIX CODE, GENERATE ANYTHING, OR EXECUTE COMMANDS.**

# /devkit-spec/validate

**Gate 3: Governance** — Validate specs against structure, style, security, and performance rules.

**MANDATORY BEHAVIOR:**
- FIRST: Read `.devkit-spec/pipeline-state-{SPEC}.json`
- VERIFY: Gates 1-2 have `status: "passed"` (spec approved, tasks defined)
- IF Gate 1 or 2 missing → **BLOCK** with specific missing gate command
- ONLY run Spectral + custom rulesets, output results
- Save `.devkit-spec/validation-{SPEC}.json`
- Update pipeline-state.json gate 3 → passed (if no errors)
- **STOP** — tell user next step: `/devkit-spec/adr` (if ADRs needed) or `/devkit-spec/generate`
- **NEVER** fix code, generate anything, run commands

Invokes `spec-validation` skill (which enforces Gate 3).

## Usage

```bash
# Default validation (extended ruleset)
/devkit-spec/validate SPEC-042

# With security ruleset
/devkit-spec/validate SPEC-042 --ruleset security

# All rulesets, fail on warnings
/devkit-spec/validate SPEC-042 --ruleset all --fail-on-warn true

# SARIF output for CI integration
/devkit-spec/validate SPEC-042 --format sarif --output validation-results.sarif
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