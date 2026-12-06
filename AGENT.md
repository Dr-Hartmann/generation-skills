# Repository Instructions for AI Agents

## Repository role

Use this repository as a source of task briefs, specifications, generation tools, and completed deliverables. Keep temporary generation work outside the repository.

## Version boundaries

- `src/v1/<topic>/` contains version 1 topic briefs and their corresponding HTML deliverables.
- `src/v2/` contains the version 2 generator, its templates, and specifications.
- `src/v2/done/<topic>/` contains completed version 2 deliverables and their original briefs.
- `src/v3/` contains version 3 topic briefs, specifications, agent instructions, and its independent app-generator.
- Root-level files contain repository-wide instructions, developer tooling, and CI configuration.

Do not mix version-specific implementation files. Place new material under the directory that owns its version.

## Generating a v2 mini-app

Before generation, read:

1. [src/v2/AGENT.md](src/v2/AGENT.md).
2. [src/v2/app-generator/SKILL.md](src/v2/app-generator/SKILL.md).
3. The applicable topic brief under [src/v3/](src/v3/), when the task specifies one.
4. Treat the numbered specifications under `src/v2/` as explanatory references only. The v2 generator injects shared defaults; do not read parameter files or pass shared values.

Use only the v2 file-based generator interface. Prepare topic data and scene JavaScript in a temporary directory outside the repository, then pass their paths using `--config`, `--scene`, and `--output`. Validate the generated HTML and deliver that file to the human.

## Generating a v3 mini-app

Before generation, read:

1. [src/v3/AGENT.md](src/v3/AGENT.md).
2. [src/v3/app-generator/SKILL.md](src/v3/app-generator/SKILL.md).
3. The applicable topic brief under `src/v3/`. Shared generator parameters are injected automatically; do not read or supply internal defaults.
4. Treat the numbered specifications under `src/v3/` as explanatory references only. The v3 generator injects shared defaults; do not read parameter files or pass shared values.

Use only `src/v3/app-generator/scripts/generate_app.py`. Prepare topic JSON and scene JavaScript outside the repository, then pass their paths using `--config`, `--scene`, and `--output`. Run the v3 validator, accessibility checker, HTML validator, and tests. The v3 runtime owns the frame, subtitle window, control modal, orientation behavior, and playback controls.

For both versions, do not create task input files, temporary outputs, or intermediate artifacts inside the repository. Do not edit completed artifacts in `src/v1/<topic>/` or `src/v2/done/` unless the human explicitly requests repository maintenance.

## Repository access and publication

During normal content-generation tasks, do not create commits or branches, push changes, or create/update pull requests. Return the final artifact in the conversation so the human can review it.

Repository code and documentation changes require an explicit human request. For an explicitly requested repository-maintenance task, work on a dedicated branch and submit the changes for review. Human maintainers control publication of accepted generated artifacts.

## Reporting

State which generator and validation commands actually ran. Distinguish successful checks from checks that could not be run. Do not claim browser verification unless it was performed.
