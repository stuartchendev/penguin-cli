# 🐧 Penguin CLI

A local-first multi-agent CLI prototype powered by local language models.

Penguin CLI is an experimental project for exploring how a small, role-based agent workflow can be coordinated from a command-line interface while keeping execution local and understandable.

## Goals

- Connect to a local language model through LM Studio or llama.cpp.
- Represent different agent roles with focused prompts and responsibilities.
- Keep workflow state explicit and centrally managed.
- Produce outputs that can be inspected and verified.
- Start with a small, modular architecture and add complexity incrementally.

## Initial Architecture

```text
Penguin CLI
    |
    v
Orchestrator
    |
    +--> Planner Agent
    |
    +--> Worker Agent
    |
    +--> Reviewer Agent
    |
    +--> Task Manager
              |
              v
        JSON Task Storage

All agents use a shared Local Model Client.
```

The initial prototype uses one local model for multiple roles. Separate models and parallel execution are not required for the first milestone.

## Planned Tech Stack

- **Runtime:** Node.js
- **Language:** TypeScript
- **Local model runtimes:** LM Studio and llama.cpp
- **Model API:** OpenAI-compatible API
- **CLI:** Commander
- **Initial persistence:** JSON files

## Initial Workflow

1. Receive a task through the CLI.
2. Create a task record.
3. Ask the Planner Agent to break the task into manageable steps.
4. Ask the Worker Agent to produce an artifact.
5. Ask the Reviewer Agent to inspect the result.
6. Let the Orchestrator determine and persist the final task status.

The Orchestrator owns the workflow state. Agents return structured results; they do not independently control the overall task lifecycle.

## First Milestone: CLI to Local Model

The first milestone is intentionally small:

- [ ] Initialize a TypeScript CLI project.
- [ ] Accept a `run` command and task input.
- [x] Connect to an OpenAI-compatible local model endpoint.
- [x] Send a prompt to the selected local model.
- [x] Display the model response.

Example:

```bash
penguin run "Hello Penguin"
```

The endpoint and model identifier are configurable for both supported local runtimes.

## Providers

Penguin CLI supports LM Studio and llama.cpp through the same OpenAI-compatible API:

| Provider | Default base URL | Model variable | Base URL variable |
| --- | --- | --- | --- |
| LM Studio | `http://localhost:1249/v1` | `LM_STUDIO_MODEL` | `LM_STUDIO_BASE_URL` |
| llama.cpp | `http://localhost:8080/v1` | `LLAMA_CPP_MODEL` | `LLAMA_CPP_BASE_URL` |

Start the provider's server before using `penguin model` or `penguin run`.

### Selecting a provider and model

Run `penguin model` to select a provider and then choose one of the models exposed by its
server. Each provider's model is saved independently in the user-editable JSON file
`~/.config/penguin-cli/config.json`:

```json
{
  "provider": "lm-studio",
  "LM_STUDIO_MODEL": "your-lm-studio-model-id",
  "LLAMA_CPP_MODEL": "your-llama-cpp-model-id"
}
```

Use `PENGUIN_PROVIDER=lm-studio` or `PENGUIN_PROVIDER=llama.cpp` to override the saved provider
for one invocation. If it is absent, Penguin uses the saved provider; if the config also has no
provider, it defaults to LM Studio.

For every setting, the precedence is:

```text
environment variable > config value > provider default
```

For example, to run against llama.cpp without changing the saved config:

```bash
PENGUIN_PROVIDER=llama.cpp \
LLAMA_CPP_MODEL=your-model-id \
LLAMA_CPP_BASE_URL=http://localhost:8080/v1 \
penguin run "Hello Penguin"
```

Existing configs containing only `LM_STUDIO_MODEL` remain valid and are treated as LM Studio
configs. They are not rewritten at startup. Running `penguin model` may update the config when
you explicitly save a new selection.

### Verification

Both LM Studio and llama.cpp have been manually verified with the `/models` and chat-completion
flows. Mock OpenAI-compatible endpoint tests should be recorded separately from tests against a
real llama.cpp server.

## First Demo Project

The first end-to-end demonstration will be a simple webpage featuring a cute penguin hugging a blanket.

This is a small, concrete task for testing the planner → worker → reviewer workflow. The webpage is a demo artifact, not the CLI's product scope.

## Out of Scope for the Initial Prototype

- Parallel agent execution
- Automatic routing between providers
- Unrestricted terminal or shell execution
- Cloud workers
- Browser automation
- Web dashboards
- Automatic recovery or complex scheduling

These may be explored later, but they are not part of the initial milestone.

## Engineering Principles

- **Explicit ownership:** The Orchestrator owns task and workflow state.
- **Small responsibilities:** Each agent has a focused role.
- **Controlled execution:** Agent outputs are structured; file writes are handled by controlled application code.
- **Verifiable results:** An agent claiming success is not proof that an artifact is correct.
- **Incremental complexity:** Prefer a small, testable slice over a large framework.

---

Built by Stuart 🐧

*The blanket belongs to the penguin. Always.*
