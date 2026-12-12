---
adrId: "ADR-XXX"
title: "{{title}}"
status: "proposed"
date: "{{date}}"
authors: ["@{{author}}"]
reviewers: ["@reviewer1"]
tags: ["{{tag1}}", "{{tag2}}"]
relatedSpecs: ["SPEC-XXX"]
supersedes: []
supersededBy: []
---

# ADR-XXX: {{title}}

## Status
{{status}} ({{date}})

## Context
What is the issue that we're seeing that is motivating this decision or change?
What forces are at play? (Technical, business, organizational, regulatory)

### Forces
- **Technical**: [e.g., Current API doesn't support idempotency]
- **Business**: [e.g., Need to reduce duplicate payments by 99%]
- **Regulatory**: [e.g., PCI DSS requires audit trail]
- **Organizational**: [e.g., Team capacity for implementation]

## Decision
What is the change that we're proposing or have agreed to do?

### Chosen Option
[Description of the selected approach]

### Options Considered
| Option | Description | Pros | Cons | Score |
|--------|-------------|------|------|-------|
| A | [Chosen] | ... | ... | 9/10 |
| B | [Alternative] | ... | ... | 6/10 |
| C | [Status Quo] | ... | ... | 3/10 |

### Decision Matrix
Criteria weighted by importance (1-5):
| Criterion | Weight | Option A | Option B | Option C |
|-----------|--------|----------|----------|----------|
| Implementation Effort | 5 | 3 | 4 | 5 |
| Performance | 4 | 5 | 4 | 2 |
| Security | 5 | 5 | 3 | 2 |
| Maintainability | 4 | 4 | 5 | 3 |
| **Weighted Score** | | **4.2** | **3.8** | **2.8** |

## Consequences

### Positive
- [Benefit 1]
- [Benefit 2]

### Negative
- [Drawback 1 - with mitigation]
- [Drawback 2 - with mitigation]

### Neutral
- [Observation 1]

## Implementation Plan
- [ ] Task 1: [Description] - Owner: @owner - Due: YYYY-MM-DD
- [ ] Task 2: [Description] - Owner: @owner - Due: YYYY-MM-DD

## Validation
How will we know this decision was correct?
- [ ] Metric 1: [Target]
- [ ] Metric 2: [Target]

## References
- SPEC-XXX: [Section]
- ADR-YYY: [Title]
- External: [Links]