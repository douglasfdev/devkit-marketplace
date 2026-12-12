---
description: DevKit Spec-Driven Development Toolkit — Complete SDD pipeline
---


# /devkit-spec — Spec-Driven Development Toolkit

## Pipeline Overview (OpenCode uses `/` not `:` for nested commands)

```
/devkit-spec/openapi     → Author specs (OpenAPI/AsyncAPI/Feature)
    │
    ▼
/devkit-spec/plan        → Break down into tasks, estimates, owners
    │
    ▼
/devkit-spec/validate    → Governance: Spectral + security + performance rules
    │
    ▼
/devkit-spec/adr         → Architectural decisions (required for breaking changes)
    │
    ▼
/devkit-spec/generate    → Code generation (TS, Py, Go, Rust, Java)
    │
    ▼
/devkit-spec/test        → Contract, property, integration, chaos tests
    │
    ▼
/devkit-spec/contract    → Consumer-driven contracts (Pact)
    │
    ▼
/devkit-spec/trace       → Traceability matrix, coverage, compliance
    │
    ▼
/devkit-spec/review      → Architect approval (spec-architect agent)
    │
    ▼
/devkit-spec/apply       → Final gate: executes pipeline if all gates pass
```

## Available Commands

| Command | Description | Gate |
|---------|-------------|------|
| `/devkit-spec/openapi` | Create/edit OpenAPI specs | 1. Spec |
| `/devkit-spec/asyncapi` | Create/edit AsyncAPI specs | 1. Spec |
| `/devkit-spec/spec` | Create/edit feature specs (Markdown+YAML) | 1. Spec |
| `/devkit-spec/plan` | Break spec into tasks with estimates | 2. Tasks |
| `/devkit-spec/validate` | Validate against rulesets | 3. Governance |
| `/devkit-spec/adr` | Manage ADRs (create, link, approve) | 4. ADRs |
| `/devkit-spec/generate` | Generate code from approved specs | 5. Code |
| `/devkit-spec/test` | Generate tests from specs | 6. Tests |
| `/devkit-spec/contract` | Pact contract testing | 7. Contracts |
| `/devkit-spec/impact` | Breaking change analysis | — |
| `/devkit-spec/trace` | Traceability artifacts | 8. Traceability |
| `/devkit-spec/review` | Architectural review & approval | 9. Review |
| `/devkit-spec/audit` | Compliance audit | — |
| **`/devkit-spec/apply`** | **Execute pipeline after all gates pass** | **FINAL** |

> **Note:** OpenCode uses `/` for nested commands (e.g., `/devkit-spec/adr`), not `:`.

## Quick Start

```bash
# 1. Create spec
/devkit-spec/openapi create "Payment Refund API" --spec SPEC-042

# 2. Plan tasks
/devkit-spec/plan SPEC-042

# 3. Validate
/devkit-spec/validate SPEC-042 --ruleset extended,security

# 4. ADRs (if needed)
/devkit-spec/adr create "Event-driven refunds" --spec SPEC-042

# 5. Generate code
/devkit-spec/generate SPEC-042 --lang typescript,python

# 6. Generate tests
/devkit-spec/test SPEC-042 --framework pact,vitest

# 7. Contracts
/devkit-spec/contract verify SPEC-042

# 8. Traceability
/devkit-spec/trace SPEC-042

# 9. Review
/devkit-spec/review SPEC-042 --reviewers @architect

# 10. APPLY — only if all above passed
/devkit-spec/apply SPEC-042
```

## Pipeline State

Run `/devkit-spec/apply SPEC-042` to see gate status. AI will block and tell you what's missing.

## Agents Available

| Agent | Command | Purpose |
|-------|---------|---------|
| `spec-architect` | `/devkit-spec/review` | Architectural review, ADR approval |
| `spec-reviewer` | `/devkit-spec/review detailed` | Line-by-line spec review |
| `traceability-auditor` | `/devkit-spec/audit` | Compliance audit |

## Help

```bash
/devkit-spec/openapi --help
/devkit-spec/apply --help
```