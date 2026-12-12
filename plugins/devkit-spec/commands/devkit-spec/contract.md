---
name: devkit-spec:contract
description: Consumer-driven contract testing with Pact
arguments:
  - name: action
    description: Action to perform
    required: true
    choices: [generate, verify, publish, can-i-deploy, apply]
  - name: spec
    description: Specification ID
  - name: provider
    description: Provider service name
  - name: consumer
    description: Consumer service name
  - name: version
    description: Consumer version
  - name: broker
    description: Pact Broker URL (or PACT_BROKER_URL env)
---

# /devkit-spec:contract

**Gate 7: Contracts Verified** — Consumer-driven contract testing with Pact.

Invokes `contract-testing` skill.

## Usage

```bash
# Generate contracts from spec (creates pacts)
/devkit-spec:contract generate --spec SPEC-042

# Verify provider against contracts
/devkit-spec:contract verify --provider payment-service --consumer order-service

# Publish contracts to broker
/devdevkit-spec:contract publish --provider payment-service --version 1.2.0

# Check if safe to deploy
/devkit-spec:contract can-i-deploy --provider payment-service --version 1.2.0

# Apply — marks contracts as verified in pipeline
/devkit-spec:contract apply --spec SPEC-042
```

## Contract Flow

```
Consumer (order-service)          Provider (payment-service)
       │                                │
       ├── Generates Pact ─────────────►│
       │                                │
       │         Pact Broker ◄──────────┤
       │    (publishes contracts)       │
       │                                │
       │         Verification ◄─────────┤
       │    (runs provider tests)       │
       │                                │
       │         Can I Deploy? ◄────────┤
       │    (checks compatibility)      │
```

## Pactfile.json

```json
{
  "pactDir": ".devkit-spec/tests/contract/pacts",
  "consumers": [
    {
      "name": "order-service",
      "pacts": [
        "consumer-order-service-provider-payment-service.json"
      ]
    },
    {
      "name": "refund-service",
      "pacts": [
        "consumer-refund-service-provider-payment-service.json"
      ]
    }
  ],
  "provider": {
    "name": "payment-service",
    "verificationResults": {
      "consumer-order-service": "passed",
      "consumer-refund-service": "passed"
    }
  },
  "broker": {
    "url": "https://pact-broker.company.com",
    "publishVerificationResults": true
  }
}
```

## Pipeline Integration

After `/devkit-spec:contract verify` + `publish`:
- Gate 7 → passed
- Enables gate 8 (traceability)

## Commands Detail

### Generate
```bash
/devkit-spec:contract generate --spec SPEC-042
```
Creates pacts in `.devkit-spec/tests/contract/pacts/` from spec examples.

### Verify
```bash
/devkit-spec:contract verify --provider payment-service --consumer order-service
```
Runs provider verification against published pacts.

### Publish
```bash
/devkit-spec:contract publish --provider payment-service --version 1.2.0
```
Publishes pacts + verification results to broker.

### Can I Deploy
```bash
/devkit-spec:contract can-i-deploy --provider payment-service --version 1.2.0
```
Returns ✅ if all consumer pacts verified, ❌ if any failing.

## Delegation

- `contract-testing` skill: Pact generation, verification, publishing, broker integration
- Config from plugin.json: `config.contract-testing`