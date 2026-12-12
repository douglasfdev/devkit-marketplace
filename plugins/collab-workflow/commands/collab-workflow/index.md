---
description: Collaborative Development Workflow — Planning, Review, Audit
---


# /collab-workflow — Collaborative Development Workflow

## Available Commands (OpenCode uses `/` for nested commands)

| Command | Description | Skill/Agent |
|---------|-------------|-------------|
| `/collab-workflow/plan` | Collaborative planning sessions | `collaborative-planning` |
| `/collab-workflow/review` | Architecture review | `architecture-reviewer` (agent) |
| `/collab-workflow/audit` | Code audit | `code-auditor` (agent) |
| `/collab-workflow/context` | Git context (history, blame, contributors) | `git-context` (MCP) |
| `/collab-workflow/apply` | Apply reviewed plans/audits | — |

## Quick Start

```bash
# Planning session
/collab-workflow/plan kickoff --topic "Payment Refunds" --participants @dev1,@dev2,@architect

# Architecture review
/collab-workflow/review architecture --spec SPEC-042

# Code audit
/collab-workflow/audit security --path src/payments

# Git context
/collab-workflow/context history --path src/payments --since 30d

# Apply approved outcomes
/collab-workflow/apply plan
```