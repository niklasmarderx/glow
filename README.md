# claw

**Command-line hub for your local AI ecosystem.** `claw` connects [ember](https://github.com/niklasmarderx/Ember), [toolbelt](https://github.com/niklasmarderx/toolbelt), [recall](https://github.com/niklasmarderx/recall), and [agentcron](https://github.com/niklasmarderx/agentcron) into a single CLI for daily AI-powered workflows.

```
claw research "rust async runtimes"   # web research → saves markdown note
claw ask "what is a monad?"           # quick question, streamed answer
claw digest                           # trigger your morning AI digest
claw memory "async rust"              # search long-term memory via recall
```

## Ecosystem

| Tool | Role |
|------|------|
| [ember](https://github.com/niklasmarderx/Ember) | LLM backend — runs research & answers questions |
| [toolbelt](https://github.com/niklasmarderx/toolbelt) | MCP server — web fetch, notes, GitHub tools |
| [recall](https://github.com/niklasmarderx/recall) | Persistent AI memory (SQLite + MCP) |
| [agentcron](https://github.com/niklasmarderx/agentcron) | Scheduled AI digest jobs |

## Install

```sh
git clone https://github.com/niklasmarderx/claw
cd claw
npm install
npm run build
npm link          # makes `claw` available globally
```

Or install directly:
```sh
npm install -g claw
```

## Commands

### `claw research <topic>`

Runs a deep research session via ember (which uses web search), then saves the result as a structured markdown note.

```sh
claw research "WebAssembly component model"
claw research "Rust ownership rules" --no-save    # skip saving note
claw research "async Python" --memory             # also save to recall
```

Options:
- `--save` / `--no-save` — save as markdown note (default: on)
- `--memory` — also save a summary to recall long-term memory

Notes are saved to `~/notes/research/YYYY-MM-DD-topic.md` (configure with `CLAW_NOTES_DIR`).

### `claw ask <question>`

Quick one-shot question answered by ember with streaming output.

```sh
claw ask "explain the difference between TCP and UDP"
claw ask "write a bash one-liner to find all large files"
```

### `claw digest [job]`

Triggers an [agentcron](https://github.com/niklasmarderx/agentcron) job on demand. Defaults to `daily-github-digest`.

```sh
claw digest                          # run default digest job
claw digest weekly-tech-news         # run a named job
```

### `claw memory <query>` (alias: `recall`)

Searches your [recall](https://github.com/niklasmarderx/recall) long-term memory.

```sh
claw memory "rust async"
claw recall "angular upgrade"
```

## Configuration

| Variable | Default | Description |
|---|---|---|
| `CLAW_EMBER_BIN` | `ember` | Path to ember binary |
| `CLAW_RECALL_BIN` | `recall` | Path to recall binary |
| `CLAW_AGENTCRON_BIN` | `agentcron` | Path to agentcron binary |
| `CLAW_NOTES_DIR` | `~/notes/research` | Where to save research notes |
| `CLAW_DIGEST_JOB` | `daily-github-digest` | Default agentcron job name |

## Requirements

- **ember** — [install from source](https://github.com/niklasmarderx/Ember)
- **recall** (optional) — [install from source](https://github.com/niklasmarderx/recall) (`cargo install --path .`)
- **agentcron** (optional) — `npm install -g agentcron`

claw degrades gracefully when recall or agentcron are not installed.

## License

MIT
