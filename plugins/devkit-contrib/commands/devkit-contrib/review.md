---
description: Request detailed review and approval for a contribution
---

# /devkit-contrib/review — Review Contribution

## Usage

```bash
/devkit-contrib/review <CONTRIB-ID> [options]
```

## Arguments

| Argument | Description | Required |
|----------|-------------|----------|
| `CONTRIB-ID` | Contribution ID (e.g., `CONTRIB-042`) | Yes |

## Options

| Option | Description | Default |
|--------|-------------|---------|
| `--reviewers, -r` | Comma-separated reviewer handles | `@maintainer` |
| `--detailed` | Request line-by-line detailed review | `false` |
| `--focus` | Focus areas: `structure,manifests,tests,docs,compat,security` | All |
| `--auto-approve` | Allow auto-approval if criteria met | `true` |

## Review Process

### Phase 1: Automated Pre-check
Runs automatically before human review:
- Structure validation
- Manifest completeness
- Test results (Gate 3)
- Security scan
- Compatibility check

### Phase 2: Detailed Review (contrib-reviewer agent)
Performs structured review against 6 criteria:
1. **Structure & Organization** (20%)
2. **Manifest Completeness** (20%)
3. **Test Coverage** (20%)
4. **Documentation Quality** (15%)
5. **Compatibility** (15%)
6. **Security** (10%)

### Phase 3: Decision
| Outcome | Condition |
|---------|-----------|
| **APPROVE** | All criteria ≥ 90%, no critical issues |
| **CONDITIONAL** | Major issues found, fix required |
| **REQUEST CHANGES** | Critical issues or score < 70% |
| **AUTO-APPROVE** | All ✅ + no breaking changes + trusted contributor |

## Examples

### Standard Review
```bash
/devkit-contrib/review CONTRIB-042
```

### Request Specific Reviewers
```bash
/devkit-contrib/review CONTRIB-042 --reviewers @maintainer,@security-lead
```

### Detailed Line-by-Line Review
```bash
/devkit-contrib/review CONTRIB-042 --detailed
```

### Focus on Security & Compatibility
```bash
/devkit-contrib/review CONTRIB-042 --focus security,compatibility
```

### Disable Auto-Approve
```bash
/devkit-contrib/review CONTRIB-042 --auto-approve false
```

## Pipeline Gate

**Gate 4: Review** — Must pass after Gate 3 (Testing).

### Prerequisites
- Gate 3 (Testing) must be `PASSED`

### On Approval
- Pipeline state updated: Gate 4 → `PASSED`
- Reviewer recorded in pipeline state
- Next: Run `/devkit-contrib/release CONTRIB-042`

### On Conditional/Changes Requested
- Pipeline state: Gate 4 → `BLOCKED`
- Specific fixes listed
- Re-run review after fixes

## Output

### Approved
```
✅ REVIEW APPROVED: CONTRIB-042
────────────────────────────────────
Reviewer: @contrib-reviewer
Date: 2026-12-12
Score: 94/100

Criteria Scores:
  Structure & Organization:     95/100
  Manifest Completeness:        100/100
  Test Coverage:                90/100
  Documentation Quality:        85/100  (minor: add examples)
  Compatibility:                100/100
  Security:                     100/100

Decision: APPROVE
Pipeline state updated: Gate 4 → PASSED
Next: Run `/devkit-contrib/release CONTRIB-042`
```

### Conditional
```
⚠️  CONDITIONAL APPROVAL: CONTRIB-042
────────────────────────────────────
Reviewer: @contrib-reviewer
Date: 2026-12-12
Score: 82/100

🔴 Critical (Must Fix): None

🟡 Major (Should Fix):
  1. Missing invocation examples in SKILL.md (Documentation: 70/100)
  2. Triggers incomplete: missing 'graphql', 'resolver' (Manifests: 85/100)

🟢 Minor (Nice to Have):
  3. Add template README

Decision: CONDITIONAL — Fix major items, then re-run review
Pipeline state: Gate 4 → BLOCKED
```

### Request Changes
```
❌ CHANGES REQUESTED: CONTRIB-042
────────────────────────────────────
Reviewer: @contrib-reviewer
Date: 2026-12-12
Score: 65/100

🔴 Critical (Must Fix):
  1. Security: Hardcoded API key in template (Security: 0/100)
  2. Structure: Missing SKILL.md manifest (Structure: 0/100)

🟡 Major:
  3. Tests fail for opencode target
  4. Registry.json not synchronized

Decision: REQUEST CHANGES — Fix critical issues, then re-run review
Pipeline state: Gate 4 → BLOCKED
```

## Auto-Approval Rules

Auto-approve triggers when ALL true:
- ✅ All automated checks pass
- ✅ No breaking changes (no MAJOR version bump)
- ✅ Author has ≥3 previously approved contributions
- ✅ Score ≥ 95%

## Integration

- **Invokes**: `contrib-reviewer` agent
- **Prerequisite**: Gates 1-3 PASSED
- **Next**: `/devkit-contrib/release CONTRIB-042` (after approval)
- **Consults**: `git-context` MCP for contributor history