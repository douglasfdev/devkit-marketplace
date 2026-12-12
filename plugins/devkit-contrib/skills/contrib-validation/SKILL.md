---
name: contrib-validation
displayName: Contribution Validation
description: Validates marketplace contributions against structure, manifest completeness, cross-references, license compliance, and registry synchronization requirements.
version: 1.0.0
type: skill
tags:
  - validation
  - linting
  - compliance
  - marketplace
  - registry
  - structure
  - manifest
triggers:
  - "validate contribution"
  - "check contribution"
  - "lint contribution"
  - "verify structure"
  - "validate manifest"
  - "check registry"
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

# Contribution Validation Skill

## Purpose
Ensures all contributions meet marketplace standards before review. Validates file structure, manifest completeness, cross-references, license compliance, and registry synchronization.

## Pipeline Gate
**Gate 2: Validation** — Runs after authoring. Must pass before testing.

## Rulesets

### 1. marketplace-structure
Validates directory structure and file organization.

| Check | Description | Severity |
|-------|-------------|----------|
| `skill-structure` | Skill has `SKILL.md` in correct location | Error |
| `agent-structure` | Agent `.md` in correct location (flat for opencode) | Error |
| `plugin-structure` | Plugin has `plugin.json` at root | Error |
| `mcp-structure` | MCP has `.json` in `mcps/` directory | Error |
| `command-structure` | Commands in `commands/<plugin-name>/` | Warning |
| `template-structure` | Templates in `templates/` subdirectories | Warning |

### 2. manifest-completeness
Validates all required frontmatter/JSON fields.

| Check | Description | Severity |
|-------|-------------|----------|
| `skill-frontmatter` | All required SKILL.md fields present | Error |
| `agent-frontmatter` | All required AGENT.md fields present | Error |
| `plugin-manifest` | All required plugin.json fields present | Error |
| `mcp-manifest` | All required mcp.json fields present | Error |
| `version-format` | Version follows semver (x.y.z) | Error |
| `license-valid` | License is SPDX-compatible | Error |

### 3. cross-reference
Validates references between components.

| Check | Description | Severity |
|-------|-------------|----------|
| `plugin-skills-exist` | All skills listed in plugin.json exist | Error |
| `plugin-agents-exist` | All agents listed in plugin.json exist | Error |
| `plugin-mcps-exist` | All MCPs listed in plugin.json exist | Error |
| `registry-sync` | All components registered in registry.json | Error |
| `duplicate-names` | No duplicate names across types | Error |
| `circular-deps` | No circular dependencies in plugin config | Warning |

### 4. license-check
Validates license compliance.

| Check | Description | Severity |
|-------|-------------|----------|
| `license-mit` | License is MIT (marketplace standard) | Warning |
| `license-header` | Source files have license header | Warning |
| `third-party-licenses` | Dependencies have compatible licenses | Info |

## Validation Output

### Success
```
✅ VALIDATION PASSED: CONTRIB-042
────────────────────────────────────
Ruleset: marketplace-structure     → PASSED (0 errors, 0 warnings)
Ruleset: manifest-completeness     → PASSED (0 errors, 0 warnings)
Ruleset: cross-reference           → PASSED (0 errors, 0 warnings)
Ruleset: license-check             → PASSED (0 errors, 1 warning)
  ⚠️  License is MIT (recommended)

Pipeline state updated: Gate 2 → PASSED
Next: Run `/devkit-contrib/test CONTRIB-042`
```

### Failure
```
❌ VALIDATION FAILED: CONTRIB-042
────────────────────────────────────
Ruleset: marketplace-structure     → PASSED
Ruleset: manifest-completeness     → FAILED (2 errors)
  ❌ skill-frontmatter: Missing 'triggers' field in SKILL.md
  ❌ version-format: Version '1.0' invalid, must be semver (x.y.z)
Ruleset: cross-reference           → FAILED (1 error)
  ❌ registry-sync: Skill 'my-skill' not found in registry.json
Ruleset: license-check             → PASSED

Pipeline state: Gate 2 → BLOCKED
Fix errors above, then re-run `/devkit-contrib/validate CONTRIB-042`
```

## Registry Synchronization

Validation automatically checks `registry.json` for:
- All skills listed in plugin.json → exist in `registry.skills`
- All agents listed in plugin.json → exist in `registry.agents`
- All MCPs listed in plugin.json → exist in `registry.mcps`
- Plugin itself → exists in `registry.plugins`
- No orphaned entries (in registry but not in filesystem)

## Invocation

```
/devkit-contrib/validate CONTRIB-042 [--ruleset <ruleset>] [--fix]
```

| Option | Description |
|--------|-------------|
| `--ruleset` | Comma-separated rulesets (default: all) |
| `--fix` | Auto-fix minor issues (formatting, version bump) |
| `--json` | Output machine-readable JSON |
| `--strict` | Treat warnings as errors |

## Integration

- **Prerequisite**: Gate 1 (Authoring) must be PASSED
- **Next Gate**: `contrib-testing` — Run `/devkit-contrib/test CONTRIB-042`
- **Outputs**: Validation report to `.devkit-contrib/validation-{CONTRIB}.json`
- **Updates**: Pipeline state in `.devkit-contrib/pipeline-state-{CONTRIB}.json`

## Configuration

```json
{
  "rulesets": ["marketplace-structure", "manifest-completeness", "cross-reference", "license-check"],
  "failOnWarnings": true,
  "customRules": "./rules/*.yaml",
  "registrySync": true,
  "registryPath": "../../registry.json",
  "outputDir": ".devkit-contrib/validation"
}
```