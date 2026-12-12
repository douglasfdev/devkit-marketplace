---
name: spec-test-generation
displayName: Specification Test Generation
description: Generates contract tests, property-based tests, integration tests, and chaos tests from specifications. Supports Pact, Schemathesis, Property-based testing, and more.
version: 1.0.0
type: skill
tags:
  - testing
  - contract-testing
  - property-testing
  - pact
  - schemathesis
  - fuzzing
  - sdd
triggers:
  - "generate tests"
  - "contract tests"
  - "property tests"
  - "spec tests"
  - "generate pact"
  - "test generation"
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

# Specification Test Generation Skill

## Pipeline Gate Enforcement

**Gate 6: Tests Generated** — This skill owns Gate 6. **Requires Gates 1-5 passed** (spec authored, tasks defined, governance validated, ADRs accepted, code generated).

Before generating tests, this skill checks:
- Gate 1-4: Same as code generation (spec approved, tasks, validation, ADRs)
- Gate 5: Code generated and reviewed (`.devkit-spec/generated/` exists, reviewedBy set)

If any gate missing: **BLOCKS** with message listing exactly which gates to complete.

After successful generation, this skill:
- Outputs tests to `.devkit-spec/tests/` (staging area: contract/, property/, integration/, chaos/)
- Records gate 6 as "passed" in `.devkit-spec/pipeline-state-{SPEC}.json` with test counts, reviewedBy
- Enables next gate: `/devkit-spec/contract` (Gate 7)

```bash
# User invokes
/devkit-spec/test SPEC-042 --type all --framework pact,vitest

# Skill checks pipeline-state.json:
#   gate 1-4: all passed ✓
#   gate 5: { status: "passed", reviewedBy: "@dev1" } ✓
# If gate 5 missing → BLOCKS: "Run /devkit-spec/generate first and review code"
```
Automatically generates comprehensive test suites from specifications, ensuring implementation conformance through contract testing, property-based testing, and scenario-based testing.

## Test Types Generated

### 1. Contract Tests (Consumer-Driven - Pact)
```typescript
// Generated: tests/contract/payments.consumer.test.ts
import { PactV3, MatchersV3 } from '@pact-foundation/pact';
import { PaymentsClient } from '../../src/generated/client/payments';
import { PaymentRequest, PaymentResponse } from '../../src/generated/types/api';

const { like, eachLike, term, uuid, iso8601DateTime } = MatchersV3;

describe('Payments API Contract', () => {
  const provider = new PactV3({
    consumer: 'OrderService',
    provider: 'PaymentService',
    dir: 'pacts',
  });

  describe('POST /payments', () => {
    const validRequest: PaymentRequest = {
      amount: 5000,
      currency: 'USD',
      paymentMethodId: '550e8400-e29b-41d4-a716-446655440000',
    };

    const expectedResponse: PaymentResponse = {
      id: uuid(),
      status: like('succeeded'),
      createdAt: iso8601DateTime(),
      amount: 5000,
      currency: 'USD',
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
          body: expectedResponse,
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
            .rejects.toThrow('VALIDATION_ERROR');
        });
    });
  });
});
```

### 2. Provider Verification Tests
```typescript
// Generated: tests/contract/payments.provider.test.ts
import { Verifier } from '@pact-foundation/pact';
import { app } from '../../src/app'; // Your actual server

describe('PaymentService Provider Verification', () => {
  it('verifies all contracts', async () => {
    const verifier = new Verifier({
      providerBaseUrl: 'http://localhost:3000',
      provider: 'PaymentService',
      providerVersion: process.env.GIT_COMMIT_SHA || 'local',
      pactUrls: ['../pacts/order-service-payment-service.json'],
      publishVerificationResult: true,
      providerVersionTags: [process.env.GIT_BRANCH || 'main'],
      brokerUrl: process.env.PACT_BROKER_URL,
      brokerToken: process.env.PACT_BROKER_TOKEN,
      stateHandlers: {
        'a valid payment method exists': async () => {
          await testDb.seedPaymentMethod('550e8400-e29b-41d4-a716-446655440000');
        },
      },
    });

    await verifier.verifyProvider();
  });
});
```

### 3. Property-Based Tests (fast-check / Hypothesis)
```typescript
// Generated: tests/property/payments.property.test.ts
import { fc, test } from '@fast-check/vitest';
import { PaymentRequestSchema } from '../../src/generated/schemas';
import { validateCreatePayment } from '../../src/generated/validation/payments';

describe('PaymentRequest Property Tests', () => {
  // Valid request generator from schema
  const validPaymentRequest = fc.record({
    amount: fc.integer({ min: 1, max: 1000000 }), // cents
    currency: fc.stringMatching(/^[A-Z]{3}$/),
    paymentMethodId: fc.uuid(),
    metadata: fc.optional(fc.dictionary(fc.string(), fc.jsonValue())),
  });

  test('valid requests always pass validation', () => {
    fc.assert(fc.property(validPaymentRequest, (request) => {
      const result = PaymentRequestSchema.validate(request);
      expect(result.valid).toBe(true);
    }));
  });

  test('amount must be positive', () => {
    fc.assert(fc.property(
      fc.integer({ max: 0 }),
      fc.stringMatching(/^[A-Z]{3}$/),
      fc.uuid(),
      (amount, currency, paymentMethodId) => {
        const request = { amount, currency, paymentMethodId };
        const result = PaymentRequestSchema.validate(request);
        expect(result.valid).toBe(false);
        expect(result.errors.some(e => e.property.includes('amount'))).toBe(true);
      }
    ));
  });

  test('currency must be 3-letter uppercase', () => {
    fc.assert(fc.property(
      fc.integer({ min: 1 }),
      fc.string().filter(c => !/^[A-Z]{3}$/.test(c)),
      fc.uuid(),
      (amount, currency, paymentMethodId) => {
        const request = { amount, currency, paymentMethodId };
        const result = PaymentRequestSchema.validate(request);
        expect(result.valid).toBe(false);
      }
    ));
  });
});
```

### 4. Schema-Based Fuzzing (Schemathesis)
```python
# Generated: tests/fuzz/test_payments.py
import schemathesis
from hypothesis import settings

# Load schema from generated OpenAPI
schema = schemathesis.openapi.from_path("../../src/generated/openapi.yaml")

# Custom authentication
@schema.auth()
def get_auth(case):
    return {"Authorization": f"Bearer {os.getenv('TEST_TOKEN')}"}

# Custom data generation for specific fields
@schemathesis.fixture
def payment_method_id():
    return "550e8400-e29b-41d4-a716-446655440000"

# Test all endpoints
@settings(max_examples=100, deadline=None)
class TestPaymentsAPI:
    @schema.parametrize()
    def test_all_endpoints(self, case):
        response = case.call_wsgi(app)
        case.validate_response(response)
```

### 5. Scenario Tests (from Gherkin Acceptance Criteria)
```typescript
// Generated: tests/scenario/payment.scenario.test.ts
import { Given, When, Then } from '@cucumber/cucumber';
import { PaymentsClient } from '../../src/generated/client/payments';
import { expect } from 'vitest';

// Scenario: Successful credit card payment
//   Given a valid credit card is on file
//   And the order total is $50.00
//   When I submit the payment
//   Then the payment should be authorized
//   And the order status should be "paid"
//   And a receipt should be emailed to me

let client: PaymentsClient;
let paymentResult: PaymentResponse;

Given('a valid credit card is on file', async () => {
  await testDb.seedPaymentMethod('valid-card', { type: 'card', status: 'active' });
});

Given('the order total is {string}', async (amount: string) => {
  const cents = parseFloat(amount.replace('$', '')) * 100;
  await testDb.seedOrder({ total: cents });
});

When('I submit the payment', async () => {
  client = new PaymentsClient(process.env.API_URL!, axios);
  paymentResult = await client.createPayment({
    amount: 5000,
    currency: 'USD',
    paymentMethodId: 'valid-card',
  });
});

Then('the payment should be authorized', () => {
  expect(paymentResult.status).toBe('succeeded');
});

Then('the order status should be {string}', async (status: string) => {
  const order = await testDb.getOrder();
  expect(order.status).toBe(status);
});

Then('a receipt should be emailed to me', async () => {
  const emails = await testEmailServer.getEmails();
  expect(emails.some(e => e.subject.includes('Receipt'))).toBe(true);
});
```

### 6. Chaos/Resilience Tests
```typescript
// Generated: tests/chaos/payments.chaos.test.ts
import { ChaosKit } from 'chaos-kit';
import { PaymentsClient } from '../../src/generated/client/payments';

describe('Payment Service Resilience', () => {
  const chaos = new ChaosKit({ target: 'http://payment-service:3000' });

  it('handles latency gracefully', async () => {
    await chaos.injectLatency({ mean: 500, jitter: 100 });
    const client = new PaymentsClient(chaos.proxyUrl, axios);
    const start = Date.now();
    await client.createPayment(validRequest);
    expect(Date.now() - start).toBeGreaterThan(400);
  });

  it('handles partial failures', async () => {
    await chaos.injectErrors({ rate: 0.1, statusCode: 503 });
    const client = new PaymentsClient(chaos.proxyUrl, axios);
    const results = await Promise.allSettled(
      Array(100).fill(null).map(() => client.createPayment(validRequest))
    );
    const successRate = results.filter(r => r.status === 'fulfilled').length / 100;
    expect(successRate).toBeGreaterThan(0.85); // Circuit breaker should help
  });
});
```

## Generation Commands

```bash
# Generate all test types
devkit-spec test-gen SPEC-042.md --all

# Generate specific test types
devkit-spec test-gen SPEC-042.md --contract --property --scenario --chaos

# Generate for specific frameworks
devkit-spec test-gen SPEC-042.md --framework vitest,pact,schemathesis

# Update existing tests (preserve custom tests)
devkit-spec test-gen SPEC-042.md --update --preserve-custom
```

## Configuration
```json
{
  "outputDir": "tests/generated",
  "testTypes": {
    "contract": { "enabled": true, "framework": "pact", "consumerDriven": true },
    "property": { "enabled": true, "framework": "fast-check", "examples": 1000 },
    "scenario": { "enabled": true, "framework": "cucumber", "gherkinSource": "spec" },
    "fuzz": { "enabled": true, "framework": "schemathesis", "maxExamples": 100 },
    "chaos": { "enabled": false, "framework": "chaos-kit" }
  },
  "pact": {
    "brokerUrl": "${PACT_BROKER_URL}",
    "publishResults": true,
    "consumerName": "${SERVICE_NAME}-consumer",
    "providerName": "${SERVICE_NAME}"
  },
  "preserveCustomTests": true,
  "customTestDir": "tests/custom"
}
```

## CI/CD Pipeline
```yaml
# .github/workflows/test-generation.yml
jobs:
  generate-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npx devkit-spec test-gen specs/ --all --check-changed
      - uses: peter-evans/create-pull-request@v6
        with:
          title: "Update generated tests"
          branch: testgen/updated

  contract-tests:
    needs: generate-tests
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm run test:contract
      - run: npm run test:property
      - run: npm run test:scenario
```

## Integration Points

### With `spec-to-code`
Uses generated types and clients for test implementation.

### With `spec-validation`
Only generates tests for validated specs.

### With `contract-testing`
Publishes Pact contracts to broker.

### With `trace-docs`
Links tests to requirements in traceability matrix.

## Example Invocation
> "Generate contract tests (Pact), property-based tests (fast-check), and scenario tests (Cucumber) for the Payment API spec. Output to tests/generated/. Configure Pact broker publishing for CI."

## Delegation
- Uses Pact, fast-check, Schemathesis, Cucumber under the hood
- Delegates to `git-context` MCP for incremental test generation
- Integrates with `spec-change-impact` to update tests on breaking changes