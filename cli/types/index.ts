export interface Registry {
  version: string;
  plugins: Record<string, RegistryEntry>;
  agents: Record<string, RegistryEntry>;
  skills: Record<string, RegistryEntry>;
  mcps: Record<string, RegistryEntry>;
}

export interface RegistryEntry {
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

export interface InstallOptions {
  force: boolean;
  dryRun: boolean;
  registry: Registry;
  root: string;
  target: string;
}

export interface Adapter {
  install: (entry: RegistryEntry, dest: string, options: InstallOptions) => Promise<void>;
  uninstall?: (entry: RegistryEntry, dest: string) => Promise<void>;
}