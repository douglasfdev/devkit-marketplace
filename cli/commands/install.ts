import { Registry, RegistryEntry, installClaude, installCopilot, installOpenCode, installAgentsMd, InstallOptions } from '../index.js';
import { readFileSync, writeFileSync, existsSync, mkdirSync, cpSync, readdirSync, statSync } from 'fs';
import { join, resolve, dirname, relative } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
// commands/ is one level deeper: cli/dist/commands -> cli/dist -> cli -> package root
const ROOT = resolve(__dirname, '..', '..', '..');

const ADAPTERS: Record<string, (entry: RegistryEntry, dest: string, options: InstallOptions) => Promise<void>> = {
  claude: installClaude,
  copilot: installCopilot,
  opencode: installOpenCode,
  'agents-md': installAgentsMd,
};

async function installPluginCommands(pluginName: string, dest: string, options: InstallOptions): Promise<void> {
  // Only for opencode target
  if (options.target !== 'opencode') return;

  const pluginCommandsPath = join(ROOT, 'plugins', pluginName, 'commands');
  if (!existsSync(pluginCommandsPath)) return;

  const destCommandsPath = join(dest, '.opencode', 'commands');

  // Copy all command directories/files
  const entries = readdirSync(pluginCommandsPath, { withFileTypes: true });
  for (const entry of entries) {
    const srcPath = join(pluginCommandsPath, entry.name);
    const destPath = join(destCommandsPath, entry.name);

    if (options.dryRun) {
      console.log(`  📁 Would create: ${destPath}`);
      continue;
    }

    if (!options.force && existsSync(destPath)) {
      console.log(`  ⚠️  Skipping existing: ${destPath}`);
      continue;
    }

    await copyRecursive(srcPath, destPath);
    console.log(`  📁 Created: ${destPath}`);
  }
}

async function copyRecursive(src: string, dest: string): Promise<void> {
  const stat = statSync(src);
  if (stat.isDirectory()) {
    if (!existsSync(dest)) {
      mkdirSync(dest, { recursive: true });
    }
    const entries = readdirSync(src, { withFileTypes: true });
    for (const entry of entries) {
      await copyRecursive(join(src, entry.name), join(dest, entry.name));
    }
  } else {
    const content = readFileSync(src, 'utf-8');
    writeFileSync(dest, content, 'utf-8');
  }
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
    target: options.target,
  };

  try {
    // For plugins, install dependencies first
    if (entry.type === 'plugin' && entry.dependencies) {
      for (const [depType, deps] of Object.entries(entry.dependencies as Record<string, string[]>)) {
        const depCategory = registry[depType as keyof Omit<Registry, 'version'>] as Record<string, RegistryEntry> | undefined;
        for (const dep of deps) {
          const depEntry = depCategory?.[dep];
          if (depEntry && depEntry.targets.includes(options.target)) {
            console.log(`  📦 Installing dependency: ${depType}:${dep}`);
            await adapter(depEntry, dest, installOptions);
          }
        }
      }
    }

    await adapter(entry, dest, installOptions);

    // Install plugin slash commands (for opencode)
    if (entry.type === 'plugin') {
      await installPluginCommands(entry.name, dest, installOptions);
    }

    console.log(`\n✅ Successfully installed ${entry.name} for ${options.target}`);
  } catch (error) {
    console.error(`\n❌ Installation failed: ${error}`);
    process.exit(1);
  }
}