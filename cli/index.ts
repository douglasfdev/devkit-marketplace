#!/usr/bin/env node
/**
 * AI Marketplace Agnostic CLI
 * Provider-agnostic installer for skills, agents, plugins, and MCP servers
 */

import { program } from 'commander';
import { readFileSync, existsSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join, resolve } from 'path';
import { listCommand } from './commands/list.js';
import { infoCommand } from './commands/info.js';
import { installCommand } from './commands/install.js';
import { validateCommand } from './commands/validate.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Find package root by walking up from __dirname to find registry.json
function findPackageRoot(startDir: string): string {
  let current = startDir;
  while (current !== resolve(current, '..')) {
    if (existsSync(join(current, 'registry.json'))) {
      return current;
    }
    current = resolve(current, '..');
  }
  // Fallback: assume standard structure
  return resolve(__dirname, '..', '..');
}


const ROOT = findPackageRoot(__dirname);

interface Registry {
  version: string;
  plugins: Record<string, RegistryEntry>;
  agents: Record<string, RegistryEntry>;
  skills: Record<string, RegistryEntry>;
  mcps: Record<string, RegistryEntry>;
}

interface RegistryEntry {
  name: string;
  displayName: string;
  description: string;
  version: string;
  type: 'plugin' | 'agent' | 'skill' | 'mcp';
  entryPath: string;
  tags: string[];
  targets: string[];
  dependencies?: Record<string, string[]>;
  capabilities?: string[];
  triggers?: string[];
  author?: string;
  license?: string;
  repository?: string;
  [key: string]: unknown;
}

function loadRegistry(): Registry {
  const registryPath = join(ROOT, 'registry.json');
  return JSON.parse(readFileSync(registryPath, 'utf-8'));
}

program
  .name('ai-marketplace')
  .description('Provider-agnostic AI marketplace for skills, agents, plugins, and MCP servers')
  .version('1.0.0')
  .option('--registry <path>', 'Path to registry.json', join(ROOT, 'registry.json'));

program
  .command('list')
  .description('List all available items in the marketplace')
  .option('-t, --type <type>', 'Filter by type: plugin, agent, skill, mcp')
  .option('--target <target>', 'Filter by target: claude, copilot, opencode, cursor, windsurf, codex, agents-md')
  .option('--tags <tags>', 'Comma-separated tags to filter')
  .option('--json', 'Output as JSON', false)
  .action(async (options) => {
    const registry = loadRegistry();
    await listCommand(registry, options);
  });

program
  .command('info <type:name>')
  .description('Show detailed information about an item')
  .action(async (spec: string, options) => {
    const registry = loadRegistry();
    await infoCommand(registry, spec, options);
  });

program
  .command('install <type:name>')
  .description('Install an item for a specific target')
  .requiredOption('--target <target>', 'Target provider: claude, copilot, opencode, cursor, windsurf, codex, agents-md')
  .option('--dest <path>', 'Destination directory (default: current working directory)', process.cwd())
  .option('--force', 'Overwrite existing files', false)
  .option('--dry-run', 'Show what would be installed without writing', false)
  .action(async (spec: string, options) => {
    const registry = loadRegistry();
    await installCommand(registry, spec, options);
  });

program
  .command('validate')
  .description('Validate registry integrity and all entry manifests')
  .action(async () => {
    const registry = loadRegistry();
    await validateCommand(registry, ROOT);
  });

program.parseAsync(process.argv).catch((err) => {
  console.error('Error:', err.message);
  process.exit(1);
});

// Export types and adapters for external use
export type { Registry, RegistryEntry, InstallOptions, Adapter } from './types/index.js';
export { installClaude } from './adapters/claude.js';
export { installCopilot } from './adapters/copilot.js';
export { installOpenCode } from './adapters/opencode.js';
export { installAgentsMd } from './adapters/agents-md.js';
