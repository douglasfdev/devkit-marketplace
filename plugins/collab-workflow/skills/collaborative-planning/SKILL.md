---
name: collaborative-planning
displayName: Collaborative Planning Skill
description: Facilitates structured collaborative planning sessions with stakeholders, producing actionable specifications
version: 1.0.0
type: skill
tags:
  - planning
  - collaboration
  - specification
  - requirements
  - facilitation
  - workshop
triggers:
  - "plan"
  - "design"
  - "spec"
  - "requirements"
  - "kickoff"
  - "architecture"
  - "workshop"
  - "planning session"
targets:
  - claude
  - copilot
  - opencode
  - cursor
  - windsurf
  - codex
  - agents-md
author: AI Marketplace Team
license: MIT
---

# Collaborative Planning Skill

## Pipeline Gate Enforcement

**Gate 2: Tasks Defined** — This skill owns Gate 2. **Requires Gate 1 passed** (spec authored with `status: approved`).

Before creating task breakdown, this skill checks:
- Gate 1: Spec exists and has `status: approved` in frontmatter

If Gate 1 missing: **BLOCKS** with message: "Run `/devkit-spec/openapi` or `/devkit-spec/spec` first to create and approve the spec"

After successful planning, this skill:
- Creates `.devkit-spec/tasks-{SPEC}.json` with tasks, estimates, owners, dependencies
- Records gate 2 as "passed" in `.devkit-spec/pipeline-state-{SPEC}.json`
- Enables next gate: `/devkit-spec/validate` (Gate 3)

```bash
# User invokes
/collab-workflow/plan kickoff --topic "Payment Refunds" --spec SPEC-042
# or
/devkit-spec/plan SPEC-042

# Skill checks pipeline-state.json:
#   gate 1: { status: "passed", spec: "SPEC-042.md" } ✓
# If gate 1 missing → BLOCKS: "Create spec first with /devkit-spec/spec"
```

## Purpose
This skill enables structured, inclusive planning sessions that transform vague ideas into concrete, actionable specifications. It works with any stakeholder group and produces artifacts that feed directly into implementation.

## When to Use
- Project kickoffs and sprint planning
- Feature design and architecture discussions
- Technical strategy sessions
- Cross-team dependency mapping
- Incident retrospectives and preventive planning

## Core Principles
1. **Intent Over Implementation**: Focus on *what* and *why* before *how*
2. **Explicit Assumptions**: Surface and validate all assumptions
3. **Decision Records**: Every significant choice gets documented with rationale
4. **Actionable Output**: Produce specs, not just meeting notes

## Planning Framework

### Phase 1: Context & Alignment (15-30 min)
```
1. State the objective in one sentence
2. Identify participants and roles
3. Review constraints (time, budget, tech, people)
4. Agree on success criteria
```

### Phase 2: Divergent Exploration (30-60 min)
```
1. Silent brainstorming (5 min) - everyone writes ideas
2. Affinity mapping - group similar ideas
3. Dot voting - prioritize themes
4. Deep-dive on top 3 themes
```

### Phase 3: Convergent Specification (30-60 min)
```
1. For each priority:
   - Define user story / job-to-be-done
   - Specify acceptance criteria (Gherkin format)
   - Identify technical approach options
   - Document trade-offs and decision
   - Assign ownership and timeline
```

### Phase 4: Commitment & Artifacts (15 min)
```
1. Review and confirm all decisions
2. Generate specification document
3. Create ADRs for architectural decisions
4. Define next steps and owners
5. Schedule follow-up review
```

## Output Artifacts

### Specification Document (SPEC.md)
```markdown
# [Feature/System Name] Specification

## Objective
[One-sentence goal]

## Stakeholders
- Product: [name]
- Engineering: [names]
- Design: [name]
- Others: [names]

## User Stories
### US-001: [Title]
**As a** [role]
**I want to** [action]
**So that** [benefit]

**Acceptance Criteria:**
- Given [context]
- When [action]
- Then [outcome]

## Technical Approach
### Option A: [Name]
- Pros: [...]
- Cons: [...]
- Effort: [S/M/L]

### Option B: [Name]
- Pros: [...]
- Cons: [...]
- Effort: [S/M/L]

## Decision
**Selected:** Option [A/B]
**Rationale:** [Key factors]
**ADR:** ADR-XXX

## Dependencies
- [Team/System] - [What is needed] - [When]

## Timeline
- Design complete: [date]
- Implementation start: [date]
- Target delivery: [date]

## Risks & Mitigations
| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| ...  | ...        | ...    | ...        |
```

### Architecture Decision Records (ADR)
```markdown
# ADR-XXX: [Title]

## Status
[Proposed | Accepted | Superseded]

## Context
[What is the issue? What forces are at play?]

## Decision
[What we decided to do]

## Consequences
### Positive
- [...]

### Negative
- [...]

### Neutral
- [...]
```

## Facilitation Techniques

### Silent Writing
Prevents groupthink. Everyone writes independently before sharing.

### Timeboxing
Fixed time per phase. Extend only with explicit consensus.

### Parking Lot
Capture off-topic items for later without derailing current discussion.

### Decision Matrix
For trade-offs: criteria as rows, options as columns, score 1-5.

## Integration Points

### With `spec-first` Skill
Use collaborative planning to *create* the spec, then `spec-first` to *enforce* it during implementation.

### With `architecture-reviewer` Agent
Run planning first, then architecture review on the resulting design.

### With `git-context` MCP
Reference historical decisions, patterns, and team velocity during planning.

## Configuration
```json
{
  "defaultParticipants": ["architect", "tech-lead", "product-owner"],
  "outputFormat": "markdown",
  "requireApproval": true,
  "timeboxes": {
    "context": 30,
    "divergent": 60,
    "convergent": 60,
    "commitment": 15
  }
}
```

## Example Invocation
> "Let's run a collaborative planning session for the new payment integration. We need to decide between Stripe and Adyen, define the API contract, and plan the rollout."

## Delegation
This skill can delegate to:
- `spec-first` for specification validation
- `architecture-reviewer` for design validation
- `git-context` MCP for historical context