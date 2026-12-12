---
description: DevKit Marketplace Contributor Toolkit — Complete contribution pipeline
---

# /devkit-contrib — Marketplace Contributor Toolkit

## Pipeline Overview (OpenCode uses `/` not `:` for nested commands)

```
/devkit-contrib/create     → Scaffold new skill/agent/plugin/mcp
    │
    ▼
/devkit-contrib/validate   → Validate structure, manifests, registry sync
    │
    ▼
/devkit-contrib/test       → Dry-run install, manifest validation, CLI tests
    │
    ▼
/devkit-contrib/review     → Detailed review (contrib-reviewer agent)
    │
    ▼
/devkit-contrib/release    → Version bump, changelog, release prep
    │
    ▼
/devkit-contrib/publish    → Final gate: publish if all gates pass
```

## Available Commands

| Command | Description | Gate |
|---------|-------------|------|
| `/devkit-contrib/create` | Scaffold new contribution (skill, agent, plugin, mcp) | 1. Author |
| `/devkit-contrib/validate` | Validate against marketplace standards | 2. Validate |
| `/devkit-contrib/test` | Run integration tests & dry-run installs | 3. Test |
| `/devkit-contrib/review` | Detailed review & approval | 4. Review |
| `/devkit-contrib/release` | Prepare release (version, changelog) | 5. Release |
| `/devkit-contrib/publish` | **Final gate: publish after all gates pass** | **FINAL** |
| `/devkit-contrib/maintainer` | Maintainer guidance (release, merge, governance) | — |

> **Note:** OpenCode uses `/` for nested commands (e.g., `/devkit-contrib/validate`), not `:`.

## Quick Start

```bash
# 1. Create new skill
/devkit-contrib/create skill "my-skill" --description "Does amazing things" --tags "utility,helper"

# 2. Validate structure & manifests
/devkit-contrib/validate CONTRIB-042

# 3. Run tests (dry-run install for all targets)
/devkit-contrib/test CONTRIB-042

# 4. Request review
/devkit-contrib/review CONTRIB-042 --reviewers @maintainer

# 5. Prepare release
/devkit-contrib/release CONTRIB-042 --version minor

# 6. PUBLISH — only if all above passed
/devkit-contrib/publish CONTRIB-042
```

## Pipeline State

Run `/devkit-contrib/publish CONTRIB-042` to see gate status. AI will block and tell you what's missing.

```
📋 PIPELINE STATE: CONTRIB-042
────────────────────────────────────
Gate 1 (Author):     ✅ PASSED  — 2026-12-12T10:00:00Z
Gate 2 (Validate):   ✅ PASSED  — 2026-12-12T10:15:00Z
Gate 3 (Test):       ✅ PASSED  — 2026-12-12T10:30:00Z
Gate 4 (Review):     ✅ PASSED  — 2026-12-12T11:00:00Z (approved by @reviewer)
Gate 5 (Release):    ✅ PASSED  — 2026-12-12T11:30:00Z (v1.2.0)
────────────────────────────────────
FINAL (Publish):     🟢 READY — Run /devkit-contrib/publish CONTRIB-042
```

## Contribution Types

| Type | Create Command | Install Target |
|------|----------------|----------------|
| Skill | `/devkit-contrib/create skill` | `--target=opencode,claude,copilot` |
| Agent | `/devkit-contrib/create agent` | `--target=opencode,claude,copilot` |
| Plugin | `/devkit-contrib/create plugin` | `--target=opencode,claude,copilot` |
| MCP | `/devkit-contrib/create mcp` | `--target=opencode,claude,copilot` |

## Agents Available

| Agent | Command | Purpose |
|-------|---------|---------|
| `contrib-reviewer` | `/devkit-contrib/review` | Detailed contribution review & approval |
| `contrib-maintainer` | `/devkit-contrib/maintainer` | Release process, merge strategy, governance |

## Help

```bash
/devkit-contrib/create --help
/devkit-contrib/validate --help
/devkit-contrib/test --help
/devkit-contrib/review --help
/devkit-contrib/release --help
/devkit-contrib/publish --help
/devkit-contrib/maintainer --help
```

## Examples

### Create a Plugin with Skills
```bash
/devkit-contrib/create plugin "my-toolkit" \
  --description "My custom toolkit" \
  --skills "skill-a,skill-b" \
  --agents "agent-x"
```

### Validate with Specific Rulesets
```bash
/devkit-contrib/validate CONTRIB-042 --ruleset marketplace-structure,manifest-completeness --strict
```

### Test Only OpenCode Target
```bash
/devkit-contrib/test CONTRIB-042 --target opencode --full
```

### Release with Explicit Version
```bash
/devkit-contrib/release CONTRIB-042 --version 1.3.0
```

### Get Maintainer Guidance
```bash
/devkit-contrib/maintainer "How do I handle a breaking change in a skill?"
/devkit-contrib/maintainer "What's the release process for a new plugin?"
```