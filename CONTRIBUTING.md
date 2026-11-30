# Development and Quality Checks

## Local setup

The application generator requires Python 3.10 or later and has no third-party runtime dependencies.

Install pre-commit and register its Git hook:

```bash
python -m pip install --upgrade pre-commit
pre-commit install
```

Run all checks manually:

```bash
pre-commit run --all-files
python -m unittest discover -s app-generator/tests -v
python app-generator/scripts/generate_app.py \
  --config app-generator/examples/scene.json \
  --scene app-generator/examples/scene.js \
  --output /tmp/generator-example.html
python app-generator/scripts/validate_app.py /tmp/generator-example.html
```

Pre-commit runs repository hygiene checks and Ruff. Ruff checks Python 3.10-compatible syntax and common correctness errors; its formatting hook keeps Python formatting consistent. The archived files in `Done (don't touch)/` are intentionally excluded from pre-commit because they are immutable reference artifacts.

## Local SonarQube analysis

SonarQube is used only as a locally running SonarQube Server. The repository does not use SonarQube Cloud, and GitHub Actions does not start or configure a SonarQube scan.

1. Start the local SonarQube Server (the default local address is `http://localhost:9000`).
2. Create a local project with the key `Dr-Hartmann_generation-skills`, or update `sonar.projectKey` in `sonar-project.properties` to match your project.
3. Generate a user token in the local SonarQube interface and expose it in the current shell as `SONAR_TOKEN`.
4. Run the scanner from the repository root:

```bash
sonar-scanner \
  -Dsonar.host.url=http://localhost:9000 \
  -Dsonar.token="$SONAR_TOKEN"
```

The scanner connects directly to the local server. No `SONAR_ORGANIZATION`, GitHub Actions secret, or SonarQube Cloud configuration is required. The configured Quality Gate wait remains active in `sonar-project.properties`.
