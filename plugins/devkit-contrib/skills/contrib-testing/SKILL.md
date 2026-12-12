---
name: contrib-testing
displayName: Contribution Testing
description: Runs integration tests, dry-run installations, and validation checks for marketplace contributions across all supported providers.
version: 1.0.0
type: skill
tags:
  - testing
  - integration
  - dry-run
  - validation
  - cli
  - providers
  - marketplace
triggers:
  - "test contribution"
  - "run tests"
  - "verify contribution"
  - "dry run"
  - "install test"
  - "integration test"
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

# Contribution Testing Skill

## Purpose
Executes comprehensive tests for marketplace contributions including CLI dry-run installations, manifest validation, cross-provider compatibility checks, and integration verification.

## Pipeline Gate
**Gate 3: Testing** — Runs after validation. Must pass before review.

## Test Types

### 1. Dry-Run Installation Tests
Tests the CLI `install` command with `--dry-run` for all supported targets.

```bash
# For each target provider
npx github:douglasfdev/devkit-marketplace install <item> --target=<target> --dry-run
```

**Verifies:**
- No filesystem errors
- Correct output paths for each target
- Proper adapter transformations
- Dependency resolution works
- No missing templates or files

### 2. Manifest Validation Tests
Validates generated manifests match expected schemas.

| Target | Output | Schema Validation |
|--------|--------|-------------------|
| `claude` | `.claude/skills/*.md`, `.mcp.json` | Frontmatter + MCP schema |
| `copilot` | `.github/copilot-instructions.md`, `.github/agents/*.agent.md` | Frontmatter + agent schema |
| `opencode` | `.opencode/skills/`, `.opencode/agents/`, `.opencode/commands/`, `opencode.json` | Frontmatter + command schema |
| `agents-md` | `AGENTS.md` (managed section) | Markdown structure |

### 3. Cross-Reference Integrity Tests
- All plugin skills/agents/MCPs resolve to actual files
- Registry.json entries match filesystem
- No broken internal references
- Version consistency across manifests

### 4. Provider Compatibility Tests
Simulates installation for each target provider:

```typescript
// Pseudocode for test matrix
const providers = ['claude', 'copilot', 'opencode', 'agents-md'];
const itemTypes = ['skill', 'agent', 'plugin', 'mcp'];

for (const provider of providers) {
  for (const type of itemTypes) {
    await testInstall(type, provider, { dryRun: true });
  }
}
```

### 5. CLI Command Tests
Tests all CLI commands work with the contribution:

| Command | Test |
|---------|------|
| `list` | Contribution appears in listings |
| `info` | Detailed info shows correct metadata |
| `install --dry-run` | Dry-run succeeds for all targets |
| `validate` | Validation passes |

## Test Execution

### Quick Test (Default)
```
/devkit-contrib/test CONTRIB-042
```
Runs: Dry-run install for all targets + manifest validation + cross-reference

### Full Test Suite
```
/devkit-contrib/test CONTRIB-042 --full
```
Runs: Quick tests + provider compatibility + CLI commands + integration

### Dry-Run Only
```
/devkit-contrib/test CONTRIB-042 --dry-run-only
```
Runs: Only CLI dry-run installation tests

### Specific Target
```
/devkit-contrib/test CONTRIB-042 --target opencode,claude
```
Runs: Tests only for specified targets

### CI Mode
```
/devkit-contrib/test CONTRIB-042 --ci
```
Runs: Full suite with JUnit XML output for CI integration

## Test Output

### Success
```
✅ TESTS PASSED: CONTRIB-042
────────────────────────────────────
Dry-run Install (4 targets)        → PASSED
  claude                            → OK
  copilot                           → OK
  opencode                          → OK
  agents-md                         → OK
Manifest Validation                → PASSED
Cross-Reference Integrity          → PASSED
CLI Commands                       → PASSED
  list                              → OK
  info                              → OK
  validate                          → OK

Pipeline state updated: Gate 3 → PASSED
Next: Run `/devkit-contrib/review CONTRIB-042`
```

### Failure
```
❌ TESTS FAILED: CONTRIB-042
────────────────────────────────────
Dry-run Install (4 targets)        → FAILED
  opencode                          → ERROR: Missing command template
  agents-md                         → OK
Manifest Validation                → PASSED
Cross-Reference Integrity          → FAILED
  ❌ Plugin references non-existent skill 'missing-skill'

Pipeline state: Gate 3 → BLOCKED
Fix errors above, then re-run `/devkit-contrib/test CONTRIB-042`
```

## Integration Test Scenarios

### Scenario 1: Plugin with Skills + Agents
```bash
# Test plugin installation
/devkit-contrib/test CONTRIB-042 --type plugin --full

# Verifies:
# - plugin.json structure
# - All skills install correctly
# - All agents install correctly
# - Commands install to .opencode/commands/
# - MCP config merges correctly
```

### Scenario 2: Standalone Skill
```bash
# Test skill installation
/devkit-contrib/test CONTRIB-042 --type skill

# Verifies:
# - SKILL.md frontmatter valid
# - Installs to .claude/skills/, .opencode/skills/, etc.
# - Triggers work for routing
```

### Scenario 3: MCP Server
```bash
# Test MCP installation
/devkit-contrib/test CONTRIB-042 --type mcp

# Verifies:
# - mcp.json valid
# - Command/args/env interpolated correctly
# - Capabilities declared properly
# - Works with opencode.json MCP config
```

## Test Artifacts

Generated in `.devkit-contrib/tests/`:
```
.devkit-contrib/tests/
├── CONTRIB-042/
│   ├── dry-run/
│   │   ├── claude/
│   │   ├── copilot/
│   │   ├── opencode/
│   │   └── agents-md/
│   ├── manifests/
│   │   ├── claude-skills.json
│   │   ├── opencode-commands.json
│   │   └── mcp-config.json
│   ├── junit-results.xml
│   └── test-report.json
```

## Integration

- **Prerequisite**: Gate 2 (Validation) must be PASSED
- **Next Gate**: `contrib-reviewer` agent — Run `/devkit-contrib/review CONTRIB-042`
- **Outputs**: Test reports to `.devkit-contrib/tests/`
- **Updates**: Pipeline state in `.devkit-contrib/pipeline-state-{CONTRIB}.json`

## Configuration

```json
{
  "frameworks": {
    "typescript": ["vitest"],
    "cli": ["bats", "shellcheck"]
  },
  "outputDir": "tests/contrib",
  "includeIntegrationTests": true,
  "includeContractTests": false,
  "dryRunSupported": true,
  "targets": ["claude", "copilot", "opencode", "agents-md"],
  "ciOutputFormat": "junit"
}
```