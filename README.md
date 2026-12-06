# generation-skills

A versioned repository of task briefs, specifications, generation tools, and completed interactive educational mini-apps.

## Repository layout

| Path | Purpose |
| --- | --- |
| `src/v1/<topic>/` | Version 1 topic briefs (`task.md`) and their HTML deliverables. |
| `src/v2/00_*.md`–`src/v2/08_*.md` | Version 2 parameter registry and implementation specifications. |
| `src/v2/app-generator/` | Version 2 generator, JSON runtime configuration, templates, validation, examples, and tests. |
| `src/v2/done/<topic>/` | Completed version 2 HTML deliverables and their briefs. |
| `src/v3/<topic>/task.md` | Version 3 topic briefs. |
| `src/v3/00_*.md`–`src/v3/08_*.md` | Version 3 generator specifications and acceptance criteria. |
| `src/v3/app-generator/` | Version 3 skill, JSON runtime configuration, framed mini-app generator, shared modal, examples, and tests. |
| `tooling.json` | Canonical JSON configuration for ESLint, Stylelint, Ruff, and source-file patterns. |
| `.github/`, root configuration files | Repository-wide CI and developer tooling. |

Version-specific material belongs under its matching `src/v1`, `src/v2`, or `src/v3` directory. Version 2 and version 3 are independent generators; do not mix their runtime code or templates.

## Agent workflow

The repository is a **read-only source of instructions and tools during normal content generation**. Do not publish generated deliverables by creating commits, pushing branches, or opening pull requests.

For a version 2 mini-app, read [the v2 agent guide](src/v2/AGENT.md), [the v2 generator skill](src/v2/app-generator/SKILL.md), the applicable brief under [src/v3](src/v3/), and the relevant specifications in `src/v2/`.

For a version 3 mini-app, read [the v3 agent guide](src/v3/AGENT.md), [the v3 generator skill](src/v3/app-generator/SKILL.md), the applicable brief under `src/v3/`, and the numbered specifications under `src/v3/`.

Prepare topic JSON and scene JavaScript in a temporary directory outside the repository. The generator loads shared runtime settings from the version-specific `app-spec.json`; do not extract machine parameters from Markdown or pass them in tool arguments. Run the file-based generator with explicit `--config`, `--scene`, and `--output` paths, validate the resulting HTML, and deliver the standalone file to the human.

Do not place temporary inputs or unfinished outputs in the repository. Completed v1 projects remain in their topic folders; completed v2 projects are archived in `src/v2/done/`. A human maintainer decides whether a newly generated artifact is ready to be added to the appropriate archive.

## Developer checks

Install the tools and Git hook:

```bash
npm install
python -m pip install --upgrade pre-commit ruff
pre-commit install
```

Run the checks:

```bash
npm run lint:all
pre-commit run --all-files
python -m unittest discover -s src/v2/app-generator/tests -v
python -m unittest discover -s src/v3/app-generator/tests -v
```

GitHub Actions builds and validates the reference applications for both generators. See [CONTRIBUTING.md](CONTRIBUTING.md) for the full local workflow.
