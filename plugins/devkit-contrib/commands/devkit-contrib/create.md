---
description: Scaffold a new skill, agent, plugin, or MCP for the DevKit Marketplace
---

# /devkit-contrib/create — Scaffold New Contribution

## Usage

```bash
# Create a skill
/devkit-contrib/create skill <name> --description "<desc>" [options]

# Create an agent
/devkit-contrib/create agent <name> --description "<desc>" [options]

# Create a plugin
/devkit-contrib/create plugin <name> --description "<desc>" [options]

# Create an MCP
/devkit-contrib/create mcp <name> --description "<desc>" [options]
```

## Arguments

| Argument | Description | Required |
|----------|-------------|----------|
| `type` | Contribution type: `skill`, `agent`, `plugin`, `mcp` | Yes |
| `name` | Name in kebab-case (e.g., `my-awesome-skill`) | Yes |

## Options

### Common Options (All Types)
| Option | Description | Default |
|--------|-------------|---------|
| `--description, -d` | Description of the contribution | Required |
| `--tags, -t` | Comma-separated tags | `utility` |
| `--author, -a` | Author name (defaults to git config) | Git config |
| `--license` | License (SPDX identifier) | `MIT` |
| `--plugin, -p` | Parent plugin name (for plugin-scoped items) | — |
| `--standalone` | Create as standalone (not in plugin) | `false` |
| `--target` | Target providers (comma-separated) | All 7 |
| `--dry-run` | Show what would be created without writing | `false` |

### Skill-Specific Options
| Option | Description | Default |
|--------|-------------|---------|
| `--triggers` | Comma-separated trigger keywords | Derived from name |

### Agent-Specific Options
| Option | Description | Default |
|--------|-------------|---------|
| `--capabilities` | Comma-separated capabilities | — |
| `--type` | Agent type: `standalone`, `plugin` | `plugin` |

### Plugin-Specific Options
| Option | Description | Default |
|--------|-------------|---------|
| `--skills` | Comma-separated skill names to include | — |
| `--agents` | Comma-separated agent names to include | — |
| `--mcps` | Comma-separated MCP names to include | — |

### MCP-Specific Options
| Option | Description | Default |
|--------|-------------|---------|
| `--command` | Command to run (e.g., `npx`) | Required |
| `--args` | Comma-separated arguments | Required |
| `--env` | Comma-separated env vars (KEY=VALUE) | — |
| `--capabilities` | JSON string of capabilities | — |

## Examples

### Create a Skill (in plugin)
```bash
/devkit-contrib/create skill "graphql-resolver" \
  --description "Generates GraphQL resolvers from schema" \
  --tags "graphql,code-generation,schema" \
  --triggers "graphql,resolver,code-generation,schema" \
  --plugin "my-toolkit"
```

### Create a Standalone Skill
```bash
/devkit-contrib/create skill "spec-linter" \
  --description "Lints OpenAPI/AsyncAPI specs for best practices" \
  --tags "linting,openapi,asyncapi,validation" \
  --standalone
```

### Create an Agent (in plugin)
```bash
/devkit-contrib/create agent "security-auditor" \
  --description "Audits code for security vulnerabilities" \
  --capabilities "static-analysis,dependency-check,secret-detection,owasp" \
  --plugin "my-toolkit"
```

### Create a Standalone Agent
```bash
/devkit-contrib/create agent "code-analyzer" \
  --description "Analyzes code quality and complexity" \
  --capabilities "static-analysis,complexity,duplication,maintainability" \
  --type standalone
```

### Create a Plugin
```bash
/devkit-contrib/create plugin "data-toolkit" \
  --description "Toolkit for data engineering workflows" \
  --skills "sql-generator,schema-validator,migration-planner" \
  --agents "data-architect,quality-reviewer" \
  --mcps "postgres-context"
```

### Create an MCP
```bash
/devkit-contrib/create mcp "github-context" \
  --description "Provides GitHub repository context via API" \
  --command "npx" \
  --args "-y,@modelcontextprotocol/server-github" \
  --env "GITHUB_TOKEN=\${GITHUB_TOKEN}" \
  --capabilities '{"tools":["get-repo","get-issues","get-prs","get-commits"]}'
```

## Output Structure

### Skill (in plugin)
```
plugins/my-toolkit/skills/graphql-resolver/
├── SKILL.md
└── templates/          # (empty, add your templates)
```

### Skill (standalone)
```
skills/graphql-resolver/
├── SKILL.md
└── templates/
```

### Agent (in plugin)
```
plugins/my-toolkit/agents/security-auditor.md
```

### Agent (standalone)
```
agents/code-analyzer.md
```

### Plugin
```
plugins/data-toolkit/
├── plugin.json
├── skills/
│   ├── sql-generator/
│   │   └── SKILL.md
│   ├── schema-validator/
│   │   └── SKILL.md
│   └── migration-planner/
│       └── SKILL.md
├── agents/
│   ├── data-architect.md
│   └── quality-reviewer.md
├── commands/
│   └── data-toolkit/
│       └── index.md
├── templates/
└── rules/
```

### MCP
```
mcps/github-context.json
```

## Pipeline Integration

After creation, the contribution enters **Gate 1 (Author)** with status `PASSED`.

```bash
# Next step: validate
/devkit-contrib/validate CONTRIB-XXX
```

## Contribution ID

Each creation generates a `CONTRIB-XXX` ID based on the registry sequence. Use this ID for all subsequent pipeline commands.

## Dry Run

Preview what would be created:
```bash
/devkit-contrib/create skill "test-skill" --description "Test" --dry-run
```

## Validation

The created files follow marketplace standards:
- ✅ Proper frontmatter/JSON structure
- ✅ Required fields populated
- ✅ Naming conventions (kebab-case)
- ✅ License headers (MIT)
- ✅ Template variables ready for customization