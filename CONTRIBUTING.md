# Development and Quality Checks

## Local setup

The generator and repository tooling require Python 3.13 or later. Frontend tooling runs on Node.js 24.15.0.

```bash
npm install
npm install --global dprint@0.64.3
python -m pip install --upgrade pre-commit ruff
pre-commit install
```

## Formatting

dprint is the single formatter for JavaScript, JSON/JSONC/JSON5, Markdown, CSS, Python, shell scripts, TOML, YAML, and source HTML templates. Plugin versions and formatting rules are pinned in `dprint.json`.

Format every supported file in the repository:

```bash
npm run format
```

Check formatting without changing files:

```bash
npm run format:check
```

VS Code uses the dprint extension as the default formatter for supported languages. Formatting on save and the CLI therefore use the same configuration. Do not run language-specific formatters independently or use linter autofixes as formatters.

Completed HTML deliverables under `done/` are intentionally excluded from formatting so their archived output remains unchanged. Source HTML templates under `src/app-generator/templates/` are formatted normally.

## Human-run linting

Linters are separate from formatting. They are intended for human maintainers and are not executed by the formatting command, pre-commit, or the formatting CI workflow.

Run all static checks:

```bash
npm run lint:all
```

The canonical ESLint, Stylelint, and Ruff lint rules and source globs are in `tooling.json`. ESLint and Stylelint read that file directly. The native Ruff lint section in `pyproject.toml` is generated from `tooling.json`; after changing Ruff rules, regenerate it with:

```bash
python scripts/sync-ruff-config.py
```

## Pre-commit and CI

Install the Git hook once:

```bash
pre-commit install
```

On commit, pre-commit runs `dprint check` only for staged supported files. This is a read-only check: it rejects formatting differences but does not reformat files or run linters. Run `npm run format` before committing when formatting changes are needed.

GitHub Actions checks the same formatting hook for changed files in pushes and pull requests. A manually dispatched workflow can check all tracked files. The generator regression workflow builds and validates reference applications for both generator versions.

## Generator tests

Run the version 2 generator tests:

```bash
python -m unittest discover -s src/v2/app-generator/tests -v
```

Run the version 3 generator tests:

```bash
python -m unittest discover -s src/v3/app-generator/tests -v
```

## Completed deliverables

Completed HTML deliverables under `done/` are retained for human use and excluded from automatic source formatting. Do not edit them unless a human maintainer explicitly requests a maintenance fix. A maintainer decides whether a newly generated artifact is ready for archival.
