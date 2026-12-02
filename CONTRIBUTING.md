# Development and Quality Checks

## Local setup

The application generator requires Python 3.13 or later. Frontend checks use Node.js 24.15.0; the required version is pinned in `.nvmrc`.

Install the tools and register the Git hook:

```bash
nvm install
nvm use
npm install
python -m pip install --upgrade pre-commit
pre-commit install
```

Run the complete set of checks manually:

```bash
npm run lint:all
pre-commit run --all-files
python -m unittest discover -s app-generator/tests -v
python app-generator/scripts/generate_app.py \\
  --config app-generator/examples/scene.json \\
  --scene app-generator/examples/scene.js \\
  --output /tmp/generator-example.html
python app-generator/scripts/validate_app.py /tmp/generator-example.html
python app-generator/scripts/check_html_a11y.py /tmp/generator-example.html
```

Pre-commit runs repository hygiene checks, Ruff, JavaScript static analysis, CSS checks and accessibility validation. ESLint applies the SonarJS and Unicorn rules relevant to the self-check findings; Stylelint rejects duplicate selectors and broad `transition: all` declarations. The CSS check also requires a reduced-motion media query. The HTML checks validate generated output and changed HTML files for native semantic elements, accessible labels and label-in-name consistency.

Git hooks run before each local commit. GitHub Actions repeats the checks on pushes and pull requests. A check failure blocks the commit locally or the CI run; configure the repository's branch protection to require the **Pre-commit / Static checks** status before merging into `main`.

The historical examples in `Done (don't touch)/` remain excluded from automatic rewriting and linting. They are kept as reference artifacts; the checks apply to active source files and new or modified HTML outside that archive.
