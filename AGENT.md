# Agent instructions

## Project scope

This repository contains one supported generator: the version 3 mini-app generator in `app-generator/`. Its skill is the authoritative reference for command arguments, input schema, shared configuration, scene API, and validation.

The `done/` directory stores retained topic briefs and deliverables. Treat it as an archive, not as generator source. Do not edit archived files unless the maintainer explicitly requests a maintenance change.

## Generation workflow

1. Read this file and [`app-generator/SKILL.md`](app-generator/SKILL.md).
2. Read the topic brief supplied for the task.
3. Follow the skill for input preparation, generation, and validation. Do not copy shared runtime settings into topic inputs.
4. Keep temporary inputs, generated HTML, and intermediate files outside the repository unless the maintainer explicitly requests archival.

The generator owns the outer document, frame, orientation, subtitle window, control modal, playback, slide navigation, keyboard shortcuts, and resize behavior. Scene code owns only the topic visualization and its local interactions. Do not recreate or override generator-owned components.

## Repository access

Normal content-generation work is read-only. Do not create task files in the repository, overwrite archived deliverables, create commits or branches, push changes, or open pull requests. Return the generated artifact for human review.

Repository maintenance is separate from content generation. Make repository changes only when the maintainer explicitly asks for them; use a dedicated branch and submit the changes for review.

## Checks and reporting

Use the repository's formatter and checks documented in [`README.md`](README.md). Report only commands that actually ran, and distinguish automated validation from browser review. Do not claim browser verification unless it was performed.
