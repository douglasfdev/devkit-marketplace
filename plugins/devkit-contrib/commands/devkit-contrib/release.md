---
description: Prepare release for a contribution (version bump, changelog, release notes)
---

# /devkit-contrib/release — Prepare Release

## Usage

```bash
/devkit-contrib/release <CONTRIB-ID> [options]
```

## Arguments

| Argument | Description | Required |
|----------|-------------|----------|
| `CONTRIB-ID` | Contribution ID (e.g., `CONTRIB-042`) | Yes |

## Options

| Option | Description | Default |
|--------|-------------|---------|
| `--version, -v` | Version bump: `major`, `minor`, `patch`, or explicit `x.y.z` | Auto-detect |
| `--dry-run` | Show what would be done without changes | `false` |
| `--skip-checks` | Skip release checklist (maintainer only) | `false` |
| `--pre-release` | Mark as pre-release (alpha/beta/rc) | `false` |
| `--pre-label` | Pre-release label | `rc` |

## Version Detection

Auto-detects version bump from changes since last release:

| Change Type | Bump | Example |
|-------------|------|---------|
| Breaking changes | MAJOR | Schema changes, removed fields |
| New features | MINOR | New skills, agents, commands |
| Bug fixes | PATCH | Validation fixes, typos |
| Docs only | PATCH | README updates |

## Release Checklist (Verified Before Release)

| Check | Description | Required |
|-------|-------------|----------|
| `tests-pass` | All tests passing (Gate 3) | ✅ Yes |
| `review-approved` | Review approved (Gate 4) | ✅ Yes |
| `docs-updated` | Documentation reflects changes | ✅ Yes |
| `registry-synced` | registry.json updated | ✅ Yes |
| `changelog-generated` | CHANGELOG.md created/updated | ✅ Yes |
| `version-bumped` | Manifest version updated | ✅ Yes |
| `license-valid` | All files have MIT license | ✅ Yes |

## Examples

### Auto-Detect Version
```bash
/devkit-contrib/release CONTRIB-042
```

### Explicit Version Bump
```bash
/devkit-contrib/release CONTRIB-042 --version minor
/devkit-contrib/release CONTRIB-042 --version 1.3.0
```

### Major Release (Breaking Changes)
```bash
/devkit-contrib/release CONTRIB-042 --version major
```

### Pre-Release (Beta)
```bash
/devkit-contrib/release CONTRIB-042 --pre-release --pre-label beta
```

### Dry Run
```bash
/devkit-contrib/release CONTRIB-042 --dry-run
```

## Output Artifacts

Created in `.devkit-contrib/release/CONTRIB-XXX/`:
```
.devkit-contrib/release/
└── CONTRIB-042/
    ├── version.json          # { "current": "1.1.0", "new": "1.2.0", "bump": "minor" }
    ├── changelog.md          # Generated Keep a Changelog entry
    ├── release-notes.md      # GitHub release notes
    ├── checklist.json        # Completed checklist with timestamps
    └── tag-name.txt          # e.g., "skill/graphql-resolver-v1.2.0"
```

## Pipeline Gate

**Gate 5: Release** — Must pass after Gate 4 (Review).

### Prerequisites
- Gate 4 (Review) must be `PASSED`

### On Success
- Pipeline state updated: Gate 5 → `PASSED`
- Version bumped in manifest(s)
- CHANGELOG.md updated
- Release artifacts generated
- Next: Run `/devkit-contrib/publish CONTRIB-042`

### On Failure
- Pipeline state: Gate 5 → `BLOCKED`
- Checklist items listed
- Fix issues, then re-run release

## Output

### Success
```
✅ RELEASE PREPARED: CONTRIB-042
────────────────────────────────────
Contribution: skill/graphql-resolver
Current Version: 1.1.0
New Version: 1.2.0
Bump Type: minor

Checklist:
  ✅ tests-pass           (2026-12-12T10:30:00Z)
  ✅ review-approved      (2026-12-12T11:00:00Z)
  ✅ docs-updated         (2026-12-12T11:15:00Z)
  ✅ registry-synced      (2026-12-12T11:20:00Z)
  ✅ changelog-generated  (2026-12-12T11:25:00Z)
  ✅ version-bumped       (2026-12-12T11:25:00Z)
  ✅ license-valid        (2026-12-12T11:25:00Z)

Artifacts:
  📄 .devkit-contrib/release/CONTRIB-042/changelog.md
  📄 .devkit-contrib/release/CONTRIB-042/release-notes.md
  🏷️  Tag: skill/graphql-resolver-v1.2.0

Pipeline state updated: Gate 5 → PASSED
Next: Run `/devkit-contrib/publish CONTRIB-042`
```

### Dry Run
```
🔍 DRY RUN: CONTRIB-042
────────────────────────────────────
Would bump: 1.1.0 → 1.2.0 (minor)
Would update: plugins/my-toolkit/skills/graphql-resolver/SKILL.md
Would update: CHANGELOG.md
Would create tag: skill/graphql-resolver-v1.2.0
Checklist: All 7 items would pass

Run without --dry-run to execute.
```

### Checklist Failure
```
❌ RELEASE BLOCKED: CONTRIB-042
────────────────────────────────────
Checklist:
  ✅ tests-pass
  ✅ review-approved
  ❌ docs-updated          → README.md not updated for new feature
  ❌ registry-synced       → registry.json missing new skill entry
  ✅ changelog-generated
  ❌ version-bumped        → Blocked by registry sync
  ✅ license-valid

Fix failing items, then re-run `/devkit-contrib/release CONTRIB-042`
```

## Tag Format

| Component Type | Tag Format |
|----------------|------------|
| Plugin | `plugin/<name>-v<version>` |
| Skill (standalone) | `skill/<name>-v<version>` |
| Agent (standalone) | `agent/<name>-v<version>` |
| MCP | `mcp/<name>-v<version>` |

## Changelog Format

Follows [Keep a Changelog](https://keepachangelog.com/):
```markdown
## [1.2.0] - 2026-12-12
### Added
- New skill: graphql-resolver for GraphQL code generation

### Changed
- Improved validation error messages

### Fixed
- Fixed dry-run install for copilot target
```

## Integration

- **Prerequisite**: Gate 4 (Review) PASSED
- **Next**: `/devkit-contrib/publish CONTRIB-042` (final gate)
- **Consults**: `contrib-maintainer` agent for release process guidance
- **Updates**: Manifest versions, CHANGELOG.md, pipeline state