# Development and Quality Checks

## Local setup

The generator and repository tooling require Python 3.13 or later. Frontend tooling runs on Node.js 24.15.0.

```bash
npm install
python -m pip install --upgrade pre-commit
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
npx html-validate /tmp/generator-example.html
```

ESLint applies the JavaScript, SonarJS, and Unicorn rules used by the project. Stylelint checks the v2 application stylesheet for duplicate selectors and discouraged `transition: all` declarations. Pre-commit also runs Ruff, whitespace and file-hygiene checks, YAML/JSON validation, and source HTML checks. The accessibility checker accepts one or more HTML paths in a single invocation.

The repository-wide pre-commit configuration excludes completed HTML deliverables under `src/v1/<topic>/` and `src/v2/done/<topic>/`. The generator's temporary reference output remains fully validated by the commands above.

The two former hand-written Node.js lint wrappers have been removed. Generator tests and CI invoke the native validation tools directly.

## GitHub Actions

GitHub Actions runs static checks on pushes and pull requests and runs the generator regression suite when relevant v2 sources or repository tooling change.

A failed check causes CI to fail. To make checks a merge requirement, configure branch protection for `main` and require the **Static checks** status.

## Completed deliverables

Version 1 HTML deliverables are stored beside their topic briefs in `src/v1/<topic>/`. Completed version 2 HTML deliverables and accompanying assets are stored in `src/v2/done/<topic>/`. These files are retained for human use and excluded from automatic source linting. Do not edit generated HTML by hand unless a human maintainer explicitly requests a maintenance fix. A maintainer decides whether a newly generated artifact is ready for archival.
