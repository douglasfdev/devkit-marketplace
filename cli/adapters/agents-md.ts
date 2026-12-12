import { RegistryEntry, InstallOptions } from '../types/index.js';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { join, resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
// adapters/ is one level deeper: cli/dist/adapters -> cli/dist -> cli -> package root
const ROOT = resolve(__dirname, '..', '..', '..');

const MANAGED_SECTION_START = '<!-- AI-MARKETPLACE:MANAGED-START -->';
const MANAGED_SECTION_END = '<!-- AI-MARKETPLACE:MANAGED-END -->';

export async function installAgentsMd(entry: RegistryEntry, dest: string, options: InstallOptions): Promise<void> {
  const { name, displayName, description, type, entryPath, tags, triggers } = entry;

  const agentsMdPath = join(dest, 'AGENTS.md');

  // Read existing AGENTS.md or create empty
  let existingContent = '';
  if (existsSync(agentsMdPath)) {
    existingContent = readFileSync(agentsMdPath, 'utf-8');
  }

  // Extract the managed section
  const managedSection = generateManagedSection(entry);

  let newContent: string;
  if (existingContent.includes(MANAGED_SECTION_START) && existingContent.includes(MANAGED_SECTION_END)) {
    // Replace existing managed section
    const beforeStart = existingContent.substring(0, existingContent.indexOf(MANAGED_SECTION_START));
    const afterEnd = existingContent.substring(existingContent.indexOf(MANAGED_SECTION_END) + MANAGED_SECTION_END.length);
    newContent = beforeStart + managedSection + afterEnd;
  } else {
    // Append managed section at the end
    newContent = existingContent.trimEnd() + '\n\n' + managedSection + '\n';
  }

  if (!options.dryRun) {
    writeFileSync(agentsMdPath, newContent, 'utf-8');
    console.log(`  📁 Updated: ${agentsMdPath}`);
  } else {
    console.log(`  📁 Would update: ${agentsMdPath}`);
  }
}

function generateManagedSection(entry: RegistryEntry): string {
  const { name, displayName, description, type, entryPath, tags, triggers, version } = entry;
  const content = readFileSync(join(ROOT, entryPath), 'utf-8');

  let section = `${MANAGED_SECTION_START}\n`;
  section += `## ${displayName} (${name}@${version})\n\n`;
  section += `${description}\n\n`;

  if (type === 'skill') {
    section += `### Skill: ${name}\n\n`;
    section += `**Triggers:** ${triggers?.join(', ') || 'N/A'}\n\n`;
    section += `**Tags:** ${tags.join(', ')}\n\n`;
    section += content;
  } else if (type === 'agent') {
    section += `### Agent: ${name}\n\n`;
    section += content;
  } else if (type === 'mcp') {
    section += `### MCP Server: ${name}\n\n`;
    section += `\`\`\`json\n${content}\n\`\`\`\n`;
  } else if (type === 'plugin') {
    section += `### Plugin: ${name}\n\n`;
    section += `This plugin bundles multiple skills, agents, and MCP servers. See individual entries below.\n`;
  }

  section += `\n${MANAGED_SECTION_END}`;
  return section;
}