# generation-skills

A versioned repository of task briefs, specifications, generation tools, and completed interactive educational mini-apps.

## Repository layout

| Path | Purpose |
| --- | --- |
| `src/v1/<topic>/` | Version 1 topic briefs (`task.md`) and their HTML deliverables. |
| `src/v2/00_*.md`–`src/v2/08_*.md` | Version 2 parameter registry and implementation specifications. |
| `src/v2/app-generator/` | Version 2 generator, templates, validation, examples, and tests. |
| `src/v2/done/<topic>/` | Completed version 2 HTML deliverables, assets, and their briefs. |
| `src/v3/<topic>/task.md` | Current collection of topic briefs for version 3 development. |
| `.github/`, root configuration files | Repository-wide CI and developer tooling. |

Version-specific material belongs under its matching `src/v1`, `src/v2`, or `src/v3` directory. The version 2 specifications are stored directly in `src/v2/`; there is no `Tasks/` or `specifications/` subdirectory in the current layout.

## Agent workflow

The repository is a **read-only source of instructions and tools during normal content generation**. An agent must not publish generated work by creating commits, pushing branches, or opening pull requests.

For a version 2 mini-app, read [the v2 agent guide](src/v2/AGENT.md), [the generator skill](src/v2/app-generator/SKILL.md), the applicable brief under [src/v3](src/v3/), and the relevant specifications in `src/v2/`. Prepare topic JSON and scene JavaScript in a temporary directory outside the repository. Run the file-based generator with explicit `--config`, `--scene`, and `--output` paths, validate the resulting HTML, and deliver the standalone file to the human.

Do not place temporary inputs or unfinished outputs in the repository. The completed v1 projects remain in their topic folders; completed v2 projects are archived in `src/v2/done/`. A human maintainer decides whether a newly generated artifact is ready to be added to the appropriate archive.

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
