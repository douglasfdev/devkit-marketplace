---
name: spec-change-impact
displayName: Specification Change Impact Analysis
description: Analyzes impact of specification changes: breaking change detection, consumer impact assessment, migration guide generation, and deprecation management.
version: 1.0.0
type: skill
tags:
  - breaking-changes
  - impact-analysis
  - migration
  - deprecation
  - versioning
  - semver
  - sdd
triggers:
  - "breaking changes"
  - "impact analysis"
  - "spec diff"
  - "migration guide"
  - "deprecation"
  - "version bump"
targets:
  - claude
  - copilot
  - opencode
  - cursor
  - windsurf
  - codex
  - agents-md
author: DevKit Team
license: MIT
---

# Specification Change Impact Analysis Skill

## Pipeline Gate Enforcement

**Independent Analysis Tool** — This skill does not own a pipeline gate but **respects pipeline state**.

Before analyzing impact, this skill checks:
- Spec files exist for both versions being compared
- If analyzing a spec in progress: reads pipeline state to understand current gate status
- Does NOT block other gates — can run anytime for analysis

After analysis, this skill:
- Outputs breaking change report, migration guide
- Does NOT modify pipeline state (informational only)
- Can be used before Gate 3 (validation) to preview impact of proposed changes

```bash
# User invokes
/devkit-spec/impact analyze --from SPEC-042@v1 --to SPEC-042@v2

# Skill checks: both spec versions exist
# Skill runs analysis regardless of pipeline state
# Output includes: breaking changes, consumer impact, migration guide
```

## Purpose
Provides comprehensive analysis of specification changes, detecting breaking changes, assessing consumer impact, generating migration guides, and managing deprecation lifecycles.

## Change Classification

### Breaking Changes (Major Version)
| Category | Examples | Detection |
|----------|----------|-----------|
| **Removed** | Endpoint, field, enum value, parameter | `openapi-diff` |
| **Type Changed** | `string` → `integer`, `array` → `object` | Schema comparison |
| **Required Added** | New required field/parameter | Required field diff |
| **Constraint Tightened** | `minLength: 1` → `minLength: 5`, new `enum` | Validator comparison |
| **Response Removed** | 200 response removed, new 4xx | Response code diff |
| **Behavior Changed** | Sync → Async, idempotency removed | Semantic analysis |

### Non-Breaking Changes (Minor Version)
| Category | Examples |
|----------|----------|
| **Added** | New endpoint, optional field, new enum value, new response code |
| **Constraint Relaxed** | `maxLength: 100` → `maxLength: 200`, removed `pattern` |
| **Deprecated** | Field/endpoint marked `deprecated: true` |
| **Documentation** | Description, examples, summary changes |

### Patch Changes
- Typo fixes, formatting, description improvements
- Example updates
- Comment changes

## Analysis Commands

### CLI Usage
```bash
# Compare two spec versions
devkit-spec diff specs/SPEC-042.md@v1 specs/SPEC-042.md@v2

# Compare against git history
devkit-spec diff specs/SPEC-042.md --since v1.0.0

# Compare against main branch
devkit-spec diff specs/SPEC-042.md --base main

# Output formats
devkit-spec diff SPEC-042.md@v1 SPEC-042.md@v2 --format json
devkit-spec diff SPEC-042.md@v1 SPEC-042.md@v2 --format markdown
devkit-spec diff SPEC-042.md@v1 SPEC-042.md@v2 --format html

# Generate migration guide
devkit-spec migrate SPEC-042.md@v1 SPEC-042.md@v2 --output docs/migrations/SPEC-042-v2.md

# Check consumer impact
devkit-spec impact SPEC-042.md@v2 --consumers order-service,notification-service
```

### CI Integration
```yaml
# .github/workflows/spec-change-impact.yml
name: Spec Change Impact
on:
  pull_request:
    paths: ['specs/**/*.md', 'specs/**/*.yaml']
jobs:
  impact:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with: { fetch-depth: 0 }
      - run: npx devkit-spec diff specs/ --base main --format json > impact.json
      - run: npx devkit-spec migrate specs/ --base main --output docs/migrations/
      - name: Comment PR with impact
        uses: actions/github-script@v7
        with:
          script: |
            const fs = require('fs');
            const impact = JSON.parse(fs.readFileSync('impact.json'));
            const breaking = impact.filter(c => c.severity === 'breaking');
            if (breaking.length > 0) {
              await github.rest.issues.createComment({
                issue_number: context.payload.pull_request.number,
                owner: context.repo.owner,
                repo: context.repo.repo,
                body: `⚠️ **Breaking Changes Detected** (${breaking.length})\n\n` +
                  breaking.map(c => `- **${c.path}**: ${c.description}`).join('\n') +
                  '\n\nRequires major version bump and migration guide.'
              });
            }
```

## Breaking Change Detection Engine

### OpenAPI Diff Algorithm
```typescript
// Core diff logic (simplified)
interface Change {
  path: string;           // JSON Pointer path
  severity: 'breaking' | 'non-breaking' | 'patch';
  category: 'removed' | 'added' | 'changed' | 'deprecated';
  description: string;
  before?: unknown;
  after?: unknown;
  migrationHint?: string;
}

function detectBreakingChanges(oldSpec: OpenAPI, newSpec: OpenAPI): Change[] {
  const changes: Change[] = [];

  // 1. Path/Endpoint changes
  changes.push(...diffPaths(oldSpec.paths, newSpec.paths));

  // 2. Schema changes
  changes.push(...diffSchemas(oldSpec.components?.schemas, newSpec.components?.schemas));

  // 3. Parameter changes
  changes.push(...diffParameters(oldSpec.components?.parameters, newSpec.components?.parameters));

  // 4. Response changes
  changes.push(...diffResponses(oldSpec, newSpec));

  // 5. Security requirement changes
  changes.push(...diffSecurity(oldSpec, newSpec));

  return changes;
}

function diffSchemas(oldSchemas, newSchemas): Change[] {
  const changes: Change[] = [];
  const allKeys = new Set([...Object.keys(oldSchemas || {}), ...Object.keys(newSchemas || {})]);

  for (const key of allKeys) {
    const oldSchema = oldSchemas?.[key];
    const newSchema = newSchemas?.[key];

    if (!oldSchema && newSchema) {
      changes.push({ path: `#/components/schemas/${key}`, severity: 'non-breaking', category: 'added', description: `Schema ${key} added` });
    } else if (oldSchema && !newSchema) {
      changes.push({ path: `#/components/schemas/${key}`, severity: 'breaking', category: 'removed', description: `Schema ${key} removed` });
    } else if (oldSchema && newSchema) {
      changes.push(...diffSchema(oldSchema, newSchema, `#/components/schemas/${key}`));
    }
  }
  return changes;
}

function diffSchema(oldS, newS, path): Change[] {
  const changes: Change[] = [];

  // Type changes
  if (oldS.type !== newS.type) {
    changes.push({ path: `${path}/type`, severity: 'breaking', category: 'changed', description: `Type changed: ${oldS.type} → ${newS.type}`, before: oldS.type, after: newS.type });
  }

  // Required fields
  const oldRequired = new Set(oldS.required || []);
  const newRequired = new Set(newS.required || []);
  for (const req of newRequired) {
    if (!oldRequired.has(req)) {
      changes.push({ path: `${path}/required/${req}`, severity: 'breaking', category: 'added', description: `Required field added: ${req}` });
    }
  }
  for (const req of oldRequired) {
    if (!newRequired.has(req)) {
      changes.push({ path: `${path}/required/${req}`, severity: 'non-breaking', category: 'removed', description: `Required field removed: ${req}` });
    }
  }

  // Properties
  changes.push(...diffProperties(oldS.properties, newS.properties, path));

  // Enum changes
  if (oldS.enum && newS.enum) {
    const oldEnum = new Set(oldS.enum);
    const newEnum = new Set(newS.enum);
    for (const val of oldEnum) {
      if (!newEnum.has(val)) {
        changes.push({ path: `${path}/enum`, severity: 'breaking', category: 'removed', description: `Enum value removed: ${val}` });
      }
    }
  }

  // Constraint tightening
  if (oldS.minLength != null && newS.minLength != null && newS.minLength > oldS.minLength) {
    changes.push({ path: `${path}/minLength`, severity: 'breaking', category: 'changed', description: `minLength increased: ${oldS.minLength} → ${newS.minLength}` });
  }
  if (oldS.maxLength != null && newS.maxLength != null && newS.maxLength < oldS.maxLength) {
    changes.push({ path: `${path}/maxLength`, severity: 'breaking', category: 'changed', description: `maxLength decreased: ${oldS.maxLength} → ${newS.maxLength}` });
  }
  if (oldS.pattern && newS.pattern && newS.pattern !== oldS.pattern) {
    changes.push({ path: `${path}/pattern`, severity: 'breaking', category: 'changed', description: `Pattern changed: ${oldS.pattern} → ${newS.pattern}` });
  }

  return changes;
}
```

## Consumer Impact Assessment

### Consumer Registry
```json
// .devkit-spec/consumers.json
{
  "consumers": [
    {
      "name": "order-service",
      "type": "internal",
      "contact": "team-orders@example.com",
      "specs": ["SPEC-042", "SPEC-015"],
      "version": "1.2.0",
      "lastVerified": "2026-01-10"
    },
    {
      "name": "mobile-app",
      "type": "external",
      "contact": "mobile-team@example.com",
      "specs": ["SPEC-042"],
      "version": "3.1.0",
      "lastVerified": "2026-01-05"
    }
  ]
}
```

### Impact Report
```
📊 Consumer Impact Analysis: SPEC-042 v1.0.0 → v2.0.0

Consumers Affected: 2

├── order-service (internal) - v1.2.0
│   ├── Breaking Changes: 3
│   │   ├── POST /payments: required field 'metadata' added
│   │   │   └── Migration: Add empty object {} to all calls
│   │   ├── PaymentResponse.status: enum value 'refunded' added
│   │   │   └── Impact: LOW (non-breaking for consumers)
│   │   └── GET /payments/{id}: response field 'metadata' removed
│   │       └── Migration: Remove metadata handling
│   ├── Non-Breaking: 2
│   └── Recommended Action: Coordinate deploy, update client SDK

└── mobile-app (external) - v3.1.0
    ├── Breaking Changes: 1
    │   └── POST /payments: required field 'metadata' added
    │       └── Migration: Update app to send metadata (feature flag)
    ├── Non-Breaking: 2
    └── Recommended Action: 90-day deprecation window, SDK v2 release
```

## Migration Guide Generation

### Template
```markdown
# Migration Guide: SPEC-042 v1 → v2

## Overview
- **Specification**: Payment API
- **From Version**: 1.0.0
- **To Version**: 2.0.0
- **Release Date**: 2026-01-15
- **Breaking Changes**: 3

## Breaking Changes

### 1. Required Field Added: `metadata` on PaymentRequest
**Location**: `POST /payments` request body
**Impact**: All consumers must include `metadata` field (can be empty object)
**Migration**:
```typescript
// Before (v1)
await client.createPayment({ amount: 5000, currency: 'USD', paymentMethodId: '...' });

// After (v2)
await client.createPayment({ 
  amount: 5000, 
  currency: 'USD', 
  paymentMethodId: '...',
  metadata: {}  // NEW: Required, can be empty
});
```
**Timeline**: Required immediately for v2. Provide v1 compatibility layer for 90 days.

### 2. Response Field Removed: `metadata` from PaymentResponse
**Location**: `GET /payments/{id}` response
**Impact**: Consumers reading `payment.metadata` will get undefined
**Migration**: Remove all references to `payment.metadata`

### 3. New Enum Value: `refunded` in PaymentStatus
**Location**: `PaymentResponse.status` enum
**Impact**: Non-breaking (addition only), but consumers should handle new state
**Migration**: Add handling for `status === 'refunded'` in UI/logic

## Non-Breaking Changes
- Added `GET /payments/{id}/refunds` endpoint
- Added `captureAt` field to PaymentResponse (optional)

## Deprecation Schedule
| Feature | Deprecated In | Removed In | Migration Deadline |
|---------|---------------|------------|-------------------|
| v1 API (no metadata) | v2.0.0 | v3.0.0 | 2026-04-15 |

## Testing Migration
```bash
# Run contract tests against v2 spec
npm run test:contract -- --spec-version=v2

# Verify consumer compatibility
npx pact-verifier --provider-base-url=http://staging-payments --pact-url=...
```

## Support
- **Internal Consumers**: #payments-team Slack, team-payments@example.com
- **External Consumers**: API Support Portal, api-support@example.com
```

## Deprecation Management

### Deprecation Policy
```json
{
  "deprecationWindow": "90d",
  "versioningStrategy": "semver",
  "autoDeprecateOnBreaking": true,
  "notifyConsumers": true,
  "compatibilityLayer": {
    "enabled": true,
    "duration": "90d",
    "strategy": "adapter"  // adapter | proxy | dual-write
  }
}
```

### Deprecation Headers (Auto-generated)
```typescript
// Generated middleware adds deprecation headers
app.use((req, res, next) => {
  if (req.path.startsWith('/v1/')) {
    res.set({
      'Deprecation': 'true',
      'Sunset': 'Wed, 15 Apr 2026 00:00:00 GMT',
      'Link': '<https://api.example.com/v2/payments>; rel="successor-version"'
    });
  }
  next();
});
```

## Configuration
```json
{
  "breakingChangeDetection": true,
  "consumerNotification": true,
  "versioningStrategy": "semver",
  "deprecationWindow": "90d",
  "consumerRegistry": ".devkit-spec/consumers.json",
  "migrationGuideTemplate": "templates/migration-guide.md",
  "autoGenerateMigrationGuide": true,
  "compatibilityLayer": {
    "enabled": true,
    "duration": "90d"
  }
}
```

## Integration Points

### With `spec-authoring`
Warns author about breaking changes during editing.

### With `spec-validation`
Fails validation on undocumented breaking changes.

### With `spec-to-code`
Regenerates code with migration adapters.

### With `contract-testing`
Verifies consumers against new spec version.

### With `trace-docs`
Documents change history in traceability matrix.

## Example Invocation
> "Analyze the impact of changes in SPEC-042 between v1.0.0 and current draft. Generate a migration guide for consumers. Check impact on order-service and mobile-app. Create GitHub PR comment with breaking changes summary."

## Delegation
- Uses `openapi-diff`, `json-schema-diff` under the hood
- Delegates to `git-context` MCP for consumer version detection
- Integrates with `spec-reviewer` agent for breaking change approval gates