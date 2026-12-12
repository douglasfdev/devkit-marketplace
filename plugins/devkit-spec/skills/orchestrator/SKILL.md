---
name: devkit-spec
displayName: DevKit Spec-Driven Development Orchestrator
description: Entry point for the DevKit Spec-Driven Development toolkit. Routes requests to specialized skills and agents for spec authoring, validation, code generation, testing, ADR management, and more.
version: 1.0.0
type: skill
tags:
  - sdd
  - spec-driven
  - openapi
  - asyncapi
  - contract-testing
  - traceability
  - adr
  - compliance
  - code-generation
  - spec-validation
  - orchestration
triggers:
  - "devkit-spec"
  - "sdd"
  - "spec-driven"
  - "adr"
  - "architecture decision"
  - "openapi"
  - "asyncapi"
  - "api spec"
  - "spec"
  - "validate spec"
  - "lint spec"
  - "generate code"
  - "generate tests"
  - "contract test"
  - "pact"
  - "impact analysis"
  - "breaking change"
  - "traceability"
  - "rtm"
  - "review spec"
  - "architecture review"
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

# DevKit Spec-Driven Development Orchestrator

## Purpose
This is the main entry point for the DevKit Spec-Driven Development toolkit. It receives high-level requests and routes them to the appropriate specialized skills and agents.

## Routing Table

| User Intent | Trigger Keywords | Routed To | Type |
|-------------|------------------|-----------|------|
| **ADR Management** | `adr`, `architecture decision`, `decision record`, `create adr` | `adr-management` | Skill |
| **Spec Authoring** | `spec`, `openapi`, `asyncapi`, `api spec`, `write spec`, `create specification`, `feature spec` | `spec-authoring` | Skill |
| **Spec Validation** | `validate spec`, `lint spec`, `check spec`, `spectral` | `spec-validation` | Skill |
| **Code Generation** | `generate code`, `generate types`, `typescript`, `python`, `go`, `rust`, `java`, `client sdk`, `server stub` | `spec-to-code` | Skill |
| **Test Generation** | `generate tests`, `contract test`, `pact`, `property test`, `integration test`, `chaos test` | `spec-test-generation` | Skill |
| **Contract Testing** | `contract testing`, `pact`, `consumer driven`, `provider verification` | `contract-testing` | Skill |
| **Change Impact** | `impact analysis`, `breaking change`, `migration guide`, `deprecation`, `consumer impact` | `spec-change-impact` | Skill |
| **Traceability** | `traceability`, `rtm`, `requirements traceability`, `coverage mapping`, `compliance report` | `trace-docs` | Skill |
| **Spec Review** | `review spec`, `architecture review`, `spec review`, `approve adr`, `feasibility` | `spec-architect` | Agent |
| **Line-by-line Review** | `review workflow`, `checklist`, `approval process` | `spec-reviewer` | Agent |
| **Traceability Audit** | `audit traceability`, `gap analysis`, `compliance audit` | `traceability-auditor` | Agent |

## Routing Logic

```
User Input
    │
    ▼
┌─────────────────────────────────────┐
│     devkit-spec Orchestrator        │
│  (this skill - entry point)         │
└──────────────┬──────────────────────┘
               │
    ┌──────────┼──────────┐
    ▼          ▼          ▼
┌───────┐ ┌────────┐ ┌──────────┐
│Skills │ │ Agents │ │  MCPs    │
└───┬───┘ └────┬───┘ └────┬─────┘
    │          │          │
    ▼          ▼          ▼
Specialized  Specialized  Git Context
Execution    Execution    for History
```

## Invocation Examples

### ADR Management
```
> devkit-spec:adr "Create ADR for idempotency keys in Payment API. Link to SPEC-042."
→ Routes to: adr-management skill
```

### Spec Authoring
```
> devkit-spec:openapi "Create OpenAPI spec for User Management API with CRUD endpoints"
→ Routes to: spec-authoring skill
```

### Spec Validation
```
> devkit-spec:validate SPEC-042.md --ruleset extended,security
→ Routes to: spec-validation skill
```

### Code Generation
```
> devkit-spec:generate SPEC-042.md --lang typescript,python --output src/generated
→ Routes to: spec-to-code skill
```

### Test Generation
```
> devkit-spec:test SPEC-042.md --framework pact,vitest
→ Routes to: spec-test-generation skill
```

### Contract Testing
```
> devkit-spec:contract SPEC-042.md --provider-verification
→ Routes to: contract-testing skill
```

### Change Impact
```
> devkit-spec:impact SPEC-042.md@v1 SPEC-042.md@v2
→ Routes to: spec-change-impact skill
```

### Traceability
```
> devkit-spec:trace SPEC-042.md --format html,markdown
→ Routes to: trace-docs skill
```

### Spec Review (Agent)
```
> devkit-spec:review SPEC-042.md --reviewers @architect,@tech-lead
→ Routes to: spec-architect agent
```

## Integration Points

### With Specialized Skills
- All sub-skills are installed alongside this orchestrator
- Orchestrator delegates via explicit invocation patterns
- Shared context via `git-context` MCP for historical analysis

### With Agents
- `spec-architect` for architectural review and ADR approval
- `spec-reviewer` for detailed line-by-line reviews
- `traceability-auditor` for compliance audits

### With MCPs
- `git-context` for commit history, blame, and change patterns

## Configuration
```json
{
  "routing": {
    "defaultSkill": "spec-authoring",
    "autoRoute": true,
    "confirmBeforeRoute": false
  },
  "skills": {
    "spec-authoring": { "templateDir": "templates/specs" },
    "spec-validation": { "rulesets": ["extended", "security", "performance"] },
    "spec-to-code": { "generators": ["typescript", "python", "go", "rust", "java"] },
    "spec-test-generation": { "frameworks": ["pact", "vitest", "schemathesis"] },
    "spec-change-impact": { "breakingChangeDetection": true },
    "trace-docs": { "outputDir": "docs/traceability" },
    "adr-management": { "adrDir": "docs/adr", "autoLink": true },
    "contract-testing": { "provider": "pact", "consumerDriven": true }
  },
  "agents": {
    "spec-architect": { "reviewCriteria": ["completeness", "consistency", "feasibility"] },
    "spec-reviewer": { "autoApproveThreshold": 0.9 },
    "traceability-auditor": { "coverageThreshold": 0.8 }
  }
}
```

## Example Invocation
> "devkit-spec:adr Create an ADR for the decision to use event-driven architecture for the notification service. Link to SPEC-015 and SPEC-023. Request review from @architect."

## Delegation
- Delegates to `adr-management` for ADR lifecycle
- Delegates to `spec-authoring` for spec creation
- Delegates to `spec-validation` for continuous validation
- Delegates to `spec-to-code` for implementation generation
- Delegates to `spec-test-generation` for contract/property tests
- Delegates to `spec-change-impact` for breaking change analysis
- Delegates to `trace-docs` for traceability artifacts
- Delegates to `contract-testing` for consumer-driven contracts
- Delegates to `spec-architect` agent for architectural review
- Delegates to `spec-reviewer` agent for detailed reviews
- Delegates to `traceability-auditor` agent for compliance audits
- Uses `git-context` MCP for historical context