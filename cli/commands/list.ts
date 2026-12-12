import { Registry, RegistryEntry } from '../index.js';

export async function listCommand(registry: Registry, options: { type?: string; target?: string; tags?: string; json?: boolean }): Promise<void> {
  const allEntries = [
    ...Object.entries(registry.plugins).map(([k, v]) => ({ ...v, key: k, category: 'plugins' })),
    ...Object.entries(registry.agents).map(([k, v]) => ({ ...v, key: k, category: 'agents' })),
    ...Object.entries(registry.skills).map(([k, v]) => ({ ...v, key: k, category: 'skills' })),
    ...Object.entries(registry.mcps).map(([k, v]) => ({ ...v, key: k, category: 'mcps' })),
  ];

  let filtered = allEntries;

  if (options.type) {
    filtered = filtered.filter(e => e.type === options.type);
  }

  if (options.target) {
    filtered = filtered.filter(e => e.targets.includes(options.target!));
  }

  if (options.tags) {
    const tagList = options.tags.split(',').map(t => t.trim().toLowerCase());
    filtered = filtered.filter(e => tagList.some(tag => e.tags.map(t => t.toLowerCase()).includes(tag)));
  }

  if (filtered.length === 0) {
    if (options.json) {
      console.log(JSON.stringify({ plugins: [], agents: [], skills: [], mcps: [] }, null, 2));
    } else {
      console.log('No items found matching criteria.');
    }
    return;
  }

  if (options.json) {
    const output = {
      plugins: filtered.filter(e => e.category === 'plugins'),
      agents: filtered.filter(e => e.category === 'agents'),
      skills: filtered.filter(e => e.category === 'skills'),
      mcps: filtered.filter(e => e.category === 'mcps'),
    };
    console.log(JSON.stringify(output, null, 2));
    return;
  }

  console.log(`\n📦 AI Marketplace - ${filtered.length} item(s) found\n`);

  const byCategory = new Map<string, typeof filtered>();
  for (const entry of filtered) {
    const cat = entry.category;
    if (!byCategory.has(cat)) byCategory.set(cat, []);
    byCategory.get(cat)!.push(entry);
  }

  for (const [category, entries] of byCategory) {
    console.log(`\n${category.toUpperCase()}:`);
    console.log('─'.repeat(60));
    for (const entry of entries) {
      const tags = entry.tags.slice(0, 4).join(', ') + (entry.tags.length > 4 ? '...' : '');
      console.log(`  ${entry.name}@${entry.version}`);
      console.log(`    ${entry.displayName}`);
      console.log(`    ${entry.description}`);
      console.log(`    Tags: ${tags}`);
      console.log(`    Targets: ${entry.targets.join(', ')}`);
      console.log();
    }
  }
}