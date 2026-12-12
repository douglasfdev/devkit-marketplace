import { Registry, RegistryEntry } from '../index.js';

export async function infoCommand(registry: Registry, spec: string, _options: Record<string, unknown>): Promise<void> {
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

  console.log(`\n📋 ${entry.displayName} (${entry.name}@${entry.version})`);
  console.log('═'.repeat(60));
  console.log(`\n${entry.description}\n`);
  console.log(`Type:      ${entry.type}`);
  console.log(`Category:  ${type}s`);
  console.log(`Entry:     ${entry.entryPath}`);
  console.log(`Targets:   ${entry.targets.join(', ')}`);
  console.log(`Tags:      ${entry.tags.join(', ')}`);

  if (entry.dependencies) {
    console.log('\nDependencies:');
    for (const [depType, deps] of Object.entries(entry.dependencies as Record<string, string[]>)) {
      console.log(`  ${depType}: ${deps.join(', ')}`);
    }
  }

  if (entry.capabilities) {
    console.log('\nCapabilities:');
    for (const cap of entry.capabilities as string[]) {
      console.log(`  • ${cap}`);
    }
  }

  if (entry.triggers) {
    console.log('\nTriggers:');
    for (const trigger of entry.triggers as string[]) {
      console.log(`  • ${trigger}`);
    }
  }

  console.log(`\nAuthor:    ${entry.author}`);
  console.log(`License:   ${entry.license}`);
  if (entry.repository) console.log(`Repo:      ${entry.repository}`);
  console.log();
}