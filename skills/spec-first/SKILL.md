---
name: spec-first
displayName: Spec-First Development Skill
description: Enforces specification-first development methodology: write specs, validate, then implement
version: 1.0.0
type: skill
tags:
  - specification
  - tdd
  - bdd
  - design-by-contract
  - api-design
  - contract-testing
triggers:
  - "spec"
  - "specification"
  - "contract"
  - "api-design"
  - "interface"
  - "define"
  - "spec-first"
  - "design by contract"
targets:
  - claude
  - copilot
  - opencode
  - cursor
  - windsurf
  - codex
  - agents-md
author: AI Marketplace Team
license: MIT
---

# Spec-First Development Skill

## Purpose
Enforces a development workflow where specifications are written *before* implementation, validated against requirements, and used as executable contracts throughout the lifecycle.

## Core Philosophy
> "If you can't specify it, you can't build it correctly."

## Workflow

### 1. Specification Phase
```
┌─────────────────────────────────────┐
│        WRITE SPECIFICATION          │
│  • User stories + acceptance criteria│
│  • API contracts (OpenAPI/AsyncAPI)  │
│  • Data models and schemas          │
│  • Error codes and edge cases       │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│        VALIDATE SPECIFICATION        │
│  • Stakeholder review               │
│  • Contract testing (consumer-driven)│
│  • Schema validation                │
│  • Breaking change detection        │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│        IMPLEMENT TO SPEC             │
│  • Generate types from schemas      │
│  • Implement against contracts      │
│  • Continuous validation in CI      │
│  • Update spec only via PR          │
└─────────────────────────────────────┘
```

## Specification Artifacts

### API Specification (OpenAPI 3.1)
```yaml
openapi: 3.1.0
info:
  title: Payment Service API
  version: 1.0.0
paths:
  /payments:
    post:
      summary: Create a payment
      operationId: createPayment
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/PaymentRequest'
      responses:
        '201':
          description: Payment created
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/PaymentResponse'
        '400':
          $ref: '#/components/responses/ValidationError'
        '402':
          $ref: '#/components/responses/PaymentDeclined'
components:
  schemas:
    PaymentRequest:
      type: object
      required: [amount, currency, paymentMethodId]
      properties:
        amount:
          type: integer
          minimum: 1
          description: Amount in minor units (cents)
        currency:
          type: string
          pattern: '^[A-Z]{3}$'
        paymentMethodId:
          type: string
          format: uuid
    PaymentResponse:
      type: object
      required: [id, status, createdAt]
      properties:
        id:
          type: string
          format: uuid
        status:
          type: string
          enum: [pending, processing, succeeded, failed]
        createdAt:
          type: string
          format: date-time
```

### Data Contract (JSON Schema)
```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "$id": "https://api.example.com/schemas/user/v1.json",
  "title": "User",
  "type": "object",
  "required": ["id", "email", "createdAt"],
  "properties": {
    "id": { "type": "string", "format": "uuid" },
    "email": { "type": "string", "format": "email" },
    "name": { "type": "string", "minLength": 1, "maxLength": 100 },
    "createdAt": { "type": "string", "format": "date-time" },
    "metadata": { "type": "object", "additionalProperties": true }
  },
  "additionalProperties": false
}
```

### Behavior Specification (Gherkin)
```gherkin
Feature: Payment Processing
  As a customer
  I want to pay for my order
  So that I can complete my purchase

  Scenario: Successful credit card payment
    Given a valid credit card is on file
    And the order total is $50.00
    When I submit the payment
    Then the payment should be authorized
    And the order status should be "paid"
    And a receipt should be emailed to me

  Scenario: Declined card
    Given a declined credit card is on file
    When I submit the payment
    Then the payment should be declined
    And the order status should remain "pending"
    And I should see a retry option
```

## Validation Gates

### Gate 1: Spec Review
- All endpoints have examples
- Error responses documented
- Versioning strategy defined
- Deprecation policy stated

### Gate 2: Contract Tests
```typescript
// Consumer-driven contract test (Pact example)
describe('Payment API Contract', () => {
  it('matches the spec for createPayment', () => {
    return provider.verify({
      providerBaseUrl: 'http://localhost:3000',
      pactUrls: ['../pacts/consumer-payment-provider.json'],
    });
  });
});
```

### Gate 3: Schema Validation in CI
```yaml
# .github/workflows/spec-validation.yml
- name: Validate OpenAPI Spec
  run: |
    spectral lint openapi.yaml --ruleset=extended
    swagger-codegen validate -i openapi.yaml
```

### Gate 4: Implementation Conformance
```typescript
// Generated types ensure compile-time conformance
import { PaymentRequest, PaymentResponse } from './generated/api';

async function createPayment(req: PaymentRequest): Promise<PaymentResponse> {
  // Implementation guaranteed to match spec
}
```

## Breaking Change Management

### Detection
```bash
# Compare specs
openapi-diff old-spec.yaml new-spec.yaml --markdown > CHANGES.md
```

### Classification
| Change Type | Example | Action |
|-------------|---------|--------|
| **Breaking** | Remove field, change type, new required | Major version, migration guide |
| **Non-breaking** | Add optional field, new enum value | Minor version |
| **Patch** | Fix typo, update description | Patch version |

### Policy
- Breaking changes require ADR and 2-release deprecation window
- Consumers notified via changelog and direct communication
- Old version supported for minimum 90 days

## Tooling Integration

### Spec Generation from Code (Reverse)
```bash
# For brownfield projects
swagger-codegen generate -i ./src -l openapi3 -o ./specs
```

### Code Generation from Spec (Forward)
```bash
# Typescript types
openapi-typescript openapi.yaml -o src/types/api.ts

# Server stubs
openapi-generator generate -i openapi.yaml -g nodejs-express-server -o ./server

# Client SDKs
openapi-generator generate -i openapi.yaml -g typescript-axios -o ./client
```

## Configuration
```json
{
  "specDirectory": "specs/",
  "generatedDirectory": "src/generated/",
  "validation": {
    "spectralRuleset": "extended",
    "requireExamples": true,
    "requireErrorResponses": true
  },
  "contractTesting": {
    "enabled": true,
    "provider": "pact",
    "publishResults": true
  },
  "versioning": {
    "strategy": "header",
    "headerName": "Accept-Version",
    "defaultVersion": "1"
  }
}
```

## Integration Points

### With `collaborative-planning` Skill
Use planning sessions to *create* specifications collaboratively, then enforce via spec-first.

### With `architecture-reviewer` Agent
Review specifications for architectural alignment before implementation.

### With `code-auditor` Agent
Audit implementations for spec conformance.

## Example Invocation
> "Create an OpenAPI spec for the new notification service with email, SMS, and push channels. Include webhook callbacks for delivery status. Validate against our API style guide."

## Delegation
This skill can delegate to:
- `collaborative-planning` for specification authoring workshops
- `architecture-reviewer` for spec design review
- `git-context` MCP for historical API evolution analysis