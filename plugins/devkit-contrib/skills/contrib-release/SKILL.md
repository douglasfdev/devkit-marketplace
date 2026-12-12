---
name: contrib-release
displayName: Contribution Release Management
description: Manages versioning, changelog generation, release preparation, and publish coordination for marketplace contributions.
version: 1.0.0
type: skill
tags:
  - release
  - versioning
  - changelog
  - semver
  - publish
  - marketplace
  - automation
triggers:
  - "release contribution"
  - "prepare release"
  - "version bump"
  - "changelog"
  - "publish"
  - "release notes"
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

# Contribution Release Management Skill

## Purpose
Handles the release process for marketplace contributions: version bumping, changelog generation, release note preparation, and coordination with maintainers for publishing.

## Pipeline Gate
**Gate 5: Release** — Runs after review approval. Prepares contribution for publication.

## Release Workflow

### 1. Version Determination
Analyzes changes since last release to determine semver bump:

| Change Type | Version Bump | Example |
|-------------|--------------|---------|
| Breaking changes | MAJOR (x.0.0) | Schema changes, removed fields, API changes |
| New features | MINOR (x.y.0) | New skills, agents, commands, templates |
| Bug fixes | PATCH (x.y.z) | Validation fixes, template corrections, typos |
| Documentation only | PATCH (x.y.z) | README updates, comment improvements |

### 2. Changelog Generation
Generates `CHANGELOG.md` following [Keep a Changelog](https://keepachangelog.com/) format:

```markdown
# Changelog

## [1.2.0] - 2026-12-12
### Added
- New skill: `graphql-resolver` for GraphQL code generation
- Support for AsyncAPI 3.0 in spec-authoring

### Changed
- Improved validation error messages in contrib-validation
- Updated plugin.json schema to v1.2

### Fixed
- Fixed dry-run install for copilot target
- Corrected MCP env variable interpolation

### Security
- Updated dependencies to address CVE-2026-xxxx
```

### 3. Release Checklist Verification
Before allowing release, verifies:

| Check | Description | Required |
|-------|-------------|----------|
| `tests-pass` | All tests passing (Gate 3) | ✅ Yes |
| `review-approved` | Review approved (Gate 4) | ✅ Yes |
| `docs-updated` | Documentation reflects changes | ✅ Yes |
| `registry-synced` | registry.json updated | ✅ Yes |
| `changelog-generated` | CHANGELOG.md created/updated | ✅ Yes |
| `version-bumped` | package.json/plugin.json version updated | ✅ Yes |
| `license-valid` | All files have MIT license | ✅ Yes |

### 4. Release Artifacts
Creates in `.devkit-contrib/release/`:
```
.devkit-contrib/release/
├── CONTRIB-042/
│   ├── version.json           # New version info
│   ├── changelog.md           # Generated changelog
│   ├── release-notes.md       # GitHub release notes
│   ├── checklist.json         # Completed checklist
│   └── tag-name.txt           # Git tag name (e.g., "contrib-my-skill-v1.2.0")
```

## Versioning Strategy

### For Plugins
- Version in `plugin.json` (e.g., `"version": "1.2.0"`)
- Git tag: `plugin/<name>-v<version>` (e.g., `plugin/devkit-spec-v1.2.0`)

### For Standalone Skills/Agents/MCPs
- Version in frontmatter/manifest (e.g., `version: 1.2.0`)
- Git tag: `<type>/<name>-v<version>` (e.g., `skill/spec-first-v1.2.0`)

### For Marketplace Core (CLI, Registry, etc.)
- Version in root `package.json`
- Git tag: `marketplace-v<version>` (e.g., `marketplace-v1.2.0`)

## Invocation

```
/devkit-contrib/release CONTRIB-042 [--version <major|minor|patch|x.y.z>] [--dry-run]
```

| Option | Description |
|--------|-------------|
| `--version` | Explicit version bump (default: auto-detect) |
| `--dry-run` | Show what would be done without changes |
| `--skip-checks` | Skip release checklist (maintainer only) |
| `--pre-release` | Mark as pre-release (alpha/beta/rc) |

## Release Notes Template

```markdown
# Release: {{contributionName}} v{{newVersion}}

## Summary
{{summary}}

## Changes
{{changelog}}

## Installation
\`\`\`bash
# For OpenCode
npx github:douglasfdev/devkit-marketplace install {{type}}:{{name}} --target=opencode --dest=.

# For Claude Code
npx github:douglasfdev/devkit-marketplace install {{type}}:{{name}} --target=claude --dest=.
\`\`\`

## Breaking Changes
{{breakingChanges}}

## Migration Guide
{{migrationGuide}}

## Contributors
{{contributors}}
```

## Integration with Maintainers

### Auto-Approval Threshold
If all checklist items pass AND no breaking changes → auto-approve for maintainer merge.

### Maintainer Review Required
- Breaking changes (MAJOR version)
- New plugin types or schema changes
- Security-related changes
- First-time contributor

## Git Workflow

### Trunk-Based Development (Default)
```
main
  │
  ├── feat/my-skill (feature branch)
  │     │
  │     └── PR → review → merge (squash)
  │
  └── release/contrib-my-skill-v1.2.0 (release tag)
```

### Release Process
1. Feature branch created from `main`
2. Contribution developed with pipeline gates
3. PR opened → review → approval
4. `/devkit-contrib/release` prepares release artifacts
5. Maintainer merges PR (squash)
6. Maintainer pushes release tag
7. CI publishes to GitHub Releases

## Integration

- **Prerequisite**: Gate 4 (Review) must be PASSED
- **Next Gate**: Orchestrator `/devkit-contrib/publish` — Final publication
- **Consults**: `contrib-maintainer` agent for release process guidance
- **Outputs**: Release artifacts to `.devkit-contrib/release/`
- **Updates**: Pipeline state in `.devkit-contrib/pipeline-state-{CONTRIB}.json`

## Configuration

```json
{
  "versioningStrategy": "semver",
  "changelogFormat": "keepachangelog",
  "autoTag": true,
  "publishTargets": ["github", "npm"],
  "requireApproval": true,
  "tagPrefix": {
    "plugin": "plugin/",
    "skill": "skill/",
    "agent": "agent/",
    "mcp": "mcp/",
    "marketplace": "marketplace-"
  },
  "branchStrategy": "trunk-based",
  "mergeStrategy": "squash"
}
```