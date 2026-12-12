# AI Marketplace Agnostic

> **Provider-agnostic marketplace** for AI skills, agents, plugins, and MCP servers. Works with Claude Code, GitHub Copilot, OpenCode, Cursor, Windsurf, Codex CLI, and any tool that reads `AGENTS.md`.

## 🎯 Philosophy

- **Single Source of Truth**: All catalog, plugins, agents, skills, and MCP definitions live in this repository
- **100% Agnostic Core**: Source files (`SKILL.md`, `AGENT.md`, `plugin.json`, `mcp.json`, `registry.json`) contain **no vendor-specific syntax, paths, or tool names** — only intent-oriented language
- **No Conceptual Coupling**: Supports multiple independent domains organized in clear folders (`plugins/`, `agents/`, `skills/`, `mcps/`)
- **Projection via Adapters**: A lightweight CLI reads `registry.json` and installs/compiles items into the exact format expected by each target provider

## 📦 What's Inside

### Plugins (2)
| Name | Description | Skills | Agents | MCPs |
|------|-------------|--------|--------|------|
| `collab-workflow` | End-to-end collaborative development workflow with architecture review, planning, and code auditing | collaborative-planning | architecture-reviewer | git-context |
| `devkit-spec` | Complete Spec-Driven Development toolkit based on OpenSpec principles | spec-authoring, spec-validation, spec-to-code, spec-test-generation, spec-change-impact, trace-docs, adr-management, contract-testing | spec-architect, spec-reviewer, traceability-auditor | git-context |

### Agents (6)
| Name | Type | Description | Source |
|------|------|-------------|--------|
| `code-auditor` | Standalone | Comprehensive code auditing: security, performance, maintainability, compliance | `agents/` |
| `architecture-reviewer` | Plugin | Architecture reviews for scalability, maintainability, security, performance | `plugins/collab-workflow` |
| `spec-architect` | Plugin | Specification architectural review, ADR approval, feasibility analysis | `plugins/devkit-spec` |
| `spec-reviewer` | Plugin | Line-by-line specification reviews, checklist validation, workflow management | `plugins/devkit-spec` |
| `traceability-auditor` | Plugin | Traceability compliance auditing, gap analysis, audit readiness | `plugins/devkit-spec` |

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
| `opencode` | `.opencode/skills/`, `opencode.json` |
| `cursor` | `.cursor/rules/` (planned) |
| `windsurf` | `.windsurf/rules/` (planned) |
| `codex` | `.codex/` (planned) |
| `agents-md` | `AGENTS.md` (managed section) |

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
│   │   └── skills/collaborative-planning/SKILL.md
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