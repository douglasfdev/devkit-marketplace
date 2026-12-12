---
name: contrib-orchestrator
displayName: DevKit Marketplace Contributor Orchestrator
description: Entry point for the DevKit Marketplace Contributor toolkit. Routes requests to specialized skills and agents for authoring, validating, testing, and releasing contributions to the marketplace.
version: 1.0.0
type: skill
tags:
  - marketplace
  - contribution
  - plugin
  - skill
  - agent
  - mcp
  - validation
  - release
  - orchestration
triggers:
  - "devkit-contrib"
  - "contribute"
  - "contribution"
  - "create skill"
  - "create agent"
  - "create plugin"
  - "create mcp"
  - "validate contribution"
  - "test contribution"
  - "release contribution"
  - "pr template"
  - "marketplace contribution"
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

# DevKit Marketplace Contributor Orchestrator

## Contribution Pipeline Gates

**THIS IS A GATED PIPELINE. EACH SKILL MUST CHECK PREREQUISITES AND BLOCK IF NOT MET.**

The DevKit Contrib pipeline has **6 sequential gates**. Each skill owns one gate and **MUST verify all previous gates passed before executing**.

```
GATE 1 → GATE 2 → GATE 3 → GATE 4 → GATE 5 → GATE 6 → RELEASE
  │        │        │        │        │        │
  ▼        ▼        ▼        ▼        ▼        ▼
author   validate  test     review   release  publish
```

### Gate Requirements

| Gate | Owner Skill | Command | Prerequisites |
|------|-------------|---------|---------------|
| 1 | `contrib-authoring` | `/devkit-contrib/create` | None (entry point) |
| 2 | `contrib-validation` | `/devkit-contrib/validate` | Gate 1 passed |
| 3 | `contrib-testing` | `/devkit-contrib/test` | Gates 1-2 passed |
| 4 | `contrib-reviewer` (agent) | `/devkit-contrib/review` | Gates 1-3 passed |
| 5 | `contrib-release` | `/devkit-contrib/release` | Gates 1-4 passed |
| 6 | **Orchestrator** | `/devkit-contrib/publish` | **ALL 5 gates passed** |

### Enforcement Rule for ALL Skills

**BEFORE EXECUTING, EVERY SKILL MUST:**
1. Read `.devkit-contrib/pipeline-state-{CONTRIB}.json`
2. Verify ALL prerequisite gates have `status: "passed"`
3. If ANY prerequisite missing → **BLOCK** and tell user exact command to run
4. Only proceed if all prerequisites met

### Orchestrator Behavior

When user says "I want to add a new skill for X" or similar contribution request:
- **DO NOT** execute the full pipeline
- **DO NOT** create files directly without validation
- **ROUTE** to `contrib-authoring` for Gate 1 only
- Tell user: "Created contribution scaffold CONTRIB-XXX. Next: run `/devkit-contrib/validate CONTRIB-XXX`"

The user must explicitly run each gate command. The pipeline only executes fully at `/devkit-contrib/publish`.

## Purpose

This is the main entry point for the DevKit Marketplace Contributor toolkit. It receives high-level contribution requests and routes them to the appropriate specialized skills and agents.

## Routing Table

| User Intent | Trigger Keywords | Routed To | Type |
|-------------|------------------|-----------|------|
| **Create Contribution** | `create skill`, `create agent`, `create plugin`, `create mcp`, `new skill`, `new agent`, `new plugin`, `new mcp` | `contrib-authoring` | Skill |
| **Validate Contribution** | `validate contribution`, `check contribution`, `lint contribution`, `verify structure` | `contrib-validation` | Skill |
| **Test Contribution** | `test contribution`, `run tests`, `verify contribution`, `dry run` | `contrib-testing` | Skill |
| **Review Contribution** | `review contribution`, `review pr`, `approve contribution` | `contrib-reviewer` | Agent |
| **Release Contribution** | `release contribution`, `prepare release`, `version bump`, `changelog` | `contrib-release` | Skill |
| **Publish Contribution** | `publish contribution`, `submit pr`, `merge contribution` | `contrib-orchestrator` | Orchestrator |
| **Maintainer Guidance** | `maintainer`, `release process`, `merge strategy`, `branch strategy` | `contrib-maintainer` | Agent |

## Routing Logic

```
User Input
    │
    ▼
┌─────────────────────────────────────────┐
│      contrib-orchestrator               │
│  (this skill - entry point)             │
└──────────────┬──────────────────────────┘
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

### Create New Skill
```
> devkit-contrib:create skill "my-awesome-skill" --description "Does amazing things"
→ Routes to: contrib-authoring skill
```

### Create New Agent
```
> devkit-contrib:create agent "my-agent" --type standalone --capabilities "audit,review"
→ Routes to: contrib-authoring skill
```

### Create New Plugin
```
> devkit-contrib:create plugin "my-plugin" --skills "skill1,skill2" --agents "agent1"
→ Routes to: contrib-authoring skill
```

### Create New MCP
```
> devkit-contrib:create mcp "my-mcp" --command "npx" --args "-y @pkg/server"
→ Routes to: contrib-authoring skill
```

### Validate Contribution
```
> devkit-contrib:validate CONTRIB-042 --ruleset marketplace-structure,manifest-completeness
→ Routes to: contrib-validation skill
```

### Test Contribution
```
> devkit-contrib:test CONTRIB-042 --dry-run
→ Routes to: contrib-testing skill
```

### Review Contribution (Agent)
```
> devkit-contrib:review CONTRIB-042 --reviewers @maintainer
→ Routes to: contrib-reviewer agent
```

### Release Contribution
```
> devkit-contrib:release CONTRIB-042 --version minor
→ Routes to: contrib-release skill
```

### Publish Contribution (Final Gate)
```
> devkit-contrib:publish CONTRIB-042
→ Routes to: contrib-orchestrator (this skill) - executes only if ALL gates passed
```

## Integration Points

### With Specialized Skills
- All sub-skills are installed alongside this orchestrator
- Orchestrator delegates via explicit invocation patterns
- Shared context via `git-context` MCP for historical analysis

### With Agents
- `contrib-reviewer` for contribution review and approval
- `contrib-maintainer` for maintainer guidance and release process

### With MCPs
- `git-context` for commit history, blame, and change patterns

## Configuration

```json
{
  "routing": {
    "defaultSkill": "contrib-authoring",
    "autoRoute": true,
    "confirmBeforeRoute": false
  },
  "skills": {
    "contrib-authoring": { "templateDir": "templates", "supportedTypes": ["skill", "agent", "plugin", "mcp"] },
    "contrib-validation": { "rulesets": ["marketplace-structure", "manifest-completeness", "cross-reference", "license-check"] },
    "contrib-testing": { "frameworks": ["vitest", "bats"], "outputDir": "tests/contrib" },
    "contrib-release": { "versioningStrategy": "semver", "changelogFormat": "keepachangelog" }
  },
  "agents": {
    "contrib-reviewer": { "reviewCriteria": ["structure", "manifests", "tests", "documentation", "compatibility", "security"] },
    "contrib-maintainer": { "releaseChecklist": ["tests-pass", "docs-updated", "registry-synced", "changelog", "version-bump"] }
  }
}
```

## Example Invocation
> "devkit-contrib:create skill 'graphql-resolver' --description 'Generates GraphQL resolvers from schema' --tags 'graphql,code-generation' --author 'My Name'"

## Delegation
- Delegates to `contrib-authoring` for contribution scaffolding
- Delegates to `contrib-validation` for marketplace compliance validation
- Delegates to `contrib-testing` for integration and unit testing
- Delegates to `contrib-reviewer` agent for detailed review
- Delegates to `contrib-release` for versioning and changelog
- Delegates to `contrib-maintainer` agent for release process guidance
- Uses `git-context` MCP for historical context on contributions