---
name: devkit-spec:asyncapi
description: Create, edit, or validate AsyncAPI 3.0 specifications
arguments:
  - name: action
    description: Action to perform
    required: true
    choices: [create, edit, validate, apply]
  - name: spec
    description: Specification ID (e.g., SPEC-042)
  - name: title
    description: API title (for create)
  - name: protocol
    description: Messaging protocol
    choices: [kafka, amqp, mqtt, websocket, http, redis]
    default: kafka
---

# /devkit-spec:asyncapi

**Gate 1: Spec Authored** — Create and manage AsyncAPI specifications for event-driven APIs.

Invokes `spec-authoring` skill.

## Usage

```bash
# Create new AsyncAPI spec
/devkit-spec:asyncapi create --spec SPEC-015 --title "Notification Events" --protocol kafka

# Edit existing spec
/devkit-spec:asyncapi edit --spec SPEC-015

# Validate spec
/devkit-spec:asyncapi validate --spec SPEC-015

# Apply — marks spec as approved
/devkit-spec:asyncapi apply --spec SPEC-015
```

## Create Options

| Option | Description | Default |
|--------|-------------|---------|
| `--spec` | Spec ID (required) | — |
| `--title` | API title (required for create) | — |
| `--protocol` | kafka \| amqp \| mqtt \| websocket \| http \| redis | kafka |
| `--version` | API version | 1.0.0 |
| `--servers` | Comma-separated server configs | — |

## Output

Creates `specs/asyncapi/SPEC-015.yaml`:

```yaml
---
specVersion: "1.0"
specType: "asyncapi"
id: "SPEC-015"
title: "Notification Events"
status: "draft"
version: "1.0.0"
author: "@username"
tags: ["notification", "events", "async"]
relatedAdrs: ["ADR-008"]
---

asyncapi: 3.0.0
info:
  title: Notification Events
  version: 1.0.0
channels:
  notifications:
    address: notifications
    messages:
      notificationSent:
        payload:
          $ref: '#/components/schemas/NotificationEvent'
components:
  schemas:
    NotificationEvent:
      type: object
      required: [eventId, type, timestamp, payload]
      properties:
        eventId:
          type: string
          format: uuid
        type:
          type: string
          enum: [email, sms, push, webhook]
        timestamp:
          type: string
          format: date-time
        payload:
          type: object
```

## Pipeline Integration

Same as `/devkit-spec:openapi` — updates gate 1 in pipeline state.