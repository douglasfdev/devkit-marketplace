---
description: Generate type-safe code from approved specifications
---

⚠️ **GATE ENFORCEMENT: THIS COMMAND ONLY GENERATES CODE TO STAGING. DO NOT MOVE TO SRC/, RUN TESTS, OR EXECUTE COMMANDS.**

# /devkit-spec/generate

**Gate 5: Code Generated** — Generate implementation code from specs.

**MANDATORY BEHAVIOR:**
- FIRST: Read `.devkit-spec/pipeline-state-{SPEC}.json`
- VERIFY: Gates 1-4 have `status: "passed"` (spec approved, tasks, validation, ADRs)
- IF any gate missing → **BLOCK** with specific missing gate command
- ONLY generate code to `.devkit-spec/generated/` (staging)
- Update pipeline-state.json gate 5 → passed (with reviewedBy after manual review)
- **STOP** — tell user: "Review code in .devkit-spec/generated/, then run `/devkit-spec/test`"
- **NEVER** move to src/, run cargo/npm, execute tests, or any commands

Invokes `spec-to-code` skill (which enforces Gate 5).

## Usage

```bash
# Generate TypeScript types + client SDK
/devkit-spec/generate SPEC-042 --lang typescript --client true

# Generate multi-language
/devkit-spec/generate SPEC-042 --lang typescript,python,go --server true --validation true

# Custom output directory
/devkit-spec/generate SPEC-042 --output .devkit-spec/generated --lang typescript,python
```

## Generators (from plugin.json config)

| Language | Generator | Output |
|----------|-----------|--------|
| `typescript` | openapi-typescript | Types, interfaces, enums |
| `python` | datamodel-code-generator | Pydantic models, FastAPI routes |
| `go` | oapi-codegen | Chi/Gin handlers, models |
| `rust` | openapi-generator | Axum/Actix handlers, structs |
| `java` | openapi-generator | Spring Boot controllers, DTOs |

## Output Structure

```
.devkit-spec/generated/
├── typescript/
│   ├── types/
│   │   ├── payment.ts
│   │   ├── refund.ts
│   │   └── index.ts
│   ├── client/
│   │   ├── api-client.ts
│   │   ├── refunds-api.ts
│   │   └── index.ts
│   ├── server/
│   │   ├── routes/
│   │   │   └── refunds.ts
│   │   └── validation/
│   │       └── refunds-validation.ts
│   └── index.ts
├── python/
│   ├── models/
│   ├── client/
│   └── server/
└── go/
    ├── models/
    ├── handlers/
    └── validation/
```

## Generated Code Example (TypeScript)

```typescript
// .devkit-spec/generated/typescript/types/refund.ts
export interface RefundRequest {
  paymentId: string;
  amount?: number; // optional = full refund
  reason: RefundReason;
  idempotencyKey: string; // REQUIRED per ADR-012
}

export interface RefundResponse {
  refundId: string;
  status: RefundStatus;
  createdAt: string;
  estimatedCompletion: string;
}

export type RefundReason = 'customer_request' | 'fraud' | 'duplicate' | 'other';
export type RefundStatus = 'pending' | 'processing' | 'completed' | 'failed' | 'requires_approval';
```

## Pipeline Integration

After `/devkit-spec:generate SPEC-042`:
- Code staged in `.devkit-spec/generated/`
- Developer reviews generated code
- Gate 5 → passed when developer confirms review
- Enables gate 6 (tests)

## Review Step (Manual)

```bash
# After generate, review the code
code .devkit-spec/generated/

# When satisfied, mark as reviewed
/devkit-spec:generate SPEC-042 --reviewed-by @dev1
```

## Delegation

- `spec-to-code` skill: uses generators from plugin.json config
- Reads `plugins/devkit-spec/plugin.json` → `config.spec-to-code.generators`