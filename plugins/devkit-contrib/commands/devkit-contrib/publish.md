---
description: Final gate - publish contribution after all pipeline gates pass
---

# /devkit-contrib/publish — Publish Contribution

## Usage

```bash
/devkit-contrib/publish <CONTRIB-ID> [options]
```

## Arguments

| Argument | Description | Required |
|----------|-------------|----------|
| `CONTRIB-ID` | Contribution ID (e.g., `CONTRIB-042`) | Yes |

## Options

| Option | Description | Default |
|--------|-------------|---------|
| `--force` | Bypass gate checks (maintainer only) | `false` |
| `--dry-run` | Show publish steps without executing | `false` |

## Pipeline Gate

**FINAL GATE: Publish** — Only executes if **ALL 5 previous gates PASSED**.

### Required Gates (All Must Be PASSED)

| Gate | Command | Status Required |
|------|---------|-----------------|
| 1. Author | `/devkit-contrib/create` | ✅ PASSED |
| 2. Validate | `/devkit-contrib/validate` | ✅ PASSED |
| 3. Test | `/devkit-contrib/test` | ✅ PASSED |
| 4. Review | `/devkit-contrib/review` | ✅ PASSED |
| 5. Release | `/devkit-contrib/release` | ✅ PASSED |

## Behavior

### If All Gates PASSED
1. Reads pipeline state from `.devkit-contrib/pipeline-state-CONTRIB-XXX.json`
2. Verifies all 5 gates have `status: "passed"`
3. Guides user through final publish steps:
   - Merge PR (squash)
   - Push release tag
   - GitHub Release created via CI
   - Registry already synced (done in release gate)

### If Any Gate Missing
**BLOCKS** and tells exactly what to run:
```
❌ PUBLISH BLOCKED: CONTRIB-042
────────────────────────────────────
Gate 1 (Author):     ✅ PASSED
Gate 2 (Validate):   ✅ PASSED
Gate 3 (Test):       ✅ PASSED
Gate 4 (Review):     ❌ PENDING  → Run `/devkit-contrib/review CONTRIB-042`
Gate 5 (Release):    ❌ PENDING  → Run `/devkit-contrib/release CONTRIB-042`

Cannot publish until all gates pass.
```

## Examples

### Standard Publish
```bash
/devkit-contrib/publish CONTRIB-042
```

### Dry Run (Preview Steps)
```bash
/devkit-contrib/publish CONTRIB-042 --dry-run
```

### Force Publish (Maintainer Emergency)
```bash
/devkit-contrib/publish CONTRIB-042 --force
```

## Publish Steps (Guided)

After gate verification, the command outputs:

```
✅ ALL GATES PASSED: CONTRIB-042
────────────────────────────────────
Ready to publish: skill/graphql-resolver v1.2.0

Next Steps (execute in order):

1️⃣  MERGE PR (squash)
    gh pr merge --squash --delete-branch

2️⃣  PUSH RELEASE TAG
    git tag skill/graphql-resolver-v1.2.0
    git push origin skill/graphql-resolver-v1.2.0

3️⃣  GITHUB RELEASE
    Created automatically by CI on tag push
    (or manually: gh release create skill/graphql-resolver-v1.2.0 --notes-file .devkit-contrib/release/CONTRIB-042/release-notes.md)

4️⃣  VERIFY INSTALLATION
    npx github:douglasfdev/devkit-marketplace install skill:graphql-resolver --target=opencode --dest=.
```

## Registry Synchronization

Registry sync happens in **Gate 5 (Release)**, not here. By publish time, `registry.json` should already include the contribution.

Verify:
```bash
npx github:douglasfdev/devkit-marketplace list --type skill | grep graphql-resolver
```

## Installation Verification

After GitHub Release is live, users can install:
```bash
# OpenCode
npx github:douglasfdev/devkit-marketplace install skill:graphql-resolver --target=opencode --dest=.

# Claude Code
npx github:douglasfdev/devkit-marketplace install skill:graphql-resolver --target=claude --dest=.

# GitHub Copilot
npx github:douglasfdev/devkit-marketplace install skill:graphql-resolver --target=copilot --dest=.

# AGENTS.md
npx github:douglasfdev/devkit-marketplace install skill:graphql-resolver --target=agents-md --dest=.
```

## Post-Publish

- Contribution appears in `npx github:douglasfdev/devkit-marketplace list`
- Available for installation by all users
- Listed in marketplace documentation
- Contributor credited in release notes

## Pipeline State

Final pipeline state after publish:
```json
{
  "contribId": "CONTRIB-042",
  "name": "graphql-resolver",
  "type": "skill",
  "version": "1.2.0",
  "gates": {
    "author": { "status": "passed", "at": "2026-12-12T10:00:00Z" },
    "validate": { "status": "passed", "at": "2026-12-12T10:15:00Z" },
    "test": { "status": "passed", "at": "2026-12-12T10:30:00Z" },
    "review": { "status": "passed", "at": "2026-12-12T11:00:00Z", "approvedBy": "@reviewer" },
    "release": { "status": "passed", "at": "2026-12-12T11:30:00Z", "version": "1.2.0" }
  },
  "publishedAt": "2026-12-12T12:00:00Z",
  "tag": "skill/graphql-resolver-v1.2.0",
  "commit": "abc1234"
}
```

## Integration

- **Final gate** in contribution pipeline
- **Prerequisite**: ALL Gates 1-5 PASSED
- **No next gate** — this is the end
- **Guides** through git/gh commands for actual publication