import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { join } from 'path';

describe('Registry', () => {
  it('should have valid registry.json at package root', () => {
    const registryPath = join(process.cwd(), 'registry.json');
    const content = readFileSync(registryPath, 'utf-8');
    const registry = JSON.parse(content);

    expect(registry).toHaveProperty('version');
    expect(registry).toHaveProperty('plugins');
    expect(registry).toHaveProperty('agents');
    expect(registry).toHaveProperty('skills');
    expect(registry).toHaveProperty('mcps');
    expect(Object.keys(registry.plugins).length).toBeGreaterThan(0);
    expect(Object.keys(registry.agents).length).toBeGreaterThan(0);
    expect(Object.keys(registry.skills).length).toBeGreaterThan(0);
    expect(Object.keys(registry.mcps).length).toBeGreaterThan(0);
  });

  it('should have devkit-spec plugin with commands', () => {
    const registryPath = join(process.cwd(), 'registry.json');
    const content = readFileSync(registryPath, 'utf-8');
    const registry = JSON.parse(content);

    expect(registry.plugins['devkit-spec']).toBeDefined();
    expect(registry.plugins['devkit-spec'].entryPath).toContain('plugins/devkit-spec');
  });

  it('should have collab-workflow plugin', () => {
    const registryPath = join(process.cwd(), 'registry.json');
    const content = readFileSync(registryPath, 'utf-8');
    const registry = JSON.parse(content);

    expect(registry.plugins['collab-workflow']).toBeDefined();
  });
});