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

ESLint applies the JavaScript, SonarJS, and Unicorn rules used by the project. Stylelint checks the v2 application stylesheet for duplicate selectors and discouraged `transition: all` declarations. Pre-commit also runs Ruff, whitespace and file-hygiene checks, YAML/JSON validation, HTML validation, and accessible-name/semantic-HTML checks for changed source files.

The two former hand-written Node.js lint wrappers have been removed. Generator tests and CI now invoke the native validation tools directly.

## GitHub Actions

GitHub Actions runs static checks on pushes and pull requests and runs the generator regression suite when relevant v2 sources or repository tooling change. Pull requests are a workflow for human maintainers; agents generating mini-app content must not create commits, push branches, or open pull requests.

A failed check causes CI to fail. To make checks a merge requirement, configure branch protection for `main` and require the **Static checks** status.

## Completed deliverables

`src/v1/output/` and `src/v2/output/` contain completed HTML deliverables and their assets. They are retained for human use and excluded from automatic source linting. Do not edit generated HTML by hand. A human maintainer decides whether a newly generated artifact is ready to be added to one of these directories.
