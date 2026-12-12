---
name: contrib-authoring
displayName: Contribution Authoring
description: Scaffolds new skills, agents, plugins, and MCPs for the DevKit Marketplace with proper structure, manifests, templates, and boilerplate code.
version: 1.0.0
type: skill
tags:
  - scaffolding
  - authoring
  - template
  - skill
  - agent
  - plugin
  - mcp
  - marketplace
triggers:
  - "create skill"
  - "create agent"
  - "create plugin"
  - "create mcp"
  - "new skill"
  - "new agent"
  - "new plugin"
  - "new mcp"
  - "scaffold"
  - "boilerplate"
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

# Contribution Authoring Skill

## Purpose
Provides structured scaffolding for creating new marketplace contributions (skills, agents, plugins, MCPs) with all required files, manifests, templates, and boilerplate following marketplace conventions.

## Pipeline Gate
**Gate 1: Authoring** — Entry point for all contributions. Creates the initial scaffold with proper structure.

## Supported Contribution Types

### 1. Skills (`skill`)
AI skills with structured capabilities, triggers, and delegation patterns.

**Structure Created:**
```
plugins/<plugin-name>/skills/<skill-name>/
├── SKILL.md              # Skill manifest with frontmatter
├── templates/            # Optional: skill-specific templates
└── rules/                # Optional: validation rules
```

**Required Frontmatter Fields:**
- `name`, `displayName`, `description`, `version`, `type: skill`
- `tags`, `triggers`, `targets`, `author`, `license`

### 2. Agents (`agent`)
AI agents with capabilities, review processes, and configuration.

**Structure Created:**
```
plugins/<plugin-name>/agents/<agent-name>.md
```
Or standalone:
```
agents/<agent-name>.md
```

**Required Frontmatter Fields:**
- `name`, `displayName`, `description`, `version`, `type: agent`
- `tags`, `triggers`, `targets`, `capabilities`, `author`, `license`

### 3. Plugins (`plugin`)
Composite packages bundling skills, agents, MCPs, and commands.

**Structure Created:**
```
plugins/<plugin-name>/
├── plugin.json           # Plugin manifest
├── skills/               # Skill directories
├── agents/               # Agent markdown files
├── commands/             # Slash commands
├── templates/            # Shared templates
├── rules/                # Validation rules
└── mcps/                 # MCP definitions (or references)
```

**Required plugin.json Fields:**
- `name`, `version`, `description`, `author`, `license`
- `skills[]`, `agents[]`, `mcps[]`, `config{}`

### 4. MCPs (`mcp`)
Model Context Protocol server definitions.

**Structure Created:**
```
mcps/<mcp-name>.json
```

**Required Fields:**
- `name`, `version`, `description`, `command`, `args[]`, `env{}`
- `capabilities{}`, `author`, `license`

## Templates Provided

| Template | Location | Description |
|----------|----------|-------------|
| Skill | `templates/skills/SKILL.md.template` | Complete skill manifest with all frontmatter fields |
| Agent | `templates/agents/AGENT.md.template` | Complete agent manifest with capabilities |
| Plugin | `templates/plugins/plugin.json.template` | Plugin manifest with config structure |
| MCP | `templates/mcps/mcp.json.template` | MCP server definition |
| PR | `templates/pr/contribution.md.template` | Pull request template for contributions |

## Naming Conventions

| Type | Convention | Example |
|------|------------|---------|
| Skill | `kebab-case` | `spec-authoring` |
| Agent | `kebab-case` | `spec-architect` |
| Plugin | `kebab-case` | `devkit-spec` |
| MCP | `kebab-case` | `git-context` |
| Commands | `kebab-case` | `/devkit-spec/validate` |

## Invocation Examples

### Create a Skill
```
> devkit-contrib:create skill "my-skill" --description "Does something useful" --tags "utility,helper" --plugin "my-plugin"
Creates: plugins/my-plugin/skills/my-skill/SKILL.md
```

### Create a Standalone Skill
```
> devkit-contrib:create skill "standalone-skill" --description "Independent skill" --standalone
Creates: skills/standalone-skill/SKILL.md
```

### Create an Agent
```
> devkit-contrib:create agent "my-agent" --type plugin --plugin "my-plugin" --capabilities "review,audit"
Creates: plugins/my-plugin/agents/my-agent.md
```

### Create a Standalone Agent
```
> devkit-contrib:create agent "code-analyzer" --type standalone --capabilities "static-analysis,security"
Creates: agents/code-analyzer.md
```

### Create a Plugin
```
> devkit-contrib:create plugin "my-plugin" --description "My awesome plugin" --skills "skill1,skill2" --agents "agent1"
Creates: plugins/my-plugin/plugin.json + structure
```

### Create an MCP
```
> devkit-contrib:create mcp "my-mcp" --command "npx" --args "-y,@pkg/server" --env "API_KEY=${SECRET}"
Creates: mcps/my-mcp.json
```

## Template Variables

All templates support these variables:
- `{{name}}` — Contribution name (kebab-case)
- `{{displayName}}` — Human-readable name
- `{{description}}` — User-provided description
- `{{version}}` — Default: "1.0.0"
- `{{author}}` — User-provided or git config
- `{{license}}` — Default: "MIT"
- `{{date}}` — Current date (ISO)
- `{{tags}}` — Comma-separated tags
- `{{triggers}}` — Comma-separated triggers
- `{{capabilities}}` — Comma-separated capabilities (agents)
- `{{pluginName}}` — Parent plugin name (if applicable)

## Validation Checklist (Auto-generated)

After scaffolding, the contribution must pass:
- [ ] All required frontmatter fields present
- [ ] Name follows kebab-case convention
- [ ] Description is meaningful (>20 chars)
- [ ] At least 3 relevant tags
- [ ] Triggers cover main use cases
- [ ] Targets include at least 3 providers
- [ ] License is MIT or compatible
- [ ] Author information provided

## Integration

- **Next Gate**: `contrib-validation` — Run `/devkit-contrib/validate CONTRIB-XXX`
- **Uses**: `git-context` MCP for author info from git config
- **Outputs**: Pipeline state to `.devkit-contrib/pipeline-state-{CONTRIB}.json`

## Configuration

```json
{
  "templateDir": "templates",
  "supportedTypes": ["skill", "agent", "plugin", "mcp"],
  "requireTests": true,
  "requireDocumentation": true,
  "namingConvention": "kebab-case",
  "defaultTargets": ["claude", "copilot", "opencode", "cursor", "windsurf", "codex", "agents-md"],
  "defaultLicense": "MIT"
}
```