---
name: spec-to-code
displayName: Specification to Code Generation
description: Generates type-safe code, server stubs, client SDKs, and validation middleware from approved specifications. Supports TypeScript, Python, Go, Rust, Java, and more.
version: 1.0.0
type: skill
tags:
  - code-generation
  - typescript
  - python
  - go
  - rust
  - java
  - openapi
  - asyncapi
  - sdd
triggers:
  - "generate code"
  - "generate types"
  - "generate client"
  - "generate server"
  - "codegen"
  - "spec to code"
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

# Specification to Code Generation Skill

## Pipeline Gate Enforcement

**Gate 5: Code Generated** — This skill owns Gate 5. **Requires Gates 1-4 passed** (spec authored, tasks defined, governance validated, ADRs accepted).

Before generating code, this skill checks:
- Gate 1: Spec has `status: approved`
- Gate 2: Tasks defined in `.devkit-spec/tasks-{SPEC}.json`
- Gate 3: Validation passed (`.devkit-spec/validation-{SPEC}.json` exists, no errors)
- Gate 4: Required ADRs have `status: accepted` (checked via spec frontmatter `relatedAdrs`)

If any gate missing: **BLOCKS** with message listing exactly which gates to complete.

After successful generation, this skill:
- Outputs code to `.devkit-spec/generated/` (staging area)
- Records gate 5 as "passed" in `.devkit-spec/pipeline-state-{SPEC}.json` with file count, reviewedBy
- Enables next gate: `/devkit-spec/test` (Gate 6)

```bash
# User invokes
/devkit-spec/generate SPEC-042 --lang typescript,python

# Skill checks pipeline-state.json:
#   gate 1: { status: "passed" } ✓
#   gate 2: { status: "passed", taskCount: 12 } ✓
#   gate 3: { status: "passed", rulesets: [...] } ✓
#   gate 4: { status: "passed", adrs: ["ADR-012"] } ✓
# If any missing → BLOCKS with specific commands
```
Transforms approved specifications into production-ready code artifacts. Ensures implementation matches specification exactly through generated types, validators, and contracts.

## Supported Generators

| Language | OpenAPI Generator | AsyncAPI Generator | JSON Schema Generator |
|----------|-------------------|-------------------|----------------------|
| **TypeScript** | `openapi-typescript`, `openapi-generator` | `asyncapi-typescript-generator` | `json-schema-to-typescript` |
| **Python** | `datamodel-code-generator`, `openapi-generator` | `asyncapi-python-generator` | `datamodel-code-generator` |
| **Go** | `oapi-codegen`, `openapi-generator` | `asyncapi-go-generator` | `gojsonschema` |
| **Rust** | `openapi-generator`, `paperclip` | `asyncapi-rust-generator` | `schemars` |
| **Java** | `openapi-generator`, `spring-boot` | `asyncapi-java-generator` | `jsonschema2pojo` |
| **C#** | `openapi-generator`, `nswag` | `asyncapi-csharp-generator` | `NJsonSchema` |
| **Kotlin** | `openapi-generator`, `kotlin-spring` | `asyncapi-kotlin-generator` | `jsonschema2pojo` |

## Generated Artifacts

### 1. Type Definitions (All Languages)
```typescript
// Generated from OpenAPI components.schemas
// File: src/generated/types/api.ts

export interface PaymentRequest {
  amount: number;           // minimum: 1, description: "Amount in minor units (cents)"
  currency: string;         // pattern: '^[A-Z]{3}$'
  paymentMethodId: string;  // format: uuid
  metadata?: Record<string, unknown>;
}

export interface PaymentResponse {
  id: string;               // format: uuid
  status: PaymentStatus;    // enum: pending | processing | succeeded | failed
  createdAt: string;        // format: date-time
  amount: number;
  currency: string;
}

export type PaymentStatus = 'pending' | 'processing' | 'succeeded' | 'failed';

// Branded types for domain primitives
export type CurrencyCode = string & { readonly __brand: unique symbol };
export type MinorUnits = number & { readonly __brand: unique symbol };
```

### 2. Client SDK (TypeScript - Axios/Fetch)
```typescript
// Generated: src/generated/client/payments.ts
import { PaymentRequest, PaymentResponse, PaymentStatus } from '../types/api';

export class PaymentsClient {
  constructor(private baseUrl: string, private http: HttpClient) {}

  async createPayment(request: PaymentRequest): Promise<PaymentResponse> {
    const response = await this.http.post<PaymentResponse>(
      `${this.baseUrl}/payments`,
      request,
      { headers: { 'Content-Type': 'application/json' } }
    );
    return response.data;
  }

  async getPayment(id: string): Promise<PaymentResponse> {
    const response = await this.http.get<PaymentResponse>(
      `${this.baseUrl}/payments/${id}`
    );
    return response.data;
  }

  async listPayments(params: ListPaymentsParams): Promise<PaginatedResponse<PaymentResponse>> {
    // Auto-generated with pagination support from spec
  }
}

// Usage
const client = new PaymentsClient('https://api.example.com/v1', axiosInstance);
const payment = await client.createPayment({ amount: 5000, currency: 'USD', paymentMethodId: '...' });
```

### 3. Server Stubs (TypeScript - Express/Fastify)
```typescript
// Generated: src/generated/server/routes/payments.ts
import { FastifyInstance } from 'fastify';
import { PaymentRequest, PaymentResponse } from '../../types/api';

export interface PaymentsController {
  createPayment(request: PaymentRequest): Promise<PaymentResponse>;
  getPayment(id: string): Promise<PaymentResponse>;
  listPayments(params: ListPaymentsParams): Promise<PaginatedResponse<PaymentResponse>>;
}

export function registerPaymentsRoutes(
  app: FastifyInstance,
  controller: PaymentsController
) {
  // POST /payments
  app.post<{ Body: PaymentRequest }>('/payments', {
    schema: {
      body: { $ref: 'PaymentRequest#' },
      response: { 201: { $ref: 'PaymentResponse#' } }
    }
  }, async (req, reply) => {
    const result = await controller.createPayment(req.body);
    return reply.code(201).send(result);
  });

  // GET /payments/:id
  app.get<{ Params: { id: string } }>('/payments/:id', {
    schema: {
      params: { type: 'object', properties: { id: { type: 'string', format: 'uuid' } } },
      response: { 200: { $ref: 'PaymentResponse#' } }
    }
  }, async (req, reply) => {
    const result = await controller.getPayment(req.params.id);
    return reply.send(result);
  });
}
```

### 4. Validation Middleware (Auto-generated)
```typescript
// Generated: src/generated/validation/payments.ts
import { Validator } from 'jsonschema';
import { PaymentRequestSchema, PaymentResponseSchema } from '../schemas';

export const validateCreatePayment = (req, res, next) => {
  const validator = new Validator();
  const result = validator.validate(req.body, PaymentRequestSchema);
  if (!result.valid) {
    return res.status(400).json({
      error: 'VALIDATION_ERROR',
      details: result.errors.map(e => ({ field: e.property, message: e.message }))
    });
  }
  next();
};

// Response validation (development only)
export const validateResponse = (schema) => (req, res, next) => {
  if (process.env.NODE_ENV !== 'production') {
    const originalSend = res.send;
    res.send = function (body) {
      const validator = new Validator();
      const result = validator.validate(JSON.parse(body), schema);
      if (!result.valid) {
        console.error('[SPEC VIOLATION] Response does not match spec:', result.errors);
      }
      return originalSend.call(this, body);
    };
  }
  next();
};
```

### 5. Database Models (from JSON Schema)
```typescript
// Generated: src/generated/db/models/payment.ts
import { Entity, PrimaryColumn, Column, CreateDateColumn, Index } from 'typeorm';
import { PaymentStatus } from '../types/api';

@Entity('payments')
@Index(['status', 'createdAt'])
export class PaymentEntity {
  @PrimaryColumn('uuid')
  id: string;

  @Column('integer')
  amount: number;

  @Column('char', { length: 3 })
  currency: string;

  @Column('uuid')
  paymentMethodId: string;

  @Column({ type: 'enum', enum: PaymentStatus, default: 'pending' })
  status: PaymentStatus;

  @Column('jsonb', { nullable: true })
  metadata: Record<string, unknown>;

  @CreateDateColumn()
  createdAt: Date;
}
```

## Generation Commands

### CLI Usage
```bash
# Generate all artifacts for a spec
devkit-spec generate SPEC-042.md --all

# Generate specific artifacts
devkit-spec generate SPEC-042.md --types --client --server --validation

# Generate for specific languages
devkit-spec generate SPEC-042.md --lang typescript,python,go

# Custom output directory
devkit-spec generate SPEC-042.md --output ./src/generated

# Watch mode (regenerate on spec change)
devkit-spec generate SPEC-042.md --watch
```

### Configuration (devkit-spec.codegen.json)
```json
{
  "specPath": "specs/SPEC-042.md",
  "outputDir": "src/generated",
  "languages": {
    "typescript": {
      "enabled": true,
      "generators": {
        "types": { "tool": "openapi-typescript", "output": "types/api.ts" },
        "client": { "tool": "openapi-generator", "template": "typescript-axios", "output": "client/" },
        "server": { "tool": "openapi-generator", "template": "fastify", "output": "server/" },
        "validation": { "tool": "custom", "output": "validation/" },
        "schemas": { "tool": "custom", "output": "schemas/" }
      },
      "options": {
        "strictNullChecks": true,
        "immutableTypes": true,
        "generateRuntimeValidation": true,
        "generateJSDoc": true
      }
    },
    "python": {
      "enabled": true,
      "generators": {
        "types": { "tool": "datamodel-code-generator", "output": "models/" },
        "client": { "tool": "openapi-generator", "template": "python-httpx", "output": "client/" },
        "server": { "tool": "openapi-generator", "template": "fastapi", "output": "server/" }
      }
    }
  },
  "overwriteProtection": true,
  "preserveCustomCode": true,
  "customCodeMarkers": {
    "start": "// CUSTOM_CODE_START",
    "end": "// CUSTOM_CODE_END"
  },
  "postGenerationHooks": [
    "npm run format",
    "npm run lint:fix"
  ]
}
```

### Preserving Custom Code
```typescript
// Generated file - DO NOT EDIT BETWEEN MARKERS
// CUSTOM_CODE_START
// Your custom implementation here
async function createPayment(request: PaymentRequest): Promise<PaymentResponse> {
  // Custom business logic
  const payment = await paymentService.process(request);
  return payment;
}
// CUSTOM_CODE_END
```

## CI/CD Integration

### GitHub Actions
```yaml
# .github/workflows/codegen.yml
name: Code Generation
on:
  push:
    paths: ['specs/**/*.md', 'specs/**/*.yaml']
jobs:
  generate:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20' }
      - run: npm ci
      - run: npx devkit-spec generate specs/ --all --check-changed
      - name: Create PR with generated code
        uses: peter-evans/create-pull-request@v6
        with:
          branch: codegen/updated-generated-code
          commit-message: "chore: regenerate code from specifications"
          title: "Update generated code from specs"
```

## Overwrite Protection
- Generates to `src/generated/` (never commits to `src/`)
- Uses `.devkit-spec-generated` marker files
- Compares checksums before overwriting
- Preserves code between `CUSTOM_CODE_START/END` markers
- Creates backup before regeneration

## Integration Points

### With `spec-authoring`
Triggers generation on spec approval.

### With `spec-validation`
Only generates from validated specs.

### With `spec-test-generation`
Generated types used in contract tests.

### With `trace-docs`
Links generated code to source specification.

## Example Invocation
> "Generate TypeScript types, Axios client, Fastify server stubs, and validation middleware for SPEC-042 (Payment API). Output to src/generated/. Preserve any custom code between markers. Run prettier after generation."

## Delegation
- Uses `openapi-typescript`, `openapi-generator`, `datamodel-code-generator` under the hood
- Delegates to `git-context` MCP for incremental generation (changed specs only)
- Integrates with `spec-change-impact` for breaking change detection in generated code