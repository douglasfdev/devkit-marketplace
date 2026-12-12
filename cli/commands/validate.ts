import { Registry, RegistryEntry } from '../index.js';
import { readFileSync, existsSync } from 'fs';
import { join, resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
// commands/ is one level deeper: cli/dist/commands -> cli/dist -> cli -> package root
const ROOT = resolve(__dirname, '..', '..', '..');

export async function validateCommand(registry: Registry): Promise<void> {
  console.log('\n🔍 Validating registry integrity...\n');

  let errors = 0;
  let warnings = 0;

  const allEntries = [
    ...Object.entries(registry.plugins).map(([k, v]) => ({ ...v, key: k, category: 'plugins' })),
    ...Object.entries(registry.agents).map(([k, v]) => ({ ...v, key: k, category: 'agents' })),
    ...Object.entries(registry.skills).map(([k, v]) => ({ ...v, key: k, category: 'skills' })),
    ...Object.entries(registry.mcps).map(([k, v]) => ({ ...v, key: k, category: 'mcps' })),
  ];

  const validTargets = ['claude', 'copilot', 'opencode', 'cursor', 'windsurf', 'codex', 'agents-md'];
  const validTypes = ['plugin', 'agent', 'skill', 'mcp'];

  for (const entry of allEntries) {
    // Validate entry path exists
    const entryPath = join(ROOT, entry.entryPath);
    if (!existsSync(entryPath)) {
      console.error(`❌ [${entry.category}/${entry.name}] Entry path not found: ${entry.entryPath}`);
      errors++;
    } else {
      console.log(`✅ [${entry.category}/${entry.name}] Entry path exists`);
    }

    // Validate type
    if (!validTypes.includes(entry.type)) {
      console.error(`❌ [${entry.category}/${entry.name}] Invalid type: ${entry.type}`);
      errors++;
    }

    // Validate targets
    for (const target of entry.targets) {
      if (!validTargets.includes(target)) {
        console.warn(`⚠️  [${entry.category}/${entry.name}] Unknown target: ${target}`);
        warnings++;
      }
    }

    // Validate required fields
    const requiredFields = ['name', 'displayName', 'description', 'version', 'type', 'entryPath', 'tags', 'targets'];
    for (const field of requiredFields) {
      if (!(field in entry) || !entry[field as keyof typeof entry]) {
        console.error(`❌ [${entry.category}/${entry.name}] Missing required field: ${field}`);
        errors++;
      }
    }

    // Validate version format (semver)
    if (entry.version && !/^\d+\.\d+\.\d+(-[\w.]+)?(\+[\w.]+)?$/.test(entry.version)) {
      console.warn(`⚠️  [${entry.category}/${entry.name}] Version not semver-compliant: ${entry.version}`);
      warnings++;
    }

    // Validate dependencies reference existing entries
    if (entry.dependencies) {
      for (const [depType, deps] of Object.entries(entry.dependencies as Record<string, string[]>)) {
        const depCategory = depType === 'skills' ? 'skills' : depType === 'agents' ? 'agents' : depType === 'mcps' ? 'mcps' : null;
        if (depCategory) {
          const categoryRegistry = registry[depCategory as keyof Omit<Registry, 'version'>] as Record<string, RegistryEntry> | undefined;
          for (const dep of deps) {
            if (!categoryRegistry?.[dep]) {
              console.error(`❌ [${entry.category}/${entry.name}] Missing dependency: ${depType}:${dep}`);
              errors++;
            }
          }
        }
      }
    }

    // Validate manifest file content
    if (existsSync(entryPath)) {
      try {
        const content = readFileSync(entryPath, 'utf-8');
        if (entry.type === 'skill' && entryPath.endsWith('SKILL.md')) {
          validateSkillManifest(content, entry, (msg) => { console.error(msg); errors++; });
        } else if (entry.type === 'plugin' && entryPath.endsWith('plugin.json')) {
          validatePluginManifest(content, entry, (msg) => { console.error(msg); errors++; });
        } else if (entry.type === 'mcp' && entryPath.endsWith('.json')) {
          validateMCPManifest(content, entry, (msg) => { console.error(msg); errors++; });
        } else if (entry.type === 'agent' && entryPath.endsWith('.md')) {
          validateAgentManifest(content, entry, (msg) => { console.error(msg); errors++; });
        }
      } catch (e) {
        console.error(`❌ [${entry.category}/${entry.name}] Failed to read manifest: ${e}`);
        errors++;
      }
    }
  }

  console.log('\n' + '═'.repeat(60));
  if (errors === 0 && warnings === 0) {
    console.log('✅ All validations passed!');
  } else {
    console.log(`Results: ${errors} error(s), ${warnings} warning(s)`);
    if (errors > 0) process.exit(1);
  }
}

function validateSkillManifest(content: string, entry: RegistryEntry, onError: (msg: string) => void): void {
  if (!content.includes('---')) {
    onError(`❌ [skills/${entry.name}] SKILL.md missing YAML frontmatter`);
  }
  const frontmatterMatch = content.match(/^---([\s\S]*?)---/);
  if (frontmatterMatch) {
    const fm = frontmatterMatch[1];
    const required = ['name', 'description', 'version', 'triggers', 'tags'];
    for (const field of required) {
      if (!fm.includes(`${field}:`)) {
        onError(`❌ [skills/${entry.name}] Missing frontmatter field: ${field}`);
      }
    }
  }
}

function validatePluginManifest(content: string, entry: RegistryEntry, onError: (msg: string) => void): void {
  try {
    const manifest = JSON.parse(content);
    const required = ['name', 'version', 'description', 'skills', 'agents', 'mcps'];
    for (const field of required) {
      if (!manifest[field]) {
        onError(`❌ [plugins/${entry.name}] Missing plugin.json field: ${field}`);
      }
    }
  } catch {
    onError(`❌ [plugins/${entry.name}] Invalid JSON in plugin.json`);
  }
}

function validateMCPManifest(content: string, entry: RegistryEntry, onError: (msg: string) => void): void {
  try {
    const manifest = JSON.parse(content);
    const required = ['name', 'version', 'command', 'args'];
    for (const field of required) {
      if (!manifest[field]) {
        onError(`❌ [mcps/${entry.name}] Missing mcp field: ${field}`);
      }
    }
  } catch {
    onError(`❌ [mcps/${entry.name}] Invalid JSON in MCP manifest`);
  }
}

function validateAgentManifest(content: string, entry: RegistryEntry, onError: (msg: string) => void): void {
  if (!content.includes('---')) {
    onError(`❌ [agents/${entry.name}] Agent manifest missing YAML frontmatter`);
  }
}