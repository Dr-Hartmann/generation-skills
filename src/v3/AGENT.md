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
