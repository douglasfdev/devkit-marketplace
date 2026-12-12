---
name: spec-authoring
displayName: Specification Authoring
description: Guides creation of comprehensive specifications using structured templates, supporting multiple formats (OpenAPI, AsyncAPI, JSON Schema, Protobuf, Markdown+YAML)
version: 1.0.0
type: skill
tags:
  - specification
  - authoring
  - template
  - openapi
  - asyncapi
  - json-schema
  - protobuf
  - sdd
triggers:
  - "write spec"
  - "create specification"
  - "author spec"
  - "new api spec"
  - "new feature spec"
  - "spec template"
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

# Specification Authoring Skill

## Pipeline Gate Enforcement

**Gate 1: Spec Authored** — This skill owns Gate 1. It can run at any time (no prerequisite).

Before creating/editing specs, this skill checks:
- No specific prerequisite for Gate 1 (entry point of pipeline)

After successful spec creation, this skill:
- Sets `status: draft` in spec frontmatter
- Records gate 1 as "started" in `.devkit-spec/pipeline-state-{SPEC}.json`
- Enables next gate: `/devkit-spec/plan` (Gate 2)

```bash
# User invokes
/devkit-spec/openapi create "Payment API" --spec SPEC-042

# Skill verifies: no prerequisites needed for Gate 1
# Skill creates spec with status: draft
# Skill updates pipeline-state.json gate 1 → started
```

## Purpose
Enables structured, consistent specification authoring using templates and best practices. Supports multiple specification formats and ensures all required sections are present.

## Supported Specification Formats

| Format | Use Case | Template |
|--------|----------|----------|
| **Markdown + YAML Frontmatter** | General features, internal APIs | `templates/specs/feature.md` |
| **OpenAPI 3.1** | REST APIs | `templates/specs/openapi.yaml` |
| **AsyncAPI 3.0** | Event-driven / Message APIs | `templates/specs/asyncapi.yaml` |
| **JSON Schema** | Data models, configuration | `templates/specs/json-schema.json` |
| **Protobuf** | gRPC services | `templates/specs/service.proto` |

## Specification Template Structure

### Feature Specification (Markdown + YAML)
```markdown
---
specVersion: "1.0"
specType: "feature"
id: "SPEC-XXX"
title: "Brief descriptive title"
status: "draft"  # draft | review | approved | implemented | deprecated
version: "1.0.0"
author: "@username"
reviewers: ["@reviewer1", "@reviewer2"]
created: "2026-01-15"
updated: "2026-01-15"
tags: ["domain", "capability"]
relatedSpecs: ["SPEC-YYY", "SPEC-ZZZ"]
dependsOn: ["SPEC-AAA"]
blocks: ["SPEC-BBB"]
---

# {{title}}

## Context & Problem Statement
<!-- Why is this needed? What problem does it solve? -->

## User Stories / Jobs-to-be-Done
<!-- 
Format:
- **US-XXX**: As a [role], I want to [action], so that [benefit]
  - Acceptance Criteria:
    - Given [context], When [action], Then [outcome]
-->

## Functional Requirements
### FR-XXX: [Requirement Title]
- **Priority**: Must/Should/Could/Won't (MoSCoW)
- **Description**: Detailed description
- **Acceptance Criteria**: [...]
- **Dependencies**: [FR-YYY, SPEC-ZZZ]

## Non-Functional Requirements
### NFR-XXX: [Requirement Title]
- **Category**: Performance/Security/Usability/Reliability/Scalability
- **Metric**: Measurable target (e.g., "p99 < 200ms", "99.99% availability")
- **Verification Method**: Test/Inspection/Analysis/Demo

## API Contract (if applicable)
<!-- Reference to OpenAPI/AsyncAPI spec or inline -->

## Data Models
<!-- Reference to JSON Schema or inline definitions -->

## Error Scenarios
| Code | HTTP Status | Condition | Recovery |
|------|-------------|-----------|----------|
| ERR-XXX | 4xx/5xx | Description | Action |

## Security Considerations
- Authentication: [method]
- Authorization: [model]
- Data Protection: [encryption, masking, retention]
- Threat Model: [reference to threat model doc]

## Observability
- Metrics: [key metrics to emit]
- Logs: [structured log events]
- Traces: [span attributes]
- Alerts: [alert rules]

## Rollout Plan
- **Phase 1**: [canary/internal]
- **Phase 2**: [gradual rollout]
- **Phase 3**: [full release]
- **Rollback Criteria**: [conditions]

## Open Questions
- [ ] Question 1
- [ ] Question 2

## References
- ADR-XXX: [title]
- SPEC-YYY: [title]
- External: [links]
```

### OpenAPI Specification Template
```yaml
openapi: 3.1.0
info:
  title: "{{serviceName}} API"
  version: "{{version}}"
  description: "{{description}}"
  contact:
    name: "{{teamName}}"
    email: "{{teamEmail}}"
  license:
    name: "MIT"
servers:
  - url: "https://api.{{domain}}/v{{majorVersion}}"
    description: "Production"
  - url: "https://staging-api.{{domain}}/v{{majorVersion}}"
    description: "Staging"
paths: {}
components:
  schemas: {}
  responses: {}
  parameters: {}
  securitySchemes:
    BearerAuth:
      type: http
      scheme: bearer
      bearerFormat: JWT
security:
  - BearerAuth: []
tags: []
externalDocs:
  description: "Specification Traceability"
  url: "https://docs.{{domain}}/traceability/{{specId}}"
```

## Authoring Workflow

### 1. Initialize from Template
```bash
# Interactive template selection
devkit-spec init --type feature --id SPEC-042 --title "Payment Refunds"

# Or specify format directly
devkit-spec init --format openapi --id SPEC-043 --title "User Management API"
```

### 2. Collaborative Authoring
- Use `collaborative-planning` skill for stakeholder sessions
- Real-time co-editing with conflict resolution
- Inline comments and suggestions

### 3. Validation Gates
```bash
# Validate structure and completeness
devkit-spec validate SPEC-042.md

# Validate against rulesets
devkit-spec validate SPEC-042.md --ruleset extended,security

# Check for breaking changes vs previous version
devkit-spec diff SPEC-042.md@v1 SPEC-042.md@v2
```

### 4. Review & Approval
```bash
# Request review
devkit-spec review request SPEC-042.md --reviewers @team-lead,@architect

# Check review status
devkit-spec review status SPEC-042.md
```

## Integration Points

### With `spec-validation`
Automatically validates on save/commit via pre-commit hooks.

### With `spec-to-code`
Generates types, stubs, and clients from approved specs.

### With `trace-docs`
Creates traceability links from requirements to implementation.

### With `adr-management`
Links architectural decisions to specification sections.

## Configuration
```json
{
  "templateDir": "templates/specs",
  "defaultFormat": "markdown+yaml",
  "supportedFormats": ["markdown+yaml", "openapi", "asyncapi", "json-schema", "protobuf"],
  "requireApproval": true,
  "autoGenerateId": true,
  "idPrefix": "SPEC",
  "defaultStatus": "draft"
}
```

## Example Invocation
> "Create a new feature specification for the 'Order Cancellation' feature. Use the feature template. Include user stories for customer-initiated and admin-initiated cancellation. Reference the Payment API spec (SPEC-015) for refund integration."

## Delegation
- Delegates to `collaborative-planning` for stakeholder workshops
- Delegates to `spec-validation` for continuous validation
- Delegates to `trace-docs` for traceability matrix generation