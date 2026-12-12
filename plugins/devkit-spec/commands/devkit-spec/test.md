---
name: devkit-spec:test
description: Generate tests from specifications
arguments:
  - name: spec
    description: Specification file or ID
    required: true
  - name: framework
    description: Test frameworks
    choices: [pact, vitest, jest, pytest, schemathesis, testify]
    default: [pact, vitest]
  - name: type
    description: Test types to generate
    choices: [contract, property, integration, chaos, all]
    default: [contract, property]
  - name: output
    description: Output directory (staging)
    default: .devkit-spec/tests
  - name: apply
    description: Save to pipeline state
    default: true
---

# /devkit-spec:test

**Gate 6: Tests Generated** — Generate comprehensive test suites from specs.

Invokes `spec-test-generation` skill + `contract-testing` skill.

## Usage

```bash
# Generate contract + property tests (default)
/devkit-spec:test SPEC-042

# Generate all test types
/devkit-spec:test SPEC-042 --type all --framework pact,vitest,schemathesis

# Only contract tests for Pact
/devkit-spec:test SPEC-042 --type contract --framework pact

# Only property-based tests
/devkit-spec:test SPEC-042 --type property --framework fast-check
```

## Test Types

| Type | Framework | Description |
|------|-----------|-------------|
| `contract` | Pact, Schemathesis | Consumer-driven contracts, provider verification |
| `property` | fast-check, hypothesis, rapid | Property-based testing from schemas |
| `integration` | vitest, pytest, testify | End-to-end API flow tests |
| `chaos` | chaos-mesh, gremlin | Failure injection, resilience tests |

## Output Structure

```
.devkit-spec/tests/
├── contract/
│   ├── pacts/
│   │   ├── consumer-order-service-provider-payment-service.json
│   │   └── consumer-refund-service-provider-payment-service.json
│   ├── provider/
│   │   └── payment-service-verification.test.ts
│   └── pactfile.json
├── property/
│   ├── refund-request.property.test.ts
│   ├── payment-validation.property.test.ts
│   └── idempotency.property.test.ts
├── integration/
│   ├── refund-flow.integration.test.ts
│   ├── payment-refund-chain.integration.test.ts
│   └── error-scenarios.integration.test.ts
└── chaos/
    ├── gateway-timeout.chaos.test.ts
    ├── partial-failure.chaos.test.ts
    └── network-partition.chaos.test.ts
```

## Generated Test Example (Contract - Pact)

```typescript
// .devkit-spec/tests/contract/pacts/consumer-order-service-provider-payment-service.json
{
  "consumer": { "name": "order-service" },
  "provider": { "name": "payment-service" },
  "interactions": [
    {
      "description": "Create refund for succeeded payment",
      "request": {
        "method": "POST",
        "path": "/refunds",
        "headers": {
          "Content-Type": "application/json",
          "Idempotency-Key": "idem-123"
        },
        "body": {
          "paymentId": "pay-456",
          "reason": "customer_request"
        }
      },
      "response": {
        "status": 202,
        "headers": { "Content-Type": "application/json" },
        "body": {
          "refundId": "ref-789",
          "status": "pending",
          "createdAt": "2026-12-12T10:00:00Z"
        }
      }
    }
  ],
  "metadata": {
    "pactSpecification": { "version": "3.0.0" }
  }
}
```

## Pipeline Integration

After `/devkit-spec:test SPEC-042`:
- Tests staged in `.devkit-spec/tests/`
- Developer reviews tests
- Gate 6 → passed when reviewed
- Enables gate 7 (contracts)

## Delegation

- `spec-test-generation` skill: contract, property, integration, chaos tests
- `contract-testing` skill: Pact consumer-driven contracts, provider verification
- Uses frameworks from plugin.json: `config.spec-test-generation.frameworks`