# Devkit-Marketplace
![Marketplace](assets/Hub%20Neon%20do%20DevKit%20Marketplace.png)
> **Provider-agnostic marketplace** for AI skills, agents, plugins, and MCP servers. Works with Claude Code, GitHub Copilot, OpenCode, Cursor, Windsurf, Codex CLI, and any tool that reads `AGENTS.md`.

## 🎯 Philosophy

- **Single Source of Truth**: All catalog, plugins, agents, skills, and MCP definitions live in this repository
- **100% Agnostic Core**: Source files (`SKILL.md`, `AGENT.md`, `plugin.json`, `mcp.json`, `registry.json`) contain **no vendor-specific syntax, paths, or tool names** — only intent-oriented language
- **No Conceptual Coupling**: Supports multiple independent domains organized in clear folders (`plugins/`, `agents/`, `skills/`, `mcps/`)
- **Projection via Adapters**: A lightweight CLI reads `registry.json` and installs/compiles items into the exact format expected by each target provider

## 🌐 Translated Documentation

| Language | Link |
|----------|------|
| [Português (BR)](README.pt-BR.md) | Documentação completa em português |

## 📦 What's Inside

### Plugins (3)
| Name | Description | Skills | Agents | MCPs |
|------|-------------|--------|--------|------|
| `collab-workflow` | End-to-end collaborative development workflow with architecture review, planning, and code auditing | collaborative-planning | architecture-reviewer | git-context |
| `devkit-spec` | Complete Spec-Driven Development toolkit based on OpenSpec principles | spec-authoring, spec-validation, spec-to-code, spec-test-generation, spec-change-impact, trace-docs, adr-management, contract-testing | spec-architect, spec-reviewer, traceability-auditor | git-context |
| `devkit-contrib` | Contributor toolkit for DevKit Marketplace. Complete contribution pipeline: authoring, validation, testing, review, release, and publish for skills, agents, plugins, and MCPs | contrib-orchestrator, contrib-authoring, contrib-validation, contrib-testing, contrib-release | contrib-reviewer, contrib-maintainer | git-context |

> **Note for OpenCode users:** When installing the `devkit-spec` plugin for OpenCode, also install the `pipeline-enforcer` agent to enforce the 9-gate pipeline before `/devkit-spec/apply`:
> ```bash
> npx github:douglasfdev/devkit-marketplace install plugin:devkit-spec --target=opencode --dest=.
> npx github:douglasfdev/devkit-marketplace install agent:pipeline-enforcer --target=opencode --dest=.
> ```
>
> **Note for Contributors:** To contribute to this marketplace, install the `devkit-contrib` plugin which provides the full 6-gate contribution pipeline:
> ```bash
> npx github:douglasfdev/devkit-marketplace install plugin:devkit-contrib --target=opencode --dest=.
> ```

### Agents (8)
| Name | Type | Description | Source |
|------|------|-------------|--------|
| `code-auditor` | Standalone | Comprehensive code auditing: security, performance, maintainability, compliance | `agents/` |
| `architecture-reviewer` | Plugin | Architecture reviews for scalability, maintainability, security, performance | `plugins/collab-workflow` |
| `spec-architect` | Plugin | Specification architectural review, ADR approval, feasibility analysis | `plugins/devkit-spec` |
| `spec-reviewer` | Plugin | Line-by-line specification reviews, checklist validation, workflow management | `plugins/devkit-spec` |
| `traceability-auditor` | Plugin | Traceability compliance auditing, gap analysis, audit readiness | `plugins/devkit-spec` |
| `pipeline-enforcer` | Standalone | Enforces 9-gate SDD pipeline, blocks premature implementation (OpenCode only) | `agents/` |
| `contrib-reviewer` | Plugin | Comprehensive contribution review: structure, manifests, tests, docs, compatibility, security | `plugins/devkit-contrib` |
| `contrib-maintainer` | Plugin | Maintainer guidance: release process, merge strategy, governance, contributor onboarding | `plugins/devkit-contrib` |

### Skills (10)
| Name | Type | Description | Source |
|------|------|-------------|--------|
| `collaborative-planning` | Plugin | Structured collaborative planning sessions with stakeholders | `plugins/collab-workflow` |
| `spec-first` | Standalone | Enforces specification-first development methodology | `skills/` |
| `spec-authoring` | Plugin | Comprehensive specification authoring with templates (OpenAPI, AsyncAPI, JSON Schema, Protobuf) | `plugins/devkit-spec` |
| `spec-validation` | Plugin | Specification validation against structure, completeness, style, security, performance rulesets | `plugins/devkit-spec` |
| `spec-to-code` | Plugin | Type-safe code generation from specs (TypeScript, Python, Go, Rust, Java) | `plugins/devkit-spec` |
| `spec-test-generation` | Plugin | Contract tests, property-based tests, integration tests from specifications | `plugins/devkit-spec` |
| `spec-change-impact` | Plugin | Breaking change detection, consumer impact assessment, migration guides | `plugins/devkit-spec` |
| `trace-docs` | Plugin | Requirements traceability matrix, test coverage mapping, compliance reports | `plugins/devkit-spec` |
| `adr-management` | Plugin | Architecture Decision Record management linked to specifications | `plugins/devkit-spec` |
| `contract-testing` | Plugin | Consumer-driven contract testing with Pact, provider verification | `plugins/devkit-spec` |

### MCPs (1)
| Name | Description |
|------|-------------|
| `git-context` | Provides repository context via Git: history, diffs, blame, contributors, change patterns |

## 🚀 Quick Start

### Run the CLI (no installation needed)
Use `npx` or `bunx` to run directly from GitHub — no `npm install` required:

```bash
# List all items
npx github:douglasfdev/devkit-marketplace list

# Or with bun
bunx github:douglasfdev/devkit-marketplace list
```

### List available items
```bash
# All items
npx github:douglasfdev/devkit-marketplace list

# Filter by type
npx github:douglasfdev/devkit-marketplace list --type skill
npx github:douglasfdev/devkit-marketplace list --type agent
npx github:douglasfdev/devkit-marketplace list --type plugin
npx github:douglasfdev/devkit-marketplace list --type mcp

# Filter by target provider
npx github:douglasfdev/devkit-marketplace list --target opencode
npx github:douglasfdev/devkit-marketplace list --target claude
npx github:douglasfdev/devkit-marketplace list --target copilot
npx github:douglasfdev/devkit-marketplace list --target agents-md

# Filter by tags
npx github:douglasfdev/devkit-marketplace list --tags planning,architecture
```

### Get detailed info
```bash
npx github:douglasfdev/devkit-marketplace info plugin:collab-workflow
npx github:douglasfdev/devkit-marketplace info skill:spec-first
npx github:douglasfdev/devkit-marketplace info agent:code-auditor
npx github:douglasfdev/devkit-marketplace info mcp:git-context
```

### Install for your provider
```bash
# Install a plugin (includes its skills, agents, MCPs)
npx github:douglasfdev/devkit-marketplace install plugin:collab-workflow --target=opencode --dest=/path/to/project

# Install a standalone skill
npx github:douglasfdev/devkit-marketplace install skill:spec-first --target=claude --dest=/path/to/project

# Install an agent
npx github:douglasfdev/devkit-marketplace install agent:code-auditor --target=copilot --dest=/path/to/project

# Install an MCP server
npx github:douglasfdev/devkit-marketplace install mcp:git-context --target=opencode --dest=/path/to/project

# Dry run (see what would happen)
npx github:douglasfdev/devkit-marketplace install plugin:collab-workflow --target=opencode --dry-run

# Use current directory as destination (when already in your project folder)
npx github:douglasfdev/devkit-marketplace install skill:spec-first --target=opencode --dest=.
```

### Supported Targets
| Target | Output Location |
|--------|-----------------|
| `claude` | `.claude/skills/`, `.mcp.json` |
| `copilot` | `.github/copilot-instructions.md`, `.github/agents/*.agent.md` |
| `opencode` | `.opencode/skills/`, `.opencode/agents/`, `.opencode/commands/`, `opencode.json` |
| `cursor` | `.cursor/rules/` (planned) |
| `windsurf` | `.windsurf/rules/` (planned) |
| `codex` | `.codex/` (planned) |
| `agents-md` | `AGENTS.md` (managed section) |

### Using Slash Commands (OpenCode)

After installing a plugin for OpenCode, use slash commands with **`/`** (not `:`):

```bash
# In OpenCode TUI or terminal
/devkit-spec/openapi create "Payment API" --spec SPEC-042
/devkit-spec/plan SPEC-042
/devkit-spec/validate SPEC-042 --ruleset extended,security
/devkit-spec/adr create "Idempotency keys" --spec SPEC-042
/devkit-spec/generate SPEC-042 --lang typescript,python
/devkit-spec/test SPEC-042 --type all
/devkit-spec/contract verify --provider payment-service
/devkit-spec/trace SPEC-042
/devkit-spec/review SPEC-042 --reviewers @architect

# FINAL: executes pipeline only if all 9 gates pass
/devkit-spec/apply SPEC-042

# collab-workflow
/collab-workflow/plan kickoff --topic "Payment Refunds"
/collab-workflow/review architecture --spec SPEC-042
/collab-workflow/audit security --path src/payments
/collab-workflow/context history --path src/payments --since 30d
/collab-workflow/apply plan
```

> **Note:** OpenCode nested commands use `/` as separator (e.g., `/devkit-spec/adr`), not `:`.

#### DevKit Spec Pipeline Gates

The `/devkit-spec/apply` command is the **final gate** — it only executes if all 9 gates pass:

| Gate | Command | Verification |
|------|---------|--------------|
| 1. Spec Authored | `/devkit-spec/openapi` or `/devkit-spec/spec` | Spec exists, `status: approved` |
| 2. Tasks Defined | `/devkit-spec/plan` | Tasks in `.devkit-spec/tasks-{SPEC}.json` |
| 3. Governance | `/devkit-spec/validate` | Rulesets pass (extended, security, performance) |
| 4. ADRs Accepted | `/devkit-spec/adr` | Required ADRs `status: accepted` |
| 5. Code Generated | `/devkit-spec/generate` | Code in `.devkit-spec/generated/`, reviewed |
| 6. Tests Generated | `/devkit-spec/test` | Tests in `.devkit-spec/tests/`, reviewed |
| 7. Contracts Verified | `/devkit-spec/contract` | Pact contracts verified, published |
| 8. Traceability Complete | `/devkit-spec/trace` | RTM done, coverage ≥ 80% |
| 9. Review Approved | `/devkit-spec/review` | `spec-architect` approved |

If any gate is missing, `/devkit-spec/apply SPEC-042` blocks and tells you exactly what to run.

#### Pipeline State

Each spec tracks its pipeline state in `.devkit-spec/pipeline-state-{SPEC}.json`:

```json
{
  "spec": "SPEC-042",
  "gates": {
    "spec-authored": { "status": "passed", "at": "2026-12-12T10:00:00Z" },
    "tasks-defined": { "status": "passed", "at": "2026-12-12T10:15:00Z", "taskCount": 12 },
    "governance": { "status": "passed", "rulesets": ["extended","security"], "at": "2026-12-12T10:30:00Z" },
    "adrs": { "status": "passed", "adrs": ["ADR-012"], "at": "2026-12-12T11:00:00Z" },
    "code-generated": { "status": "passed", "reviewedBy": "@dev1", "at": "2026-12-12T12:00:00Z" },
    "tests-generated": { "status": "passed", "reviewedBy": "@dev1", "at": "2026-12-12T12:30:00Z" },
    "contracts": { "status": "passed", "verified": true, "published": true, "at": "2026-12-12T13:00:00Z" },
    "traceability": { "status": "passed", "coverage": 0.87, "threshold": 0.8, "at": "2026-12-12T13:30:00Z" },
    "review": { "status": "passed", "approvedBy": "@architect", "at": "2026-12-12T14:00:00Z" }
  },
  "appliedAt": "2026-12-12T14:30:00Z",
  "commit": "abc1234"
}
```

#### Staging Area

Generated artifacts wait in `.devkit-spec/` until you approve and run `/devkit-spec/apply`:

```
.devkit-spec/
├── generated/          # Code from /devkit-spec/generate
├── tests/              # Tests from /devkit-spec/test
├── adrs/
│   └── draft-ADR-XXX.md
├── trace/              # Traceability docs
├── tasks-{SPEC}.json   # Task breakdown
├── validation-{SPEC}.json  # Validation results
└── pipeline-state-{SPEC}.json
```

After `/devkit-spec/apply`:
- Code moves to `src/`
- Tests move to `tests/`
- ADRs finalize to `docs/adr/`
- Traceability to `docs/traceability/`
- Spec status → `implemented`

#### Creating Custom Slash Commands

Any plugin can include slash commands by adding a `commands/` folder:

```
plugins/my-plugin/
├── plugin.json
├── commands/
│   └── my-plugin/
│       ├── index.md        # /my-plugin (help)
│       ├── do-thing.md     # /my-plugin/do-thing
│       └── other.md        # /my-plugin/other
```

The CLI auto-copies `plugins/my-plugin/commands/my-plugin/` → `.opencode/commands/my-plugin/` on install.

Each command file needs valid frontmatter:

```markdown
---
description: What this command does
---

Command body with $ARGUMENTS placeholder...
```

## 📁 Repository Structure

```
marketplace/
├── registry.json                      # Central catalog (single source of truth)
├── package.json                       # CLI entrypoint (bin: ai-marketplace)
├── cli/
│   ├── index.ts                       # Commands: list, info, install, validate
│   ├── commands/                      # Command implementations
│   └── adapters/                      # Provider-specific projections
│       ├── claude.ts
│       ├── copilot.ts
│       ├── opencode.ts
│       └── agents-md.ts
├── plugins/
│   ├── collab-workflow/
│   │   ├── plugin.json                # Agnostic manifest
│   │   ├── agents/architecture-reviewer.md
│   │   ├── skills/collaborative-planning/SKILL.md
│   │   └── commands/collab-workflow/  # Slash commands
│   │       ├── index.md
│   │       ├── plan.md
│   │       ├── review.md
│   │       ├── audit.md
│   │       ├── context.md
│   │       └── apply.md
│   └── devkit-spec/
│       ├── plugin.json                # Agnostic manifest
│       ├── agents/
│       │   ├── spec-architect.md
│       │   ├── spec-reviewer.md
│       │   └── traceability-auditor.md
│       ├── skills/
│       │   ├── spec-authoring/SKILL.md
│       │   ├── spec-validation/SKILL.md
│       │   ├── spec-to-code/SKILL.md
│       │   ├── spec-test-generation/SKILL.md
│       │   ├── spec-change-impact/SKILL.md
│       │   ├── trace-docs/SKILL.md
│       │   ├── adr-management/SKILL.md
│       │   └── contract-testing/SKILL.md
│       ├── commands/devkit-spec/      # Slash commands (14)
│       │   ├── index.md
│       │   ├── openapi.md
│       │   ├── asyncapi.md
│       │   ├── spec.md
│       │   ├── plan.md
│       │   ├── validate.md
│       │   ├── adr.md
│       │   ├── generate.md
│       │   ├── test.md
│       │   ├── contract.md
│       │   ├── impact.md
│       │   ├── trace.md
│       │   ├── review.md
│       │   ├── audit.md
│       │   └── apply.md
│       ├── templates/
│       │   ├── specs/feature.md
│       │   ├── specs/openapi.yaml
│       │   ├── specs/asyncapi.yaml
│       │   ├── specs/json-schema.json
│       │   ├── specs/service.proto
│       │   └── adrs/standard.md, lightweight.md
│       └── rules/
│           ├── extended.yaml
│           ├── security.yaml
│           └── performance.yaml
├── agents/
│   └── code-auditor.md                # Standalone agent
├── skills/
│   └── spec-first/SKILL.md            # Standalone skill
├── mcps/
│   └── git-context.json               # Canonical MCP definition
└── .github/workflows/
    └── sync-manifests.yml             # Auto-generates native manifests on push
```

## 🛠 Development

```bash
# Clone and install
git clone https://github.com/douglasfdev/devkit-marketplace.git
cd devkit-marketplace
npm install

# Build CLI
npm run build

# Run locally
npm run dev -- list --target opencode

# Validate registry integrity
npm run validate

# Run tests
npm test
```

## 📋 Manifest Formats

### Skill (SKILL.md)
```markdown
---
name: my-skill
displayName: My Skill
description: What it does
version: 1.0.0
type: skill
tags: [tag1, tag2]
triggers: ["keyword1", "keyword2"]
targets: [claude, copilot, opencode, agents-md]
---
# Skill Instructions
Neutral, intent-oriented instructions...
```

### Agent (AGENT.md)
```markdown
---
name: my-agent
displayName: My Agent
description: What it does
version: 1.0.0
type: agent
tags: [tag1, tag2]
triggers: ["trigger phrase"]
targets: [claude, copilot, opencode, agents-md]
capabilities: [cap1, cap2]
---
# Agent Instructions
...
```

### Plugin (plugin.json)
```json
{
  "name": "my-plugin",
  "version": "1.0.0",
  "description": "Plugin description",
  "skills": ["skill-name"],
  "agents": ["agent-name"],
  "mcps": ["mcp-name"],
  "config": { "skill-name": { "option": "value" } }
}
```

### MCP (mcp.json)
```json
{
  "name": "my-mcp",
  "version": "1.0.0",
  "description": "MCP server description",
  "command": "npx",
  "args": ["-y", "@pkg/server"],
  "env": { "VAR": "${workspaceRoot}" },
  "capabilities": { "tools": [...] }
}
```

### OpenCode Slash Command (.md in `.opencode/commands/`)

```markdown
---
description: Brief description shown in help
agent: plan          # optional: agent mode (plan, code, etc.)
model: anthropic/claude-sonnet-4  # optional: specific model
subagent: my-subagent  # optional: delegate to subagent
---

Command body. Use $ARGUMENTS for user input.

## Usage
```bash
/my-plugin/my-command arg1 arg2 --flag value
```
```

**Important:** OpenCode only recognizes `description`, `agent`, `model`, `subagent` in frontmatter. Fields like `name`, `arguments`, `choices` are ignored and may cause issues.

## 🔄 Adding New Items

1. Create the source file in the appropriate folder (`plugins/`, `agents/`, `skills/`, `mcps/`)
2. Add entry to `registry.json` with metadata
3. Run `npm run validate` to verify
4. Push — GitHub Action auto-generates native manifests

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-skill`)
3. Add your skill/agent/plugin/MCP following the formats above
4. Update `registry.json`
5. Run `npm run validate`
6. Commit and push
7. Open a Pull Request

## 📄 License

MIT — Free to use, modify, and distribute.

## 🔗 Links

- **Repository**: https://github.com/douglasfdev/devkit-marketplace
- **Issues**: https://github.com/douglasfdev/devkit-marketplace/issues
- **Discussions**: https://github.com/douglasfdev/devkit-marketplace/discussions

---