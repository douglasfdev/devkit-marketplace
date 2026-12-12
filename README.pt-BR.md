# Devkit-Marketplace
![Marketplace](assets/Hub%20Neon%20do%20DevKit%20Marketplace.png)
> **Marketplace agnóstico** para skills, agents, plugins e servidores MCP de IA. Funciona com Claude Code, GitHub Copilot, OpenCode, Cursor, Windsurf, Codex CLI e qualquer ferramenta que leia `AGENTS.md`.

## 🎯 Filosofia

- **Fonte Única da Verdade**: Todo catálogo, plugins, agents, skills e definições de MCP vivem neste repositório
- **Core 100% Agnóstico**: Arquivos fonte (`SKILL.md`, `AGENT.md`, `plugin.json`, `mcp.json`, `registry.json`) não contêm **sintaxe, caminhos ou nomes específicos de vendor** — apenas linguagem orientada a intenção
- **Sem Acoplamento Conceitual**: Suporta múltiplos domínios independentes organizados em pastas claras (`plugins/`, `agents/`, `skills/`, `mcps/`)
- **Projeção via Adapters**: Um CLI leve lê o `registry.json` e instala/compila itens no formato exato esperado por cada provider alvo

## 🌐 Documentação Traduzida

| Idioma | Link |
|--------|------|
| [English](README.md) | Complete documentation in English |

## 📦 O Que Tem Dentro

### Plugins (3)
| Nome | Descrição | Skills | Agents | MCPs |
|------|-----------|--------|--------|------|
| `collab-workflow` | Workflow colaborativo de ponta a ponta com revisão de arquitetura, planejamento e auditoria de código | collaborative-planning | architecture-reviewer | git-context |
| `devkit-spec` | Toolkit completo de Spec-Driven Development baseado nos princípios OpenSpec | spec-authoring, spec-validation, spec-to-code, spec-test-generation, spec-change-impact, trace-docs, adr-management, contract-testing | spec-architect, spec-reviewer, traceability-auditor | git-context |
| `devkit-contrib` | Toolkit de contribuição para o DevKit Marketplace. Pipeline completo de contribuição: criação, validação, testes, revisão, release e publicação para skills, agents, plugins e MCPs | contrib-orchestrator, contrib-authoring, contrib-validation, contrib-testing, contrib-release | contrib-reviewer, contrib-maintainer | git-context |

> **Nota para usuários do OpenCode:** Ao instalar o plugin `devkit-spec` para OpenCode, instale também o agent `pipeline-enforcer` para forçar o pipeline de 9 portas antes do `/devkit-spec/apply`:
> ```bash
> npx github:douglasfdev/devkit-marketplace install plugin:devkit-spec --target=opencode --dest=.
> npx github:douglasfdev/devkit-marketplace install agent:pipeline-enforcer --target=opencode --dest=.
> ```
>
> **Nota para Contribuidores:** Para contribuir com este marketplace, instale o plugin `devkit-contrib` que fornece o pipeline completo de 6 portas para contribuições:
> ```bash
> npx github:douglasfdev/devkit-marketplace install plugin:devkit-contrib --target=opencode --dest=.
> ```

### Agents (8)
| Nome | Tipo | Descrição | Origem |
|------|------|-----------|--------|
| `code-auditor` | Standalone | Auditoria abrangente de código: segurança, performance, manutenibilidade, compliance | `agents/` |
| `architecture-reviewer` | Plugin | Revisões de arquitetura para escalabilidade, manutenibilidade, segurança, performance | `plugins/collab-workflow` |
| `spec-architect` | Plugin | Revisão arquitetural de specs, aprovação de ADRs, análise de viabilidade | `plugins/devkit-spec` |
| `spec-reviewer` | Plugin | Revisões linha a linha de specs, validação de checklist, gestão de workflow | `plugins/devkit-spec` |
| `traceability-auditor` | Plugin | Auditoria de compliance de traceabilidade, análise de gaps, preparação para auditoria | `plugins/devkit-spec` |
| `pipeline-enforcer` | Standalone | Força pipeline de 9 portas SDD, bloqueia implementação prematura (apenas OpenCode) | `agents/` |
| `contrib-reviewer` | Plugin | Revisão abrangente de contribuições: estrutura, manifests, testes, docs, compatibilidade, segurança | `plugins/devkit-contrib` |
| `contrib-maintainer` | Plugin | Orientação de maintainer: processo de release, estratégia de merge, governança, onboarding | `plugins/devkit-contrib` |

### Skills (10)
| Nome | Tipo | Descrição | Origem |
|------|------|-----------|--------|
| `collaborative-planning` | Plugin | Sessões de planejamento colaborativo estruturado com stakeholders | `plugins/collab-workflow` |
| `spec-first` | Standalone | Impõe metodologia de desenvolvimento specification-first | `skills/` |
| `spec-authoring` | Plugin | Autoramento abrangente de especificações com templates (OpenAPI, AsyncAPI, JSON Schema, Protobuf) | `plugins/devkit-spec` |
| `spec-validation` | Plugin | Validação de specs contra rulesets de estrutura, completude, estilo, segurança, performance | `plugins/devkit-spec` |
| `spec-to-code` | Plugin | Geração de código type-safe a partir de specs (TypeScript, Python, Go, Rust, Java) | `plugins/devkit-spec` |
| `spec-test-generation` | Plugin | Testes de contrato, property-based, integração a partir de especificações | `plugins/devkit-spec` |
| `spec-change-impact` | Plugin | Detecção de breaking changes, avaliação de impacto em consumidores, guias de migração | `plugins/devkit-spec` |
| `trace-docs` | Plugin | Matriz de traceabilidade de requisitos, mapeamento de cobertura de testes, relatórios de compliance | `plugins/devkit-spec` |
| `adr-management` | Plugin | Gerenciamento de Architecture Decision Records vinculados a especificações | `plugins/devkit-spec` |
| `contract-testing` | Plugin | Testes de contrato consumer-driven com Pact, verificação de provider | `plugins/devkit-spec` |

### MCPs (1)
| Nome | Descrição |
|------|-----------|
| `git-context` | Fornece contexto do repositório via Git: histórico, diffs, blame, contribuidores, padrões de mudança |

## 🚀 Início Rápido

### Execute o CLI (sem instalação necessária)
Use `npx` ou `bunx` para rodar direto do GitHub — sem `npm install`:

```bash
# Lista todos os itens
npx github:douglasfdev/devkit-marketplace list

# Ou com bun
bunx github:douglasfdev/devkit-marketplace list
```

### Liste itens disponíveis
```bash
# Todos os itens
npx github:douglasfdev/devkit-marketplace list

# Filtrar por tipo
npx github:douglasfdev/devkit-marketplace list --type skill
npx github:douglasfdev/devkit-marketplace list --type agent
npx github:douglasfdev/devkit-marketplace list --type plugin
npx github:douglasfdev/devkit-marketplace list --type mcp

# Filtrar por provider alvo
npx github:douglasfdev/devkit-marketplace list --target opencode
npx github:douglasfdev/devkit-marketplace list --target claude
npx github:douglasfdev/devkit-marketplace list --target copilot
npx github:douglasfdev/devkit-marketplace list --target agents-md

# Filtrar por tags
npx github:douglasfdev/devkit-marketplace list --tags planning,architecture
```

### Obtenha detalhes
```bash
npx github:douglasfdev/devkit-marketplace info plugin:collab-workflow
npx github:douglasfdev/devkit-marketplace info skill:spec-first
npx github:douglasfdev/devkit-marketplace info agent:code-auditor
npx github:douglasfdev/devkit-marketplace info mcp:git-context
```

### Instale para seu provider
```bash
# Instala um plugin (inclui suas skills, agents, MCPs)
npx github:douglasfdev/devkit-marketplace install plugin:collab-workflow --target=opencode --dest=/caminho/do/projeto

# Instala uma skill standalone
npx github:douglasfdev/devkit-marketplace install skill:spec-first --target=claude --dest=/caminho/do/projeto

# Instala um agent
npx github:douglasfdev/devkit-marketplace install agent:code-auditor --target=copilot --dest=/caminho/do/projeto

# Instala um servidor MCP
npx github:douglasfdev/devkit-marketplace install mcp:git-context --target=opencode --dest=/caminho/do/projeto

# Dry run (veja o que aconteceria)
npx github:douglasfdev/devkit-marketplace install plugin:collab-workflow --target=opencode --dry-run

# Use o diretório atual como destino (quando já estiver na pasta do projeto)
npx github:douglasfdev/devkit-marketplace install skill:spec-first --target=opencode --dest=.
```

### Targets Suportados
| Target | Local de Saída |
|--------|----------------|
| `claude` | `.claude/skills/`, `.mcp.json` |
| `copilot` | `.github/copilot-instructions.md`, `.github/agents/*.agent.md` |
| `opencode` | `.opencode/skills/`, `.opencode/agents/`, `.opencode/commands/`, `opencode.json` |
| `cursor` | `.cursor/rules/` (planejado) |
| `windsurf` | `.windsurf/rules/` (planejado) |
| `codex` | `.codex/` (planejado) |
| `agents-md` | `AGENTS.md` (seção gerenciada) |

### Usando Slash Commands (OpenCode)

Após instalar um plugin para OpenCode, use slash commands com **`/`** (não `:`):

```bash
# No OpenCode TUI ou terminal
/devkit-spec/openapi create "Payment API" --spec SPEC-042
/devkit-spec/plan SPEC-042
/devkit-spec/validate SPEC-042 --ruleset extended,security
/devkit-spec/adr create "Idempotency keys" --spec SPEC-042
/devkit-spec/generate SPEC-042 --lang typescript,python
/devkit-spec/test SPEC-042 --type all
/devkit-spec/contract verify --provider payment-service
/devkit-spec/trace SPEC-042
/devkit-spec/review SPEC-042 --reviewers @architect

# FINAL: executa pipeline apenas se todos os 9 gates passarem
/devkit-spec/apply SPEC-042

# collab-workflow
/collab-workflow/plan kickoff --topic "Payment Refunds"
/collab-workflow/review architecture --spec SPEC-042
/collab-workflow/audit security --path src/payments
/collab-workflow/context history --path src/payments --since 30d
/collab-workflow/apply plan
```

> **Nota:** OpenCode usa `/` como separador para comandos aninhados (ex: `/devkit-spec/adr`), não `:`.

#### Pipeline de Gates do DevKit Spec

O comando `/devkit-spec/apply` é o **gate final** — só executa se todos os 9 gates passarem:

| Gate | Comando | Verificação |
|------|---------|-------------|
| 1. Spec Autorado | `/devkit-spec/openapi` ou `/devkit-spec/spec` | Spec existe, `status: approved` |
| 2. Tasks Definidas | `/devkit-spec/plan` | Tasks em `.devkit-spec/tasks-{SPEC}.json` |
| 3. Governança | `/devkit-spec/validate` | Rulesets passam (extended, security, performance) |
| 4. ADRs Aceitos | `/devkit-spec/adr` | ADRs obrigatórios com `status: accepted` |
| 5. Código Gerado | `/devkit-spec/generate` | Código em `.devkit-spec/generated/`, revisado |
| 6. Testes Gerados | `/devkit-spec/test` | Testes em `.devkit-spec/tests/`, revisados |
| 7. Contratos Verificados | `/devkit-spec/contract` | Contratos Pact verificados, publicados |
| 8. Traceabilidade Completa | `/devkit-spec/trace` | RTM pronto, cobertura ≥ 80% |
| 9. Review Aprovado | `/devkit-spec/review` | `spec-architect` aprovou |

Se algum gate estiver faltando, `/devkit-spec/apply SPEC-042` bloqueia e diz exatamente o que rodar.

#### Estado do Pipeline

Cada spec rastreia seu estado do pipeline em `.devkit-spec/pipeline-state-{SPEC}.json`:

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

#### Área de Staging

Artefatos gerados aguardam em `.devkit-spec/` até você aprovar e rodar `/devkit-spec/apply`:

```
.devkit-spec/
├── generated/          # Código de /devkit-spec/generate
├── tests/              # Testes de /devkit-spec/test
├── adrs/
│   └── draft-ADR-XXX.md
├── trace/              # Docs de traceabilidade
├── tasks-{SPEC}.json   # Breakdown de tasks
├── validation-{SPEC}.json  # Resultados de validação
└── pipeline-state-{SPEC}.json
```

Após `/devkit-spec/apply`:
- Código vai para `src/`
- Testes vão para `tests/`
- ADRs finalizam em `docs/adr/`
- Traceabilidade em `docs/traceability/`
- Status da spec → `implemented`

#### Criando Slash Commands Customizados

Qualquer plugin pode incluir slash commands adicionando uma pasta `commands/`:

```
plugins/meu-plugin/
├── plugin.json
├── commands/
│   └── meu-plugin/
│       ├── index.md        # /meu-plugin (help)
│       ├── faz-algo.md     # /meu-plugin/faz-algo
│       └── outro.md        # /meu-plugin/outro
```

O CLI copia automaticamente `plugins/meu-plugin/commands/meu-plugin/` → `.opencode/commands/meu-plugin/` no install.

Cada arquivo de comando precisa de frontmatter válido:

```markdown
---
description: O que este comando faz
---

Corpo do comando. Use $ARGUMENTS para entrada do usuário.

## Uso
```bash
/meu-plugin/meu-comando arg1 arg2 --flag valor
```
```

**Importante:** OpenCode só reconhece `description`, `agent`, `model`, `subagent` no frontmatter. Campos como `name`, `arguments`, `choices` são ignorados e podem causar problemas.

## 📁 Estrutura do Repositório

```
marketplace/
├── registry.json                      # Catálogo central (fonte única da verdade)
├── package.json                       # Entry point do CLI (bin: ai-marketplace)
├── cli/
│   ├── index.ts                       # Comandos: list, info, install, validate
│   ├── commands/                      # Implementações dos comandos
│   └── adapters/                      # Projeções específicas por provider
│       ├── claude.ts
│       ├── copilot.ts
│       ├── opencode.ts
│       └── agents-md.ts
├── plugins/
│   ├── collab-workflow/
│   │   ├── plugin.json                # Manifesto agnóstico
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
│       ├── plugin.json                # Manifesto agnóstico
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
│   └── code-auditor.md                # Agent standalone
├── skills/
│   └── spec-first/SKILL.md            # Skill standalone
├── mcps/
│   └── git-context.json               # Definição canônica do MCP
└── .github/workflows/
    └── sync-manifests.yml             # Auto-gera manifestos nativos no push
```

## 🛠 Desenvolvimento

```bash
# Clone e instale
git clone https://github.com/douglasfdev/devkit-marketplace.git
cd devkit-marketplace
npm install

# Build do CLI
npm run build

# Rode localmente
npm run dev -- list --target opencode

# Valide integridade do registry
npm run validate

# Rode testes
npm test
```

## 📋 Formatos de Manifesto

### Skill (SKILL.md)
```markdown
---
name: minha-skill
displayName: Minha Skill
description: O que ela faz
version: 1.0.0
type: skill
tags: [tag1, tag2]
triggers: ["palavra1", "palavra2"]
targets: [claude, copilot, opencode, agents-md]
---
# Instruções da Skill
Instruções neutras, orientadas a intenção...
```

### Agent (AGENT.md)
```markdown
---
name: meu-agent
displayName: Meu Agent
description: O que ele faz
version: 1.0.0
type: agent
tags: [tag1, tag2]
triggers: ["frase gatilho"]
targets: [claude, copilot, opencode, agents-md]
capabilities: [cap1, cap2]
---
# Instruções do Agent
...
```

### Plugin (plugin.json)
```json
{
  "name": "meu-plugin",
  "version": "1.0.0",
  "description": "Descrição do plugin",
  "skills": ["nome-skill"],
  "agents": ["nome-agent"],
  "mcps": ["nome-mcp"],
  "config": { "nome-skill": { "opcao": "valor" } }
}
```

### MCP (mcp.json)
```json
{
  "name": "meu-mcp",
  "version": "1.0.0",
  "description": "Descrição do servidor MCP",
  "command": "npx",
  "args": ["-y", "@pkg/server"],
  "env": { "VAR": "${workspaceRoot}" },
  "capabilities": { "tools": [...] }
}
```

### OpenCode Slash Command (.md em `.opencode/commands/`)

```markdown
---
description: Descrição breve mostrada no help
agent: plan          # opcional: modo do agent (plan, code, etc.)
model: anthropic/claude-sonnet-4  # opcional: modelo específico
subagent: meu-subagent  # opcional: delegar para subagent
---

Corpo do comando. Use $ARGUMENTS para entrada do usuário.

## Uso
```bash
/meu-plugin/meu-comando arg1 arg2 --flag valor
```
```

**Importante:** OpenCode só reconhece `description`, `agent`, `model`, `subagent` no frontmatter. Campos como `name`, `arguments`, `choices` são ignorados e podem causar problemas.

## 🔄 Adicionando Novos Itens

1. Crie o arquivo fonte na pasta apropriada (`plugins/`, `agents/`, `skills/`, `mcps/`)
2. Adicione entrada no `registry.json` com metadados
3. Rode `npm run validate` para verificar
4. Push — GitHub Action auto-gera manifestos nativos

## 🤝 Contribuindo

1. Fork o repositório
2. Crie sua feature branch (`git checkout -b feature/skill-incrivel`)
3. Adicione sua skill/agent/plugin/MCP seguindo os formatos acima
4. Atualize `registry.json`
5. Rode `npm run validate`
6. Commit e push
7. Abra um Pull Request

## 📄 Licença

MIT — Livre para usar, modificar e distribuir.

## 🔗 Links

- **Repositório**: https://github.com/douglasfdev/devkit-marketplace
- **Issues**: https://github.com/douglasfdev/devkit-marketplace/issues
- **Discussions**: https://github.com/douglasfdev/devkit-marketplace/discussions

---