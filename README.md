# generation-skills

A versioned repository of task briefs, specifications, and tools for producing interactive educational mini-apps.

## Repository layout

| Path | Purpose |
| --- | --- |
| `src/v1/Tasks/` | Version 1 subject briefs. |
| `src/v1/output/` | Completed v1 HTML deliverables retained for human use. |
| `src/v2/Tasks/` | Version 2 subject briefs. |
| `src/v2/app-generator/` | Version 2 generator, templates, validation, examples, and tests. |
| `src/v2/specifications/` | Version 2 output, layout, visual, animation, scene, and acceptance specifications. |
| `src/v2/output/` | Completed v2 HTML deliverables and their accompanying assets. |
| `.github/`, root configuration files | Repository-wide CI and developer tooling. |

Version-specific content belongs under its matching `src/v1` or `src/v2` directory. The root contains repository-wide governance and tooling only.

## Agent workflow

The repository is a **read-only source of instructions and tools during normal generation**. An agent must not create commits, push branches, or open pull requests to publish generated work.

For a v2 mini-app, read [the v2 agent guide](src/v2/AGENT.md), [the generator skill](src/v2/app-generator/SKILL.md), and the relevant brief in [src/v2/Tasks](src/v2/Tasks/). Prepare the topic JSON and scene JavaScript as files in a temporary directory outside the repository. Run the file-based generator with explicit `--config`, `--scene`, and `--output` paths, validate the resulting HTML, and deliver the standalone file to the human.

The agent must not place temporary inputs or unfinished outputs in the repository. A human may explicitly accept a completed deliverable and add it to the relevant `src/v1/output/` or `src/v2/output/` directory. These output directories are retained artifacts, not working directories.

## Developer checks

Install the tools and Git hook:

```bash
npm install
python -m pip install --upgrade pre-commit
pre-commit install
```

Run the checks:

```bash
npm run lint:all
pre-commit run --all-files
python -m unittest discover -s src/v2/app-generator/tests -v
```

The version 2 generator workflow also builds and validates its reference application in GitHub Actions. See [CONTRIBUTING.md](CONTRIBUTING.md) for the full local workflow.
