# Repository Instructions for AI Agents

## Repository role

Use this repository as a read-only source of task briefs, specifications, and generation tools. The repository also contains completed deliverables that have been accepted for human use. Do not treat it as an agent workspace.

## Version boundaries

- `src/v1/` contains version 1 task briefs and completed outputs.
- `src/v2/` contains version 2 task briefs, specifications, generator implementation, and completed outputs.
- Root-level files contain repository-wide instructions, developer tooling, and CI configuration.

Do not mix version-specific content. New v1 material belongs under `src/v1/`; new v2 material belongs under `src/v2/`.

## Generating a v2 mini-app

Before generation, read:

1. [src/v2/AGENT.md](src/v2/AGENT.md).
2. [src/v2/app-generator/SKILL.md](src/v2/app-generator/SKILL.md).
3. The relevant task brief under `src/v2/Tasks/`.
4. The applicable specifications under `src/v2/specifications/`.

Use only the file-based generator interface. Prepare topic data and scene JavaScript in a temporary directory outside the repository, then pass their paths using `--config`, `--scene`, and `--output`. Validate the generated HTML and deliver that file to the human.

Do not create task input files, temporary outputs, or intermediate artifacts inside the repository. Do not modify completed files under `src/v1/output/` or `src/v2/output/`.

## Repository access and publication

During normal content-generation tasks, repository access is read-only. Do not create commits or branches, push changes, or create/update pull requests. Return the final artifact in the conversation so the human can review and decide whether it belongs in the repository.

Repository code and documentation changes require an explicit human request. Human maintainers control repository changes and publication of accepted artifacts.

## Reporting

State which generator and validation commands actually ran. Distinguish successful checks from checks that could not be run. Do not claim browser verification unless it was performed.
