---
description: Break specification into tasks with estimates and owners
---

⚠️ **GATE ENFORCEMENT: THIS COMMAND ONLY CREATES TASK PLAN. DO NOT IMPLEMENT TASKS, GENERATE CODE, OR EXECUTE ANYTHING.**

# /devkit-spec/plan

**Gate 2: Tasks Defined** — Break spec into actionable tasks with estimates and owners.

**MANDATORY BEHAVIOR:**
- FIRST: Read `.devkit-spec/pipeline-state-{SPEC}.json`
- VERIFY: Gate 1 has `status: "passed"` (spec approved)
- IF Gate 1 missing → **BLOCK** with: "Run `/devkit-spec/spec apply SPEC-XXX` first to approve spec"
- ONLY create `.devkit-spec/tasks-{SPEC}.json`
- Update pipeline-state.json gate 2 → passed
- **STOP** — tell user next step: `/devkit-spec/validate SPEC-XXX`
- **NEVER** implement tasks, generate code, run cargo, npm, or any commands

Invokes `collaborative-planning` skill (which enforces Gate 2).

## Usage

```bash
# Generate task breakdown from spec
/devkit-spec/plan SPEC-042

# With custom sprint capacity
/devkit-spec/plan SPEC-042 --sprint 30

# View existing plan
/devkit-spec/plan SPEC-042 --view
```

## Output

Creates `.devkit-spec/tasks-SPEC-042.json`:

```json
{
  "spec": "SPEC-042",
  "sprintCapacity": 40,
  "totalEstimate": 38,
  "tasks": [
    {
      "id": "TASK-042-01",
      "title": "Design refund data model",
      "type": "design",
      "estimate": 3,
      "owner": "@dev1",
      "dependsOn": [],
      "acceptanceCriteria": ["ERD documented", "JSON Schema created"]
    },
    {
      "id": "TASK-042-02",
      "title": "Implement refund initiation endpoint",
      "type": "backend",
      "estimate": 8,
      "owner": "@dev2",
      "dependsOn": ["TASK-042-01"],
      "acceptanceCriteria": ["POST /refunds returns 202", "Idempotency handled", "Unit tests ≥ 80%"]
    },
    {
      "id": "TASK-042-03",
      "title": "Implement refund status polling",
      "type": "backend",
      "estimate": 5,
      "owner": "@dev2",
      "dependsOn": ["TASK-042-02"],
      "acceptanceCriteria": ["GET /refunds/{id} returns status", "Webhook on completion"]
    },
    {
      "id": "TASK-042-04",
      "title": "Integrate with payment gateway refund API",
      "type": "integration",
      "estimate": 8,
      "owner": "@dev3",
      "dependsOn": ["TASK-042-02"],
      "acceptanceCriteria": ["Gateway refund call works", "Error handling for gateway failures"]
    },
    {
      "id": "TASK-042-05",
      "title": "Contract tests for refund API",
      "type": "test",
      "estimate": 5,
      "owner": "@dev1",
      "dependsOn": ["TASK-042-02"],
      "acceptanceCriteria": ["Pact tests generated", "Provider verified"]
    },
    {
      "id": "TASK-042-06",
      "title": "Integration tests for refund flow",
      "type": "test",
      "estimate": 5,
      "owner": "@dev3",
      "dependsOn": ["TASK-042-03", "TASK-042-04"],
      "acceptanceCriteria": ["End-to-end refund flow works", "Failure scenarios covered"]
    },
    {
      "id": "TASK-042-07",
      "title": "Update OpenAPI spec with refund endpoints",
      "type": "docs",
      "estimate": 2,
      "owner": "@dev1",
      "dependsOn": ["TASK-042-02"],
      "acceptanceCriteria": ["SPEC-042.yaml updated", "Examples added"]
    },
    {
      "id": "TASK-042-08",
      "title": "Create ADR for idempotency strategy",
      "type": "adr",
      "estimate": 3,
      "owner": "@architect",
      "dependsOn": [],
      "acceptanceCriteria": ["ADR-012 accepted", "Linked to SPEC-042"]
    }
  ],
  "criticalPath": ["TASK-042-01", "TASK-042-02", "TASK-042-03", "TASK-042-06"],
  "parallelTracks": [
    ["TASK-042-04", "TASK-042-05", "TASK-042-07"],
    ["TASK-042-08"]
  ]
}
```

## Pipeline Integration

After `/devkit-spec:plan SPEC-042`:
- Updates gate 2 → passed in pipeline state
- Enables `/devkit-spec:validate` (gate 3)

## Task Types

| Type | Description | Typical Owner |
|------|-------------|---------------|
| `design` | Data model, API design, architecture | @dev / @architect |
| `backend` | Server implementation | @dev |
| `frontend` | UI implementation | @dev |
| `integration` | External service integration | @dev |
| `test` | Test implementation | @dev / @qa |
| `docs` | Documentation, spec updates | @dev |
| `adr` | Architectural decision | @architect |
| `ops` | Deployment, monitoring | @devops |