# generation-skills

A repository of instructions and tools for generating standalone interactive educational mini-apps. It contains one supported generator (v3) and an archive of retained topic briefs and deliverables.

## Repository layout

- `app-generator/` — generator source, machine-readable configuration, shared templates, validation scripts, examples, tests, and the authoritative [generator skill](app-generator/SKILL.md).
- `done/<topic>/` — retained topic briefs, HTML applications, and related deliverables.
- `AGENT.md` — instructions and repository boundaries for agents.
- `PROMPT-TEMPLATE.md` — reusable structure for a topic brief.
- `dprint.json` and `.pre-commit-config.yaml` — formatting and commit checks.
- `.github/workflows/` — formatting and generator regression workflows.

## Generate an application

Read [`AGENT.md`](AGENT.md), [`app-generator/SKILL.md`](app-generator/SKILL.md), and the topic brief before starting. The skill is the only detailed source for generator arguments, accepted input, internal settings, scene interfaces, and validation commands.

Keep task inputs, generated applications, and intermediate files outside the repository. Normal generation is read-only: return the standalone HTML file for human review. A maintainer decides whether a deliverable should be added to `done/`.

## Development

Requirements: Python 3.13 or later and Node.js 22.22.1 or later.

Install the Node dependencies, pre-commit, and the Git hook:

```bash
npm ci
python -m pip install --upgrade pre-commit
pre-commit install
```

dprint is installed as a locked project dependency. Do not install a separate global version.

Format supported source files:

```bash
npm run format
```

Check formatting without modifying files:

```bash
npm run format:check
```

Run the generator regression tests:

```bash
python -m unittest discover -s app-generator/tests -v
```

The example generation and validation commands are documented in the generator skill. The formatter excludes archived HTML under `done/` and the CSS template containing generator placeholders. Pre-commit checks staged supported files; GitHub Actions checks changed files on pushes and pull requests and runs the generator regression suite.
