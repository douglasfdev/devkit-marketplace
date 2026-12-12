---
specVersion: "1.0"
specType: "feature"
id: "SPEC-XXX"
title: "{{title}}"
status: "draft"
version: "1.0.0"
author: "@{{author}}"
reviewers: ["@reviewer1", "@reviewer2"]
created: "{{date}}"
updated: "{{date}}"
tags: ["{{domain}}", "{{capability}}"]
relatedSpecs: []
dependsOn: []
blocks: []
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