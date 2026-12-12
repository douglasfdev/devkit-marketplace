import { RegistryEntry, InstallOptions } from '../index.js';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { join, resolve } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = new URL('.', import.meta.url).pathname;
const ADAPTERS_DIR = __dirname;

export async function installClaude(entry: RegistryEntry, dest: string, options: InstallOptions): Promise<void> {
  const { name, displayName, description, type, entryPath, tags, triggers } = entry;

  // Claude uses .claude/skills/ directory for skills
  if (type === 'skill') {
    const skillPath = join(dest, '.claude', 'skills', name);
    const content = readFileSync(join(options.root, entryPath), 'utf-8');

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
    const manifest = readFileSync(join(options.root, entryPath), 'utf-8');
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

  // Claude agents are installed as skills too
  if (type === 'agent') {
    const skillPath = join(dest, '.claude', 'skills', name);
    const content = readFileSync(join(options.root, entryPath), 'utf-8');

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

  // Plugins are not directly supported in Claude, but we can create the files
  if (type === 'plugin') {
    console.log(`  ℹ️  Plugin ${name} is installed. Its skills and agents are available as standalone items.`);

    // Install plugin's skills
    if (entry.dependencies?.skills) {
      for (const skillName of entry.dependencies.skills) {
        const skillEntry = entryPath.startsWith('plugins') && entryPath.includes('/')
          ? { ...entry, entryPath: join('plugins', skillName, 'SKILL.md') }
          : null;

        if (skillEntry) {
          const skillContent = readFileSync(join(options.root, skillEntry.entryPath), 'utf-8');
          const skillDestPath = join(dest, '.claude', 'skills', skillName);
          if (!existsSync(skillDestPath)) {
            mkdirSync(skillDestPath, { recursive: true });
          }
          const skillFile = join(skillDestPath, 'SKILL.md');
          if (!options.dryRun && (options.force || !existsSync(skillFile))) {
            writeFileSync(skillFile, skillContent, 'utf-8');
            console.log(`  📁 Created: ${skillFile}`);
          } else if (options.dryRun) {
            console.log(`  📁 Would create: ${skillFile}`);
          }
        }
      }
    }

    // Install plugin's agents
    if (entry.dependencies?.agents) {
      for (const agentName of entry.dependencies.agents) {
        const agentEntry = entryPath.startsWith('plugins') && entryPath.includes('/')
          ? { ...entry, entryPath: join('plugins', 'agents', `${agentName}.md`) }
          : null;

        if (agentEntry) {
          const agentContent = readFileSync(join(options.root, agentEntry.entryPath), 'utf-8');
          const agentDestPath = join(dest, '.claude', 'skills', agentName);
          if (!existsSync(agentDestPath)) {
            mkdirSync(agentDestPath, { recursive: true });
          }
          const agentFile = join(agentDestPath, 'SKILL.md');
          if (!options.dryRun && (options.force || !existsSync(agentFile))) {
            writeFileSync(agentFile, agentContent, 'utf-8');
            console.log(`  📁 Created: ${agentFile}`);
          } else if (options.dryRun) {
            console.log(`  📁 Would create: ${agentFile}`);
          }
        }
      }
    }

    return;
  }
}