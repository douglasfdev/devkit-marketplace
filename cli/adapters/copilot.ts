import { RegistryEntry, InstallOptions } from '../types/index.js';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { join, resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
// adapters/ is one level deeper: cli/dist/adapters -> cli/dist -> cli -> package root
const ROOT = resolve(__dirname, '..', '..', '..');

export async function installCopilot(entry: RegistryEntry, dest: string, options: InstallOptions): Promise<void> {
  const { name, displayName, description, type, entryPath, tags, triggers } = entry;

  // Copilot uses .github/copilot-instructions.md for instructions
  // and .github/agents/ for agents

  if (type === 'skill') {
    const content = readFileSync(join(ROOT, entryPath), 'utf-8');
    const instructionsPath = join(dest, '.github', 'copilot-instructions.md');

    if (!options.dryRun) {
      if (!existsSync(instructionsPath) || options.force) {
        writeFileSync(instructionsPath, content, 'utf-8');
      } else {
        // Append to existing
        const existing = readFileSync(instructionsPath, 'utf-8');
        if (!existing.includes(`<!-- SKILL: ${name} -->`)) {
          writeFileSync(instructionsPath, existing + '\n\n' + content, 'utf-8');
        }
      }
    }
    console.log(`  📁 Created/Updated: ${instructionsPath}`);
    return;
  }

  if (type === 'agent') {
    const content = readFileSync(join(ROOT, entryPath), 'utf-8');
    const agentsDir = join(dest, '.github', 'agents');

    if (!existsSync(agentsDir)) {
      mkdirSync(agentsDir, { recursive: true });
    }

    const agentFile = join(agentsDir, `${name}.agent.md`);
    if (!options.dryRun && (options.force || !existsSync(agentFile))) {
      writeFileSync(agentFile, content, 'utf-8');
      console.log(`  📁 Created: ${agentFile}`);
    } else if (options.dryRun) {
      console.log(`  📁 Would create: ${agentFile}`);
    }

    return;
  }

  if (type === 'mcp') {
    console.log(`  ℹ️  MCP servers for Copilot are configured via VS Code settings, not via file projection.`);
    console.log(`     Add the server configuration from ${entryPath} to your VS Code settings.json`);
    return;
  }

  if (type === 'plugin') {
    console.log(`  ℹ️  Plugin ${name} installed. Individual skills and agents projected to Copilot format.`);
    return;
  }
}