# Development and Quality Checks

## Local setup

The generator and repository tooling require Python 3.13 or later. Frontend tooling runs on Node.js 24.15.0.

```bash
npm install
python -m pip install --upgrade pre-commit ruff
python scripts/sync-ruff-config.py
python scripts/sync-editor-settings.py
pre-commit install
```

## Editor setup

Install the recommended extensions listed in `.vscode/extensions.json`. The workspace formats the active document on save. ESLint, Stylelint, and Ruff publish diagnostics for supported file types, and their available fixes are applied to the active document when it is saved.

Formatting parameters for editor-supported languages and Ruff are maintained in `tooling.json`. The workspace settings and Ruff's native `pyproject.toml` configuration are generated adapters. After changing formatting values, regenerate both adapters:

```bash
python scripts/sync-ruff-config.py
python scripts/sync-editor-settings.py
```

CI and the Python lint runner use `--check` to detect stale generated settings. Do not edit generated formatting values in `.vscode/settings.json` or the Ruff block in `pyproject.toml` directly.

## Manual checks

Run the repository-wide static checks and hooks:

```bash
npm run lint:all
pre-commit run --all-files
```

Run the version 2 generator tests and validate its reference application:

```bash
python -m unittest discover -s src/v2/app-generator/tests -v
python src/v2/app-generator/scripts/generate_app.py \
  --config src/v2/app-generator/examples/scene.json \
  --scene src/v2/app-generator/examples/scene.js \
  --output /tmp/generator-example.html
python src/v2/app-generator/scripts/validate_app.py /tmp/generator-example.html
```

Run the version 3 generator tests and validate its reference application:

```bash
python -m unittest discover -s src/v3/app-generator/tests -v
python src/v3/app-generator/scripts/generate_app.py \
  --config src/v3/app-generator/examples/scene.json \
  --scene src/v3/app-generator/examples/scene.js \
  --output /tmp/v3-generator-example.html
python src/v3/app-generator/scripts/validate_app.py /tmp/v3-generator-example.html
```

All linter rules, Ruff formatting parameters, and source globs are maintained in the root `tooling.json`. The ESLint, Stylelint, and Ruff adapters consume that configuration; Ruff's native configuration file is generated and checked for consistency. No linter enumerates project-specific source files.

The repository-wide pre-commit configuration excludes retained HTML deliverables from automatic source linting. The generator validator checks the generated document's required structure. Interactive behavior and accessibility should be reviewed in a browser; no separate custom HTML accessibility checker is maintained.

## GitHub Actions

GitHub Actions runs static checks on pushes and pull requests and runs the generator regression suite when relevant v2 sources or repository tooling change.

A failed check causes CI to fail. To make checks a merge requirement, configure branch protection for `main` and require the **Static checks** status.

## Completed deliverables

Version 1 HTML deliverables are stored beside their topic briefs in `src/v1/<topic>/`. Completed version 2 HTML deliverables and accompanying assets are stored in `src/v2/done/<topic>/`. These files are retained for human use and excluded from automatic source linting. Do not edit generated HTML by hand unless a human maintainer explicitly requests a maintenance fix. A maintainer decides whether a newly generated artifact is ready for archival.
