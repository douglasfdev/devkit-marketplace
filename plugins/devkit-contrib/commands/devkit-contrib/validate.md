---
description: Validate a contribution against marketplace standards
---

# /devkit-contrib/validate — Validate Contribution

## Usage

```bash
/devkit-contrib/validate <CONTRIB-ID> [options]
```

## Arguments

| Argument | Description | Required |
|----------|-------------|----------|
| `CONTRIB-ID` | Contribution ID (e.g., `CONTRIB-042`) | Yes |

## Options

| Option | Description | Default |
|--------|-------------|---------|
| `--ruleset, -r` | Comma-separated rulesets to run | `all` |
| `--fix` | Auto-fix minor issues (formatting, version) | `false` |
| `--strict` | Treat warnings as errors | `false` |
| `--json` | Output machine-readable JSON | `false` |
| `--output, -o` | Output file for report | — |

## Rulesets

| Ruleset | Description | Checks |
|---------|-------------|--------|
| `marketplace-structure` | Directory structure & file organization | 6 checks |
| `manifest-completeness` | Required fields in manifests | 8 checks |
| `cross-reference` | References between components | 6 checks |
| `license-check` | License compliance | 3 checks |
| `all` | Run all rulesets | 23 checks |

## Examples

### Validate All Rulesets
```bash
/devkit-contrib/validate CONTRIB-042
```

### Validate Specific Rulesets
```bash
/devkit-contrib/validate CONTRIB-042 --ruleset marketplace-structure,manifest-completeness
```

### Strict Mode (Warnings = Errors)
```bash
/devkit-contrib/validate CONTRIB-042 --strict
```

### Auto-Fix Minor Issues
```bash
/devkit-contrib/validate CONTRIB-042 --fix
```

### JSON Output for CI
```bash
/devkit-contrib/validate CONTRIB-042 --json --output validation-report.json
```

## Pipeline Gate

**Gate 2: Validation** — Must pass after Gate 1 (Authoring).

### Prerequisites
- Gate 1 (Authoring) must be `PASSED`

### On Success
- Pipeline state updated: Gate 2 → `PASSED`
- Next: Run `/devkit-contrib/test CONTRIB-042`

### On Failure
- Pipeline state: Gate 2 → `BLOCKED`
- Fix errors, then re-run validation

## Output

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

Validation checks `registry.json` for:
- All skills in plugin.json → exist in `registry.skills`
- All agents in plugin.json → exist in `registry.agents`
- All MCPs in plugin.json → exist in `registry.mcps`
- Plugin itself → exists in `registry.plugins`
- No orphaned entries

## Configuration

Configured in `plugin.json` under `contrib-validation`:
```json
{
  "rulesets": ["marketplace-structure", "manifest-completeness", "cross-reference", "license-check"],
  "failOnWarnings": true,
  "customRules": "./rules/*.yaml",
  "registrySync": true
}
```