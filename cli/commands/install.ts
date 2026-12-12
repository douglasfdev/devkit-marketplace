import { Registry, RegistryEntry } from '../index.js';
import { readFileSync, writeFileSync, existsSync, mkdirSync, cpSync } from 'fs';
import { join, resolve, dirname, relative } from 'path';
import { fileURLToPath } from 'url';
import { claudeAdapter } from '../adapters/claude.js';
import { copilotAdapter } from '../adapters/copilot.js';
import { opencodeAdapter } from '../adapters/opencode.js';
import { agentsMdAdapter } from '../adapters/agents-md.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const ROOT = resolve(__dirname, '..', '..');

const ADAPTERS: Record<string, Adapter> = {
  claude: claudeAdapter,
  copilot: copilotAdapter,
  opencode: opencodeAdapter,
  'agents-md': agentsMdAdapter,
};

interface Adapter {
  install: (entry: RegistryEntry, dest: string, options: InstallOptions) => Promise<void>;
  uninstall?: (entry: RegistryEntry, dest: string) => Promise<void>;
}

interface InstallOptions {
  force: boolean;
  dryRun: boolean;
  registry: Registry;
  root: string;
}

export async function installCommand(
  registry: Registry,
  spec: string,
  options: { target: string; dest: string; force: boolean; dryRun: boolean }
): Promise<void> {
  const [type, name] = spec.split(':');
  if (!type || !name) {
    console.error('Invalid format. Use: type:name (e.g., plugin:collab-workflow, skill:spec-first)');
    process.exit(1);
  }

  const categoryMap: Record<string, Record<string, RegistryEntry>> = {
    plugin: registry.plugins,
    agent: registry.agents,
    skill: registry.skills,
    mcp: registry.mcps,
  };

  const category = categoryMap[type];
  if (!category) {
    console.error(`Unknown type: ${type}. Valid types: plugin, agent, skill, mcp`);
    process.exit(1);
  }

  const entry = category[name];
  if (!entry) {
    console.error(`${type}:${name} not found in registry`);
    process.exit(1);
  }

  if (!entry.targets.includes(options.target)) {
    console.error(`Item ${type}:${name} does not support target: ${options.target}`);
    console.error(`Supported targets: ${entry.targets.join(', ')}`);
    process.exit(1);
  }

  const adapter = ADAPTERS[options.target];
  if (!adapter) {
    console.error(`No adapter available for target: ${options.target}`);
    console.error(`Available targets: ${Object.keys(ADAPTERS).join(', ')}`);
    process.exit(1);
  }

  const dest = resolve(options.dest);
  console.log(`\n📥 Installing ${entry.displayName} (${entry.name}@${entry.version}) for ${options.target}`);
  console.log(`Destination: ${dest}`);
  if (options.dryRun) console.log('🔍 DRY RUN - no files will be written\n');

  const installOptions: InstallOptions = {
    force: options.force,
    dryRun: options.dryRun,
    registry,
    root: ROOT,
  };

  try {
    // For plugins, install dependencies first
    if (entry.type === 'plugin' && entry.dependencies) {
      for (const [depType, deps] of Object.entries(entry.dependencies as Record<string, string[]>)) {
        for (const dep of deps) {
          const depEntry = registry[depType as keyof typeof registry][dep];
          if (depEntry && depEntry.targets.includes(options.target)) {
            console.log(`  📦 Installing dependency: ${depType}:${dep}`);
            await adapter.install(depEntry, dest, installOptions);
          }
        }
      }
    }

    await adapter.install(entry, dest, installOptions);
    console.log(`\n✅ Successfully installed ${entry.name} for ${options.target}`);
  } catch (error) {
    console.error(`\n❌ Installation failed: ${error}`);
    process.exit(1);
  }
}