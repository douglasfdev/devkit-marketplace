import { RegistryEntry, InstallOptions } from '../types/index.js';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { join, resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
// adapters/ is one level deeper: cli/dist/adapters -> cli/dist -> cli -> package root
const ROOT = resolve(__dirname, '..', '..', '..');

export async function installClaude(entry: RegistryEntry, dest: string, options: InstallOptions): Promise<void> {
  const { name, displayName, description, type, entryPath, tags, triggers } = entry;

  // Claude uses .claude/skills/ directory for skills
  if (type === 'skill') {
    const skillPath = join(dest, '.claude', 'skills', name);
    const content = readFileSync(join(ROOT, entryPath), 'utf-8');

    if (!existsSync(skillPath)) {
      mkdirSync(skillPath, { recursive: true });
    }

    const skillFile = join(skillPath, 'SKILL.md');
    if (!options.dryRun && (options.force || !existsSync(skillFile))) {
      writeFileSync(skillFile, content, 'utf-8');
      console.log(`  📁 Created: ${skillPath}/SKILL.md`);
    } else if (options.dryRun) {
      console.log(`  📁 Would create: ${skillPath}/SKILL.md`);
    }

    return;
  }

  // Claude uses .mcp.json for MCP servers
  if (type === 'mcp') {
    const manifestPath = join(dest, '.mcp.json');
    const manifest = readFileSync(join(ROOT, entryPath), 'utf-8');
    const mcpConfig = JSON.parse(manifest);

    if (!options.dryRun) {
      if (existsSync(manifestPath) && !options.force) {
        const existing = JSON.parse(readFileSync(manifestPath, 'utf-8'));
        mcpConfig.tools = [...(existing.tools || []), ...(mcpConfig.tools || [])];
      }
      writeFileSync(manifestPath, JSON.stringify(mcpConfig, null, 2), 'utf-8');
    }
    console.log(`  📁 Created/Updated: ${manifestPath}`);
    return;
  }

  // Claude agents are installed in .claude/agents/ with AGENT.md
  if (type === 'agent') {
    const agentPath = join(dest, '.claude', 'agents', name);
    const content = readFileSync(join(ROOT, entryPath), 'utf-8');

    if (!existsSync(agentPath)) {
      mkdirSync(agentPath, { recursive: true });
    }

    const agentFile = join(agentPath, 'AGENT.md');
    if (!options.dryRun && (options.force || !existsSync(agentFile))) {
      writeFileSync(agentFile, content, 'utf-8');
      console.log(`  📁 Created: ${agentFile}`);
    } else if (options.dryRun) {
      console.log(`  📁 Would create: ${agentFile}`);
    }

    return;
  }

  // Plugins are not directly supported in Claude, but we can create the files
  if (type === 'plugin') {
    console.log(`  ℹ️  Plugin ${name} is installed. Its skills and agents are available as standalone items.`);
    // Dependencies are installed by install.ts via the registry
    return;
  }
}