---
description: Run integration tests and dry-run installations for a contribution
---

# /devkit-contrib/test — Test Contribution

## Usage

```bash
/devkit-contrib/test <CONTRIB-ID> [options]
```

## Arguments

| Argument | Description | Required |
|----------|-------------|----------|
| `CONTRIB-ID` | Contribution ID (e.g., `CONTRIB-042`) | Yes |

## Options

| Option | Description | Default |
|--------|-------------|---------|
| `--target, -t` | Comma-separated targets to test | `all` (claude,copilot,opencode,agents-md) |
| `--full` | Run full test suite (compatibility + CLI) | `false` |
| `--dry-run-only` | Only run CLI dry-run install tests | `false` |
| `--ci` | CI mode with JUnit XML output | `false` |
| `--output, -o` | Output directory for test artifacts | `.devkit-contrib/tests/` |

## Test Types

| Test | Description | Runs By Default |
|------|-------------|-----------------|
| **Dry-Run Install** | `install --dry-run` for each target | ✅ Yes |
| **Manifest Validation** | Generated manifests match schemas | ✅ Yes |
| **Cross-Reference** | Internal references resolve | ✅ Yes |
| **CLI Commands** | `list`, `info`, `validate`, `install` | ❌ (with `--full`) |
| **Provider Compatibility** | Simulated install per provider | ❌ (with `--full`) |

## Examples

### Quick Test (Default)
```bash
/devkit-contrib/test CONTRIB-042
```

### Full Test Suite
```bash
/devkit-contrib/test CONTRIB-042 --full
```

### Test Specific Targets
```bash
/devkit-contrib/test CONTRIB-042 --target opencode,claude
```

### Dry-Run Only
```bash
/devkit-contrib/test CONTRIB-042 --dry-run-only
```

### CI Mode
```bash
/devkit-contrib/test CONTRIB-042 --ci --output test-results/
```

## Pipeline Gate

**Gate 3: Testing** — Must pass after Gate 2 (Validation).

### Prerequisites
- Gate 2 (Validation) must be `PASSED`

### On Success
- Pipeline state updated: Gate 3 → `PASSED`
- Next: Run `/devkit-contrib/review CONTRIB-042`

### On Failure
- Pipeline state: Gate 3 → `BLOCKED`
- Fix errors, then re-run tests

## Output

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

## Test Artifacts

Generated in `.devkit-contrib/tests/CONTRIB-XXX/`:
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

## Configuration

Configured in `plugin.json` under `contrib-testing`:
```json
{
  "frameworks": {
    "typescript": ["vitest"],
    "cli": ["bats", "shellcheck"]
  },
  "outputDir": "tests/contrib",
  "includeIntegrationTests": true,
  "dryRunSupported": true,
  "targets": ["claude", "copilot", "opencode", "agents-md"],
  "ciOutputFormat": "junit"
}
```