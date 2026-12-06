# Development and Quality Checks

## Local setup

The generator and repository tooling require Python 3.13 or later. Frontend tooling runs on Node.js 24.15.0.

```bash
npm install
python -m pip install --upgrade pre-commit ruff
pre-commit install
```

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
python src/v2/app-generator/scripts/check_html_a11y.py /tmp/generator-example.html
```

All tool rules and source globs are configured in the root `tooling.json`. ESLint scans JavaScript by extension (`**/*.{js,mjs,cjs}`), Stylelint scans every CSS file (`**/*.css`), and Ruff scans Python files (`**/*.py`). CSS template placeholders are normalized by the generic Stylelint runner before linting. The ESLint, Stylelint, and Ruff adapters read `tooling.json`; no linter enumerates project-specific source files. Pre-commit runs the same checks plus whitespace, file-hygiene, YAML/JSON validation, and accessibility checks for changed HTML files.

The repository-wide pre-commit configuration excludes retained HTML deliverables from automatic formatting. HTML accessibility checks select files by the `.html` extension. The generator's temporary reference output remains fully validated by the commands above.

The linter adapters contain no source-file allowlists. Machine-readable rule values, file globs, and template-token normalization are maintained in `tooling.json`; `.pre-commit-config.yaml` only orchestrates hooks.

## GitHub Actions

GitHub Actions runs static checks on pushes and pull requests and runs the generator regression suite when relevant v2 sources or repository tooling change.

A failed check causes CI to fail. To make checks a merge requirement, configure branch protection for `main` and require the **Static checks** status.

## Completed deliverables

Version 1 HTML deliverables are stored beside their topic briefs in `src/v1/<topic>/`. Completed version 2 HTML deliverables and accompanying assets are stored in `src/v2/done/<topic>/`. These files are retained for human use and excluded from automatic source linting. Do not edit generated HTML by hand unless a human maintainer explicitly requests a maintenance fix. A maintainer decides whether a newly generated artifact is ready for archival.
