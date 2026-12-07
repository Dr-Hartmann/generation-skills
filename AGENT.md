# Repository Instructions for AI Agents

## Repository role

Use this repository as a source of task briefs, human-readable requirements, generation tools, and completed deliverables. Keep temporary generation work outside the repository.

## Version boundaries

- `src/v1/<topic>/` contains version 1 topic briefs and their corresponding HTML deliverables.
- `src/v2/` contains the version 2 generator, templates, and explanatory specifications.
- `src/v2/done/<topic>/` contains completed version 2 deliverables and their original briefs.
- `src/v3/` contains version 3 topic briefs, explanatory specifications, agent instructions, and its independent generator.
- Root-level files contain repository-wide instructions, developer tooling, and CI configuration.

Do not mix version-specific implementation files. Place new material under the directory that owns its version.

## Generating a v2 mini-app

Before generation, read:

1. [src/v2/AGENT.md](src/v2/AGENT.md).
2. [src/v2/app-generator/SKILL.md](src/v2/app-generator/SKILL.md).
3. The applicable topic brief under [src/v3/](src/v3/), when the task specifies one.

The v2 skill is the only detailed reference for generator arguments, input schema, and scene API. Use numbered documents for product behavior only.

## Generating a v3 mini-app

Before generation, read:

1. [src/v3/AGENT.md](src/v3/AGENT.md).
2. [src/v3/app-generator/SKILL.md](src/v3/app-generator/SKILL.md).
3. The applicable topic brief under [src/v3/](src/v3/).

The v3 skill is the only detailed reference for generator arguments, input schema, runtime parameters, and scene API. Numbered documents describe user-visible behavior and design goals only.

For both versions, keep task inputs, generated outputs, and intermediate files outside the repository. Do not edit completed artifacts unless the human explicitly requests repository maintenance.

## Source formatting

For an explicitly requested repository-maintenance task:

- Run `npm run format` after source changes and before submitting the work.
- Use this command as the single formatting entry point. Do not invoke language-specific formatters independently or use linter autofixes for formatting.
- Do not run ESLint, Stylelint, or Ruff lint checks unless the human maintainer requests them. Those checks are reserved for humans.
- Pre-commit runs `dprint check` on staged files. It only reports formatting differences and never changes files.

## Repository access and publication

During normal content-generation tasks, do not create commits or branches, push changes, or create/update pull requests. Return the final artifact for human review.

Repository code and documentation changes require an explicit human request. For an explicitly requested repository-maintenance task, work on a dedicated branch and submit the changes for review. Human maintainers control publication of accepted generated artifacts.

## Reporting

State which generator and validation commands actually ran. Distinguish successful checks from checks that could not be run. Do not claim browser verification unless it was performed.

# Version 3 Agent Guide

## Purpose

Version 3 creates standalone interactive mini-apps with a shared framed layout, two presentation orientations, synchronized subtitles, and one shared control modal.

## Before generation

1. Read this guide and [README.md](README.md).
2. Read [app-generator/SKILL.md](app-generator/SKILL.md).
3. Read the selected topic brief under `src/v3/`.
4. Consult numbered documents only for user-visible behavior and design goals.

The v3 skill is the only detailed source for generator arguments, accepted input schema, internal tool parameters, renderer API, and validation commands. Do not use numbered specifications or this guide as a second tool manual.

## Project workflow

Follow the skill to create the topic content, implement the scene, generate the standalone application, and validate the result. Keep temporary inputs, generated outputs, and intermediate files outside the repository.

Topic briefs define subject matter. They do not override the shared layout, subtitle, modal, or playback behavior described by the project requirements.

## Ownership boundaries

The generator owns the shared document, frame, subtitle window, control modal, playback, navigation, keyboard behavior, and resize behavior. The scene renderer owns only the topic visualization and its local interactions.

Do not replace shared components, modify the outer document, or create competing application-level behavior.

## Repository policy

Normal generation is read-only. Do not create task input files or unfinished outputs in the repository, overwrite completed deliverables, create commits, push branches, or open pull requests. Deliver the generated file for human review.

Report only validation and browser checks that were actually performed.
