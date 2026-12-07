# generation-skills

A versioned repository of task briefs, project requirements, generation tools, and completed interactive educational mini-apps.

## Repository layout

| Path                                 | Purpose                                                                                                    |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| `src/v1/<topic>/`                    | Version 1 topic briefs (`task.md`) and their HTML deliverables.                                            |
| `src/v2/00_*.md`–`src/v2/08_*.md`    | Version 2 human-readable requirements and acceptance criteria.                                             |
| `src/v2/app-generator/`              | Version 2 generator, JSON runtime configuration, templates, validation, examples, and tests.               |
| `src/v2/done/<topic>/`               | Completed version 2 HTML deliverables and their briefs.                                                    |
| `src/v3/<topic>/task.md`             | Version 3 topic briefs.                                                                                    |
| `src/v3/00_*.md`–`src/v3/08_*.md`    | Version 3 product behavior and design requirements; tool parameters are documented only in the v3 skill.   |
| `src/v3/app-generator/`              | Version 3 skill, JSON runtime configuration, framed mini-app generator, shared modal, examples, and tests. |
| `tooling.json`                       | Canonical configuration for human-run ESLint, Stylelint, and Ruff rules and source globs.                  |
| `dprint.json`                        | Canonical formatting configuration and pinned formatter plugins for the repository.                        |
| `.vscode/`                           | Recommended editor extensions and shared formatting/lint diagnostics settings.                             |
| `.github/`, root configuration files | Repository-wide CI and developer tooling.                                                                  |

Version-specific material belongs under its matching `src/v1`, `src/v2`, or `src/v3` directory. Version 2 and version 3 are independent generators; do not mix their runtime code or templates.

## Agent workflow

The repository is a **read-only source of instructions and tools during normal content generation**. Do not publish generated deliverables by creating commits, pushing branches, or opening pull requests.

For a version 2 mini-app, read [the v2 agent guide](src/v2/AGENT.md), [the v2 generator skill](src/v2/app-generator/SKILL.md), and the applicable brief under [src/v3](src/v3/).

For a version 3 mini-app, read [the v3 agent guide](src/v3/AGENT.md), [the v3 generator skill](src/v3/app-generator/SKILL.md), and the applicable brief under [src/v3/](src/v3/).

The skills are the sole detailed source for generator arguments, input schemas, and scene APIs. Numbered specifications describe project behavior and design goals only. Prepare task inputs and generated outputs outside the repository, follow the selected skill, validate the result, and deliver the standalone file to the human.

Do not place temporary inputs or unfinished outputs in the repository. Completed v1 projects remain in their topic folders; completed v2 projects are archived in `src/v2/done/`. A human maintainer decides whether a newly generated artifact is ready to be added to the appropriate archive.

## Developer setup

Install the tools and Git hook:

```bash
npm install
npm install --global dprint@0.64.3
python -m pip install --upgrade pre-commit ruff
pre-commit install
```

Install the recommended VS Code extensions from `.vscode/extensions.json`. dprint is the only formatter for supported project files. VS Code uses it on save, and the same pinned plugins and rules are used by the CLI and pre-commit.

Format the entire project:

```bash
npm run format
```

Check formatting without modifying files:

```bash
npm run format:check
```

Pre-commit runs the same non-mutating dprint check on staged files. It does not run ESLint, Stylelint, or Ruff lint checks and does not change files.

## Human-run linting

Static analysis is intentionally separate from formatting and is not run by agents or pre-commit. Human maintainers can run:

```bash
npm run lint:all
```

The lint rules and source globs live in `tooling.json`. ESLint and Stylelint adapters read that file directly; the Ruff lint section in `pyproject.toml` is generated from it by `python scripts/sync-ruff-config.py`.

Run the version 2 and version 3 generator tests:

```bash
python -m unittest discover -s src/v2/app-generator/tests -v
python -m unittest discover -s src/v3/app-generator/tests -v
```

GitHub Actions checks formatting for files changed in a push or pull request. The generator regression workflow builds and validates the reference applications for both generators. See [CONTRIBUTING.md](CONTRIBUTING.md) for the local workflow.

# Version 3 — Framed Interactive Mini-App Generator

Version 3 creates standalone mini-apps for educational and explanatory video. It adds a shared framed stage, vertical and horizontal presentation, a grid backdrop, a separate subtitle window, and one reusable control modal.

## Required workflow

1. Read [AGENT.md](AGENT.md) and [app-generator/SKILL.md](app-generator/SKILL.md).
2. Read the selected topic brief under this directory.
3. Use the numbered documents for user-visible behavior and design requirements only.
4. Follow the skill to prepare the topic and scene, generate the application, and validate it.
5. Keep temporary files outside the repository and deliver the standalone HTML file for human review.

The skill is the sole detailed reference for tool arguments, input schemas, internal configuration, renderer interfaces, and validation commands. Other documents intentionally avoid duplicating those details.

## Components

- `app-generator/config/` — machine-readable settings loaded automatically by the generator.
- `app-generator/templates/` — shared document, styles, runtime, and UI components.
- `app-generator/scripts/` — generation and structural validation.
- `app-generator/examples/` — maintainer and CI fixtures only.
- `app-generator/tests/` — generator regression tests.
- `00_project-overview.md` and `01–08` documents — high-level product behavior and acceptance criteria.

Do not hand-author the shared document, framed layout, grid background, subtitle component, control modal, playback runtime, or keyboard handlers. Topic-specific rendering belongs inside the supplied scene scope.
