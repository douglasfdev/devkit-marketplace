---
name: collab-workflow:plan
description: Facilitate collaborative planning sessions
arguments:
  - name: action
    description: Action to perform
    required: true
    choices: [kickoff, requirements, design, retro, apply]
  - name: topic
    description: Planning topic
  - name: participants
    description: Comma-separated participants
  - name: spec
    description: Related specification ID
  - name: duration
    description: Session duration (minutes)
    default: 60
---

# /collab-workflow:plan

**Collaborative Planning** — Structured planning sessions with stakeholders.

Invokes `collaborative-planning` skill.

## Usage

```bash
# Kickoff session
/collab-workflow:plan kickoff --topic "Payment Refunds" --participants @dev1,@dev2,@architect,@po

# Requirements gathering
/collab-workflow:plan requirements --topic "Refund API" --participants @dev1,@po --spec SPEC-042

# Design session
/collab-workflow:plan design --topic "Refund Data Model" --participants @dev1,@architect --spec SPEC-042

# Retrospective
/collab-workflow:plan retro --topic "Sprint 42" --participants @dev1,@dev2,@dev3

# Apply — save outcomes to project
/collab-workflow:plan apply --topic "Payment Refunds"
```

## Session Types

| Type | Purpose | Output |
|------|---------|--------|
| `kickoff` | Align on goals, scope, risks | Kickoff doc, initial tasks |
| `requirements` | Gather detailed requirements | User stories, acceptance criteria |
| `design` | Technical design, data models | Design doc, ADR drafts |
| `retro` | Process improvement | Action items, experiments |

## Output: Kickoff Doc

```markdown
# Kickoff: Payment Refunds

## Participants
- @dev1 (Backend)
- @dev2 (Backend)
- @architect (Architecture)
- @po (Product Owner)

## Goals
1. Enable customer refunds for succeeded payments
2. Maintain idempotency (ADR-012)
3. Integrate with payment gateway
4. Full observability

## Scope
- POST /refunds (initiate)
- GET /refunds/{id} (status)
- Webhook on completion
- Admin refund override

## Out of Scope
- Partial refunds (v2)
- Dispute handling (separate epic)
- Batch refunds (v2)

## Risks
| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Gateway API changes | Medium | High | Adapter pattern, contract tests |
| Idempotency cache failures | Low | High | Redis sentinel, fallback |
| Regulatory compliance | Low | Critical | PCI DSS review, GDPR mapping |

## Initial Tasks
| Task | Owner | Estimate |
|------|-------|----------|
| Design refund data model | @dev1 | 3 SP |
| Implement refund endpoint | @dev2 | 8 SP |
| Contract tests | @dev1 | 5 SP |
| Gateway integration | @dev3 | 8 SP |
| ADR for idempotency | @architect | 3 SP |

## Decisions
- Use existing payment service (no new service)
- Redis for idempotency cache
- Pact for contract testing
```

## Pipeline Integration

After `/collab-workflow:plan apply`:
- Outcomes saved to `.collab-workflow/plans/`
- Can link to `/devkit-spec:plan` for task breakdown

## Delegation

- `collaborative-planning` skill: facilitation, templates, action items
- Can delegate to `spec-authoring` for spec creation
- Uses `git-context` MCP for historical context