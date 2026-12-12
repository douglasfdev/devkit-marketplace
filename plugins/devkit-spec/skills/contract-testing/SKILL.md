---
name: contract-testing
displayName: Contract Testing
description: Implements consumer-driven contract testing with Pact, provider verification, contract publishing, and compatibility matrix management. Ensures specification compliance across service boundaries.
version: 1.0.0
type: skill
tags:
  - contract-testing
  - pact
  - consumer-driven
  - provider-verification
  - compatibility
  - ci
  - sdd
triggers:
  - "contract testing"
  - "pact"
  - "consumer driven"
  - "provider verification"
  - "contract publish"
  - "compatibility matrix"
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

# Contract Testing Skill

## Pipeline Gate Enforcement

**Gate 7: Contracts Verified** — This skill owns Gate 7. **Requires Gates 1-6 passed** (spec authored, tasks, governance, ADRs, code generated, tests generated).

Before verifying/publishing contracts, this skill checks:
- Gate 1-4: Spec approved, tasks, validation, ADRs accepted
- Gate 5: Code generated in `.devkit-spec/generated/`
- Gate 6: Tests generated in `.devkit-spec/tests/` (contract tests present)

If any gate missing: **BLOCKS** with message listing exactly which gates to complete.

After successful verification, this skill:
- Verifies provider against consumer contracts
- Publishes to Pact Broker (if configured)
- Records gate 7 as "passed" in `.devkit-spec/pipeline-state-{SPEC}.json`
- Enables next gate: `/devkit-spec/trace` (Gate 8)

```bash
# User invokes
/devkit-spec/contract verify --provider payment-service

# Skill checks pipeline-state.json:
#   gate 1-5: all passed ✓
#   gate 6: { status: "passed", testFiles: 18 } ✓
# If gate 6 missing → BLOCKS: "Run /devkit-spec/test first"
```
Implements consumer-driven contract testing (CDCT) to ensure service compatibility. Manages the full lifecycle: contract generation, provider verification, broker publishing, and compatibility matrix.

## Contract Testing Architecture

```
┌─────────────────┐     Generates      ┌─────────────────┐
│   Consumer      │ ─────────────────► │   Pact Contract │
│   (Client)      │                    │   (JSON)        │
└─────────────────┘                    └────────┬────────┘
                                                │ Publishes
                                                ▼
┌─────────────────┐                    ┌─────────────────┐
│   Provider      │ ◄───────────────── │  Pact Broker    │
│   (Server)      │   Verifies         │  (Registry)     │
└─────────────────┘                    └────────┬────────┘
                                                │
                                                │ Compatibility Matrix
                                                ▼
                                        ┌─────────────────┐
                                        │   CI/CD Gate    │
                                        │  (Can Deploy?)  │
                                        └─────────────────┘
```

## Core Concepts

### Consumer-Driven Contracts
- **Consumer** defines expectations (what it needs)
- **Provider** verifies it meets those expectations
- **Broker** mediates and provides compatibility matrix
- **Bi-directional** verification possible

### Pact Contract Structure
```json
{
  "consumer": { "name": "OrderService" },
  "provider": { "name": "PaymentService" },
  "interactions": [
    {
      "description": "a request to create a payment",
      "request": {
        "method": "POST",
        "path": "/payments",
        "headers": { "Content-Type": "application/json" },
        "body": {
          "amount": 5000,
          "currency": "USD",
          "paymentMethodId": "550e8400-e29b-41d4-a716-446655440000"
        }
      },
      "response": {
        "status": 201,
        "headers": { "Content-Type": "application/json" },
        "body": {
          "id": "uuid",
          "status": "succeeded",
          "createdAt": "datetime",
          "amount": 5000,
          "currency": "USD"
        }
      },
      "providerStates": [
        { "name": "a valid payment method exists", "params": { "id": "..." } }
      ]
    }
  ],
  "metadata": {
    "pactSpecification": { "version": "3.0.0" },
    "pactfileWriteMode": "overwrite"
  }
}
```

## Commands

```bash
# Generate contracts from consumer tests
devkit-spec contract generate --consumer OrderService --provider PaymentService

# Verify provider against contracts
devkit-spec contract verify --provider PaymentService --broker-url $PACT_BROKER

# Publish contracts to broker
devkit-spec contract publish --consumer OrderService --version 1.2.3 --branch main

# Check compatibility (can I deploy?)
devkit-spec contract can-deploy --provider PaymentService --version 2.0.0

# Generate compatibility matrix
devkit-spec contract matrix --output docs/contracts/matrix.md

# List all contracts
devkit-spec contract list --broker-url $PACT_BROKER

# Tag contracts for environments
devkit-spec contract tag --pact OrderService-PaymentService --version 1.2.3 --tag staging
```

## Consumer Side (Contract Generation)

### Test Definition
```typescript
// tests/contract/consumer/payments.consumer.test.ts
import { PactV3, MatchersV3 } from '@pact-foundation/pact';
import { PaymentsClient } from '../../../src/generated/client/payments';
import { PaymentRequest, PaymentResponse } from '../../../src/generated/types/api';

const { like, eachLike, term, uuid, iso8601DateTime } = MatchersV3;

const provider = new PactV3({
  consumer: 'OrderService',
  provider: 'PaymentService',
  dir: 'pacts',
  logLevel: 'WARN',
});

describe('OrderService → PaymentService Contract', () => {
  // Setup provider state handlers for verification
  const stateHandlers = {
    'a valid payment method exists': async () => {
      await testDb.seedPaymentMethod('valid-pm-1', { status: 'active' });
    },
    'a payment exists': async ({ id }) => {
      await testDb.seedPayment(id, { status: 'succeeded' });
    },
    'an insufficient funds payment method exists': async () => {
      await testDb.seedPaymentMethod('insufficient-pm', { balance: 0 });
    },
  };

  // Register state handlers for provider verification
  provider.addStateHandlers(stateHandlers);

  describe('POST /payments', () => {
    const validRequest: PaymentRequest = {
      amount: 5000,
      currency: 'USD',
      paymentMethodId: 'valid-pm-1',
    };

    it('creates a payment successfully', async () => {
      await provider
        .given('a valid payment method exists')
        .uponReceiving('a request to create a payment')
        .withRequest({
          method: 'POST',
          path: '/payments',
          headers: { 'Content-Type': 'application/json' },
          body: validRequest,
        })
        .willRespondWith({
          status: 201,
          headers: { 'Content-Type': 'application/json' },
          body: {
            id: uuid(),
            status: like('succeeded'),
            createdAt: iso8601DateTime(),
            amount: 5000,
            currency: 'USD',
          },
        })
        .executeTest(async (mockServer) => {
          const client = new PaymentsClient(mockServer.url, axios);
          const response = await client.createPayment(validRequest);
          expect(response.amount).toBe(5000);
          expect(response.status).toBe('succeeded');
        });
    });

    it('returns 400 for invalid amount', async () => {
      await provider
        .uponReceiving('a request with invalid amount')
        .withRequest({
          method: 'POST',
          path: '/payments',
          body: { ...validRequest, amount: -100 },
        })
        .willRespondWith({
          status: 400,
          body: {
            error: 'VALIDATION_ERROR',
            details: eachLike({ field: like('amount'), message: like('must be positive') }),
          },
        })
        .executeTest(async (mockServer) => {
          const client = new PaymentsClient(mockServer.url, axios);
          await expect(client.createPayment({ ...validRequest, amount: -100 }))
            .rejects.toMatchObject({ response: { status: 400 } });
        });
    });

    it('returns 402 for insufficient funds', async () => {
      await provider
        .given('an insufficient funds payment method exists')
        .uponReceiving('a request with insufficient funds')
        .withRequest({
          method: 'POST',
          path: '/payments',
          body: { ...validRequest, paymentMethodId: 'insufficient-pm' },
        })
        .willRespondWith({
          status: 402,
          body: { error: 'INSUFFICIENT_FUNDS', message: like('Insufficient funds') },
        })
        .executeTest(async (mockServer) => { /* ... */ });
    });
  });

  describe('GET /payments/{id}', () => {
    it('returns a payment by id', async () => {
      const paymentId = 'pay-123';
      await provider
        .given('a payment exists', { id: paymentId })
        .uponReceiving('a request to get a payment')
        .withRequest({
          method: 'GET',
          path: term({ generate: `/payments/${paymentId}`, matcher: '/payments/[a-z0-9-]+' }),
        })
        .willRespondWith({
          status: 200,
          body: {
            id: paymentId,
            status: like('succeeded'),
            createdAt: iso8601DateTime(),
            amount: 5000,
            currency: 'USD',
          },
        })
        .executeTest(async (mockServer) => { /* ... */ });
    });

    it('returns 404 for non-existent payment', async () => {
      await provider
        .uponReceiving('a request for non-existent payment')
        .withRequest({ method: 'GET', path: '/payments/non-existent' })
        .willRespondWith({ status: 404, body: { error: 'NOT_FOUND' } })
        .executeTest(async (mockServer) => { /* ... */ });
    });
  });
});
```

## Provider Side (Verification)

### Verification Test
```typescript
// tests/contract/provider/payments.provider.test.ts
import { Verifier, VerifierOptions } from '@pact-foundation/pact';
import { app } from '../../../src/app';
import { createTestDatabase, seedTestData } from '../../utils/test-db';

describe('PaymentService Provider Verification', () => {
  let server: ReturnType<typeof app.listen>;
  const baseUrl = 'http://localhost:3456';

  beforeAll(async () => {
    await createTestDatabase();
    server = app.listen(3456);
  });

  afterAll(async () => {
    await server.close();
  });

  it('verifies all contracts from broker', async () => {
    const opts: VerifierOptions = {
      providerBaseUrl: baseUrl,
      provider: 'PaymentService',
      providerVersion: process.env.GIT_COMMIT_SHA || 'local',
      providerVersionTags: [process.env.GIT_BRANCH || 'main'],
      pactBrokerUrl: process.env.PACT_BROKER_URL,
      pactBrokerToken: process.env.PACT_BROKER_TOKEN,
      publishVerificationResult: true,
      // State handlers for provider verification
      stateHandlers: {
        'a valid payment method exists': async () => {
          await seedTestData.paymentMethod('valid-pm-1', { status: 'active' });
        },
        'a payment exists': async (params) => {
          await seedTestData.payment(params.id, { status: 'succeeded' });
        },
        'an insufficient funds payment method exists': async () => {
          await seedTestData.paymentMethod('insufficient-pm', { balance: 0 });
        },
      },
      // Custom request filters (e.g., auth)
      requestFilter: (req) => {
        req.headers['Authorization'] = `Bearer ${process.env.TEST_SERVICE_TOKEN}`;
      },
      // Enable verbose output for debugging
      verbose: process.env.CI === 'true',
    };

    const result = await new Verifier(opts).verifyProvider();
    expect(result).toBe(true);
  });
});
```

## CI/CD Pipeline

### GitHub Actions Workflow
```yaml
# .github/workflows/contract-testing.yml
name: Contract Testing

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]
  workflow_dispatch:

jobs:
  consumer-tests:
    name: Consumer Tests (Generate Contracts)
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20', cache: 'npm' }
      - run: npm ci
      - run: npm run test:contract:consumer
      - name: Publish Contracts
        if: github.event_name == 'push'
        run: |
          npx devkit-spec contract publish \
            --consumer OrderService \
            --version ${{ github.sha }} \
            --branch ${{ github.ref_name }} \
            --broker-url ${{ secrets.PACT_BROKER_URL }}
        env:
          PACT_BROKER_TOKEN: ${{ secrets.PACT_BROKER_TOKEN }}

  provider-verification:
    name: Provider Verification
    runs-on: ubuntu-latest
    needs: consumer-tests
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20', cache: 'npm' }
      - run: npm ci
      - name: Start Provider
        run: npm run start:test &
      - name: Wait for Provider
        run: sleep 10 && curl -f http://localhost:3456/health
      - run: npm run test:contract:provider
        env:
          PACT_BROKER_URL: ${{ secrets.PACT_BROKER_URL }}
          PACT_BROKER_TOKEN: ${{ secrets.PACT_BROKER_TOKEN }}
          GIT_COMMIT_SHA: ${{ github.sha }}
          GIT_BRANCH: ${{ github.ref_name }}

  can-deploy-check:
    name: Can Deploy Check
    runs-on: ubuntu-latest
    if: github.event_name == 'push' && github.ref == 'refs/heads/main'
    needs: [consumer-tests, provider-verification]
    steps:
      - uses: actions/checkout@v4
      - run: npx devkit-spec contract can-deploy \
          --provider PaymentService \
          --version ${{ github.sha }} \
          --broker-url ${{ secrets.PACT_BROKER_URL }}
        env:
          PACT_BROKER_TOKEN: ${{ secrets.PACT_BROKER_TOKEN }}
```

## Compatibility Matrix

### Generated Matrix
```markdown
# Compatibility Matrix - PaymentService v2.0.0

Generated: 2026-01-15 | Broker: https://pact.example.com

## Provider: PaymentService

| Consumer | Consumer Version | Pact Version | Verified | Verified At | Can Deploy? |
|----------|------------------|--------------|----------|-------------|-------------|
| OrderService | 1.2.0 | 3 | ✅ | 2026-01-15 10:30 | ✅ |
| OrderService | 1.1.0 | 3 | ✅ | 2026-01-10 14:22 | ✅ |
| NotificationService | 2.1.0 | 2 | ✅ | 2026-01-14 09:15 | ✅ |
| MobileApp | 3.0.0 | 3 | ⚠️ Pending | - | ❓ |
| MobileApp | 2.5.0 | 2 | ✅ | 2026-01-12 16:45 | ✅ |

## Provider Versions

| Version | Released | Consumers Verified | Status |
|---------|----------|-------------------|--------|
| 2.0.0 | 2026-01-15 | 2/4 | 🔄 Verifying |
| 1.5.0 | 2026-01-05 | 4/4 | ✅ Compatible |
| 1.4.0 | 2025-12-20 | 4/4 | ✅ Compatible |

## Deployment Safety
- **PaymentService v2.0.0**: Can deploy to staging ✅, Production ⏳ (waiting for MobileApp v3.0.0)
- **OrderService v1.2.0**: Can deploy ✅ (all providers verified)
```

## Contract Versioning & Tagging

```bash
# Tag for environments
devkit-spec contract tag \
  --pact OrderService-PaymentService \
  --version 1.2.0 \
  --tag staging \
  --broker-url $PACT_BROKER_URL

# Promote to production
devkit-spec contract tag \
  --pact OrderService-PaymentService \
  --version 1.2.0 \
  --tag production \
  --broker-url $PACT_BROKER_URL

# Check if version has tag
devkit-spec contract has-tag \
  --pact OrderService-PaymentService \
  --version 1.2.0 \
  --tag production
```

## Advanced Patterns

### 1. Bi-directional Contract Testing
```typescript
// For shared schemas (e.g., generated from spec)
import { PactV3 } from '@pact-foundation/pact';

// Both consumer and provider use same generated types
// Contract ensures both sides honor the spec exactly
```

### 2. Contract Testing with GraphQL
```typescript
// Using pact-graphql
import { PactV3 } from '@pact-foundation/pact';
import { graphql } from 'graphql';

const provider = new PactV3({ /* ... */ });

it('executes GetPayment query', async () => {
  await provider
    .uponReceiving('a GraphQL query for payment')
    .withRequest({
      method: 'POST',
      path: '/graphql',
      headers: { 'Content-Type': 'application/json' },
      body: {
        query: `query GetPayment($id: ID!) { payment(id: $id) { id status amount } }`,
        variables: { id: 'pay-123' }
      }
    })
    .willRespondWith({
      status: 200,
      body: { data: { payment: { id: 'pay-123', status: 'succeeded', amount: 5000 } } }
    })
    .executeTest(async (mockServer) => { /* ... */ });
});
```

### 3. Contract Testing with gRPC/Protobuf
```typescript
// Using pact-protobuf
import { PactV3 } from '@pact-foundation/pact';

const provider = new PactV3({ /* ... */ });

it('calls CreatePayment RPC', async () => {
  await provider
    .uponReceiving('a CreatePayment RPC call')
    .withRequest({
      method: 'POST',
      path: '/payment.PaymentService/CreatePayment',
      headers: { 'Content-Type': 'application/grpc' },
      body: Buffer.from(paymentRequestProto)
    })
    .willRespondWith({
      status: 200,
      headers: { 'Content-Type': 'application/grpc' },
      body: Buffer.from(paymentResponseProto)
    })
    .executeTest(async (mockServer) => { /* ... */ });
});
```

## Configuration
```json
{
  "pact": {
    "dir": "pacts",
    "brokerUrl": "${PACT_BROKER_URL}",
    "brokerToken": "${PACT_BROKER_TOKEN}",
    "publishResults": true,
    "consumerDriven": true,
    "specificationVersion": "3.0.0"
  },
  "verification": {
    "providerBaseUrl": "http://localhost:3456",
    "stateHandlersPath": "tests/contract/state-handlers.ts",
    "requestFilterPath": "tests/contract/request-filter.ts",
    "publishVerificationResult": true,
    "timeout": 30000
  },
  "matrix": {
    "outputDir": "docs/contracts",
    "includePending": true,
    "format": "markdown"
  },
  "canDeploy": {
    "requiredTags": ["production"],
    "allowPending": false
  }
}
```

## Integration Points

### With `spec-to-code`
Generated types ensure contract tests match spec exactly.

### With `spec-test-generation`
Auto-generates consumer contract tests from spec.

### With `spec-change-impact`
Detects breaking changes in contracts before deployment.

### With `trace-docs`
Links contracts to requirements in traceability matrix.

### With `spec-reviewer` agent
Agent reviews contract changes for compatibility.

## Example Invocation
> "Set up contract testing between OrderService (consumer) and PaymentService (provider). Generate Pact contracts from consumer tests. Configure Pact Broker publishing on merge to main. Create GitHub Actions workflow for provider verification and can-deploy checks. Generate compatibility matrix documentation."

## Delegation
- Uses Pact V3 (@pact-foundation/pact) under the hood
- Delegates to `spec-test-generation` for consumer test creation
- Integrates with `spec-change-impact` for breaking change detection
- Feeds `traceability-auditor` for compliance evidence