# AGENTS.md

## Project Overview

Penguin CLI is a local-first TypeScript CLI for interacting with locally running LLM inference runtimes through OpenAI-compatible APIs.

The project is currently an early-stage CLI prototype.

### Current Implementation

The implemented workflow currently supports:

- `penguin run [prompt...]` — send a prompt to the configured LLM runtime.
- `penguin model` — retrieve available models and interactively select one.
- Local JSON configuration.
- LM Studio as the currently implemented inference runtime.

The current implementation follows this flow:

`CLI → Command → LLM Client → OpenAI-compatible API`

### Important: Planned Architecture vs. Current Implementation

The README may describe future architecture and capabilities, including:

- Orchestrator
- Planner / Worker / Reviewer
- Agent roles
- Task management
- Workflow state
- Multi-agent execution

These are planned concepts, not implemented features.

Do not assume they exist or introduce them unless explicitly requested.

---

## Engineering Principles

### 1. Inspect Before Changing

Before implementing a feature:

- Inspect the relevant source files.
- Understand the existing data flow and responsibility boundaries.
- Check how the proposed change interacts with existing behavior.
- Identify the smallest set of files that needs modification.

Do not assume the architecture based on README descriptions alone.

### 2. Prefer Small, Verifiable Changes

- Prefer focused changes over broad refactoring.
- Preserve existing behavior unless the task explicitly requires changing it.
- Avoid introducing abstractions without a demonstrated need.
- Do not refactor unrelated code as part of a feature implementation.

A successful implementation should be understandable, reviewable, and verifiable.

### 3. Avoid Premature Generalization

Do not introduce infrastructure merely to anticipate hypothetical future requirements.

Examples of currently out-of-scope architecture include:

- General-purpose plugin systems.
- Dynamic provider registries.
- Multi-provider orchestration frameworks.
- Agent swarm infrastructure.
- Workflow engines.
- Desktop application architecture.

When a second concrete implementation demonstrates a need for shared abstractions, evaluate the smallest appropriate abstraction based on actual differences.

### 4. Preserve Local-first Design

Penguin CLI is intended to work with locally running inference runtimes.

- Do not introduce cloud API dependencies without explicit approval.
- Do not assume users have a paid API key.
- Do not automatically install, start, or manage inference runtime processes unless explicitly requested.
- Keep runtime-specific responsibilities outside the CLI whenever they belong to the inference server.

---

## Current Architecture

```text
src/
├── index.ts
├── commands/
│   ├── run.ts
│   └── model.ts
├── config/
│   └── store.ts
└── llm/
    └── client.ts
```

### Module Responsibilities

| Module | Responsibility |
|---|---|
| `src/index.ts` | CLI initialization and command registration |
| `src/commands/run.ts` | Prompt input, command execution, output and exit code |
| `src/commands/model.ts` | Model listing, interactive selection and saving |
| `src/config/store.ts` | Local configuration file location, reading, parsing and writing |
| `src/llm/client.ts` | OpenAI-compatible API communication and LLM-related error handling |

These are the current boundaries, not requirements to preserve every implementation detail forever.

When modifying responsibilities, explain why the change is necessary.

---

## Configuration Guidelines

The current configuration system supports LM Studio.

### Existing Configuration Behavior

- `LM_STUDIO_MODEL` environment variable takes precedence over the saved model configuration.
- The saved configuration is stored in `config.json`.
- Configuration location follows `XDG_CONFIG_HOME` when available.
- Otherwise, the default location is `~/.config/penguin-cli/config.json`.
- `LM_STUDIO_BASE_URL` overrides the default API endpoint.
- The current default endpoint is `http://localhost:1249/v1`.

### Configuration Rules

When introducing new configuration:

- Preserve existing LM Studio defaults and behavior.
- Document environment variable and config file precedence.
- Avoid silently changing existing configuration formats.
- Keep provider-specific settings explicit.
- Handle missing or invalid configuration with understandable errors.

Do not assume that a future provider must reuse LM Studio's configuration keys.

---

## Implementation Guidelines

- Use TypeScript and follow the existing project conventions.
- Reuse existing dependencies and communication paths when appropriate.
- Avoid adding dependencies unless they provide clear value.
- Keep CLI interaction and API communication responsibilities reasonably separated.
- Handle expected connection and API failures with actionable error messages.
- Do not silently swallow errors.
- Avoid exposing unnecessary internal implementation details in CLI output.

When modifying an existing workflow, consider:

- Existing user configuration.
- Environment variable precedence.
- Missing or invalid configuration.
- Runtime availability.
- Empty or unexpected API responses.
- Exit codes and user-facing error messages.

---

## Validation and Testing

The project does not currently have a formal automated test framework.

Do not assume that a test script, lint script, or formatting script exists.

### Minimum Validation

For source code changes:

```bash
npm run build
```

For CLI entry point or command registration changes:

```bash
node dist/index.js --help
```

### Integration Validation

When a change affects runtime communication or configuration, perform relevant manual verification when the required runtime is available.

Examples:

```bash
node dist/index.js model
node dist/index.js run "Hello Penguin"
```

For runtime-specific changes, verify:

- Correct endpoint selection.
- Correct model selection.
- Configuration precedence.
- Connection failure handling.
- API response handling.

If a required runtime is unavailable, clearly report what was verified and what remains unverified.

Never claim that an integration test passed if it was not actually executed.

---

## Scope Boundaries

Unless explicitly requested, do not:

- Build a desktop UI or Tauri application.
- Implement agent orchestration or swarm workflows.
- Add memory middleware or workflow persistence.
- Introduce a general-purpose plugin system.
- Automatically manage local inference server processes.
- Implement model-internal features inside Penguin CLI.

Keep each implementation focused on its current issue or explicitly agreed scope.

---

## Working Agreement

Before implementation:

1. Inspect the existing code.
2. Explain the proposed changes and affected modules.
3. Identify potential compatibility risks.
4. Wait for approval when the task requires an architectural decision or expands the agreed scope.

After implementation:

1. Summarize the changes.
2. Explain important design decisions.
3. Report validation commands and actual results.
4. Clearly identify anything not tested or still incomplete.

The goal is not to build the largest possible architecture.

The goal is to evolve Penguin CLI through small, understandable, and verifiable steps.
