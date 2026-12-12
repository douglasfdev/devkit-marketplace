---
description: Get maintainer guidance on release processes, merge strategies, governance, and contribution policies
---

# /devkit-contrib/maintainer — Maintainer Guidance

## Usage

```bash
/devkit-contrib/maintainer <question> [options]
/devkit-contrib/maintainer --topic <topic>
```

## Arguments

| Argument | Description | Required |
|----------|-------------|----------|
| `question` | Natural language question for maintainer | Yes* |
| `--topic` | Pre-defined topic (see below) | Yes* |

*Either `question` or `--topic` required.

## Topics

| Topic | Description |
|-------|-------------|
| `release-process` | Complete release workflow |
| `merge-strategy` | Squash merge, branch policies |
| `versioning` | Semver, tag formats, breaking changes |
| `governance` | Decision making, ADR process |
| `onboarding` | New contributor guide |
| `security` | Vulnerability response, disclosure |
| `ci-cd` | Pipeline checks, release automation |
| `branch-protection` | Required checks, rules |

## Examples

### Ask a Question
```bash
/devkit-contrib/maintainer "How do I handle a breaking change in a skill?"
/devkit-contrib/maintainer "What's the release process for a new plugin?"
/devkit-contrib/maintainer "Can I merge without review if tests pass?"
```

### Use Pre-defined Topic
```bash
/devkit-contrib/maintainer --topic release-process
/devkit-contrib/maintainer --topic merge-strategy
/devkit-contrib/maintainer --topic versioning
/devkit-contrib/maintainer --topic governance
/devkit-contrib/maintainer --topic onboarding
/devkit-contrib/maintainer --topic security
/devkit-contrib/maintainer --topic ci-cd
```

## Common Questions & Answers

### Release Process
> **Q: What's the complete release process for a new plugin?**
>
> **A:** 
> 1. Contributor runs full pipeline: `create` → `validate` → `test` → `review` → `release`
> 2. Maintainer verifies release checklist (7 items)
> 3. Maintainer merges PR with **squash**
> 4. Maintainer pushes tag: `git tag plugin/<name>-v<version> && git push origin plugin/<name>-v<version>`
> 5. CI creates GitHub Release automatically
> 6. Verify installation works: `npx github:douglasfdev/devkit-marketplace install plugin:<name> --target=opencode --dest=.`

### Merge Strategy
> **Q: What merge strategy should I use?**
>
> **A:** **Squash merge only.** 
> - Branch protection enforces linear history
> - No merge commits, no rebase
> - PR title becomes commit message (use Conventional Commits: `feat:`, `fix:`, `docs:`)
> - Delete branch after merge
> - Command: `gh pr merge --squash --delete-branch`

### Versioning
> **Q: When do I bump MAJOR vs MINOR vs PATCH?**
>
> **A:**
> - **MAJOR** (x.0.0): Breaking changes — schema changes, removed fields, API changes, plugin structure changes
> - **MINOR** (x.y.0): New features — new skills, agents, commands, templates, capabilities
> - **PATCH** (x.y.z): Bug fixes — validation fixes, template corrections, typos, dependency updates
> - **Docs only**: PATCH (update README, CHANGELOG, comments)

### Breaking Changes
> **Q: How to handle a breaking change in a skill?**
>
> **A:**
> 1. Document breaking change in CHANGELOG under `### Breaking Changes`
> 2. Provide migration guide in release notes
> 3. Bump MAJOR version (e.g., 1.2.0 → 2.0.0)
> 4. Require maintainer review (auto-approval disabled for breaking changes)
> 5. Consider deprecation window (90 days) for smoother migration
> 6. Update all dependent plugins' version constraints

### Governance
> **Q: How are technical decisions made?**
>
> **A:**
> 1. **Proposal**: Open GitHub Discussion with `governance` label
> 2. **Discussion**: 7 days minimum for community input
> 3. **Consensus**: Maintainers seek rough consensus
> 4. **Decision**: Documented in ADR (using `adr-management` skill)
> 5. **Implementation**: Tracked as issue with `governance` label
> 
> **Decision Categories:**
> - Technical Standards → Maintainers + Contributors (RFC → Consensus → ADR)
> - Release Schedule → Maintainers (Monthly + patches)
> - Breaking Changes → Maintainers + Affected Parties (Migration plan required)
> - New Plugin Types → Maintainers + Architecture Review (ADR + Prototype)

### Onboarding
> **Q: How should a new contributor start?**
>
> **A:**
> 1. Read `CONTRIBUTING.md`
> 2. Install devkit-contrib: `npx github:douglasfdev/devkit-marketplace install plugin:devkit-contrib --target=opencode --dest=.`
> 3. Run `/devkit-contrib/create` for scaffold
> 4. Follow all 6 pipeline gates
> 5. Submit PR with clear description
> 6. Respond to review feedback
> 7. Celebrate merge! 🎉

### Security
> **Q: What's the security vulnerability response process?**
>
> **A:**
> - **Private reporting**: `security@douglasfdev.com` or GitHub Security Advisory
> - **Response SLA**: 24h acknowledgment
> - **Fix Timeline**: Critical 48h, High 1 week, Medium 2 weeks, Low 1 month
> - **Process**: Private fork → Fix → Coordinated release → Security advisory

### CI/CD
> **Q: What checks are required for PRs?**
>
> **A:** All must pass:
> - `validate` — Registry + manifest validation
> - `build` — TypeScript compiles
> - `test` — Vitest unit + integration
> - `lint` — ESLint + Prettier
> - `security` — npm audit / Trivy (no critical/high)

## Maintainer Quick Reference

### Daily
- [ ] Check PR queue
- [ ] Monitor CI status
- [ ] Respond to security alerts

### Weekly
- [ ] Review Dependabot PRs
- [ ] Triage new issues
- [ ] Check release candidates

### Monthly
- [ ] Cut release (if changes accumulated)
- [ ] Update roadmap
- [ ] Contributor recognition

### Quarterly
- [ ] Governance review
- [ ] Technical debt assessment
- [ ] Roadmap planning

## Integration

- **Invokes**: `contrib-maintainer` agent
- **No pipeline gate** — informational only
- **Uses**: `git-context` MCP for project history
- **Outputs**: Authoritative guidance on project policies