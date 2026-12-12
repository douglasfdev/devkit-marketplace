---
name: devkit-spec:openapi
description: Create, edit, or validate OpenAPI 3.1 specifications
arguments:
  - name: action
    description: Action to perform
    required: true
    choices: [create, edit, validate, apply]
  - name: spec
    description: Specification ID (e.g., SPEC-042)
  - name: title
    description: API title (for create)
  - name: format
    description: Output format
    choices: [yaml, json]
    default: yaml
  - name: template
    description: Template to use
    choices: [rest, graphql-wrapper, grpc-gateway]
    default: rest
---

# /devkit-spec:openapi

**Gate 1: Spec Authored** — Create and manage OpenAPI specifications.

Invokes `spec-authoring` skill.

## Usage

```bash
# Create new OpenAPI spec
/devkit-spec:openapi create --spec SPEC-042 --title "Payment Refund API" --template rest

# Edit existing spec (opens in editor)
/devkit-spec:openapi edit --spec SPEC-042

# Validate spec (also runs /devkit-spec:validate)
/devkit-spec:openapi validate --spec SPEC-042

# Apply — marks spec as approved, updates pipeline state
/devkit-spec:openapi apply --spec SPEC-042
```

## Create Options

| Option | Description | Default |
|--------|-------------|---------|
| `--spec` | Spec ID (required) | — |
| `--title` | API title (required for create) | — |
| `--format` | yaml \| json | yaml |
| `--template` | rest \| graphql-wrapper \| grpc-gateway | rest |
| `--version` | API version | 1.0.0 |
| `--servers` | Comma-separated server URLs | — |

## Output

Creates `specs/openapi/SPEC-042.yaml` with frontmatter:

```yaml
---
specVersion: "1.0"
specType: "openapi"
id: "SPEC-042"
title: "Payment Refund API"
status: "draft"  # → approved after apply
version: "1.0.0"
author: "@username"
reviewers: ["@reviewer1"]
created: "2026-12-12"
updated: "2026-12-12"
tags: ["payment", "refund"]
relatedSpecs: []
dependsOn: []
blocks: []
relatedAdrs: []
---

openapi: 3.1.0
info:
  title: Payment Refund API
  version: 1.0.0
paths: {}
components:
  schemas: {}
  responses: {}
  securitySchemes:
    BearerAuth:
      type: http
      scheme: bearer
      bearerFormat: JWT
security:
  - BearerAuth: []
```

## Pipeline Integration

After `/devkit-spec:openapi apply SPEC-042`:
- Updates `.devkit-spec/pipeline-state-SPEC-042.json` gate 1 → passed
- Sets spec frontmatter `status: approved`
- Enables next gate: `/devkit-spec:plan`

## Delegation

Routes to `spec-authoring` skill → uses templates from `templates/specs/openapi.yaml`