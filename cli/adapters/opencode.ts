import { RegistryEntry, InstallOptions } from '../types/index.js';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { join, resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const ROOT = resolve(__dirname, '..', '..');

export async function installOpenCode(entry: RegistryEntry, dest: string, options: InstallOptions): Promise<void> {
  const { name, displayName, description, type, entryPath, tags, triggers } = entry;

  // OpenCode uses .opencode/skills/ for skills
  // and opencode.json for configuration

  if (type === 'skill') {
    const content = readFileSync(join(ROOT, entryPath), 'utf-8');
    const skillPath = join(dest, '.opencode', 'skills', name);

    if (!existsSync(skillPath)) {
      mkdirSync(skillPath, { recursive: true });
    }

    const skillFile = join(skillPath, 'SKILL.md');
    if (!options.dryRun && (options.force || !existsSync(skillFile))) {
      writeFileSync(skillFile, content, 'utf-8');
      console.log(`  📁 Created: ${skillFile}`);
    } else if (options.dryRun) {
      console.log(`  📁 Would create: ${skillFile}`);
    }

    return;
  }

  if (type === 'agent') {
    const content = readFileSync(join(ROOT, entryPath), 'utf-8');
    const skillPath = join(dest, '.opencode', 'skills', name);

    if (!existsSync(skillPath)) {
      mkdirSync(skillPath, { recursive: true });
    }

    const skillFile = join(skillPath, 'SKILL.md');
    if (!options.dryRun && (options.force || !existsSync(skillFile))) {
      writeFileSync(skillFile, content, 'utf-8');
      console.log(`  📁 Created: ${skillFile}`);
    } else if (options.dryRun) {
      console.log(`  📁 Would create: ${skillFile}`);
    }

    return;
  }

  if (type === 'mcp') {
    const manifestPath = join(dest, 'opencode.json');
    const manifest = readFileSync(join(ROOT, entryPath), 'utf-8');
    const mcpConfig = JSON.parse(manifest);

    if (!options.dryRun) {
      let existing: Record<string, unknown> = {};
      if (existsSync(manifestPath)) {
        existing = JSON.parse(readFileSync(manifestPath, 'utf-8'));
      }

      if (!existing.mcp) existing.mcp = { servers: {} };
      if (!(existing.mcp as Record<string, unknown>).servers) {
        (existing.mcp as Record<string, unknown>).servers = {};
      }

      (existing.mcp as Record<string, { servers: Record<string, unknown> }>).servers[name] = mcpConfig;

      writeFileSync(manifestPath, JSON.stringify(existing, null, 2), 'utf-8');
    }
    console.log(`  📁 Created/Updated: ${manifestPath}`);
    return;
  }

  if (type === 'plugin') {
    console.log(`  ℹ️  Plugin ${name} installed. Individual skills and agents projected to OpenCode format.`);
    return;
  }
}