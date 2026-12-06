# Version 2 Agent Guide

## Purpose and boundaries

Version 2 creates one standalone interactive HTML mini-app for an educational or explanatory video. The generated document contains the shared application shell, styles, controls, settings, playback runtime, topic data, and scene renderer.

The generator owns document metadata, responsive layout, safe areas, shared controls, keyboard behavior, playback state, subtitles, and the animation loop. The task-specific renderer owns only the visualization and local interactions inside its supplied Canvas or ShadowRoot.

## Before generation

1. Read this guide and [README.md](README.md).
2. Read [app-generator/SKILL.md](app-generator/SKILL.md).
3. Read the relevant topic brief under [topic briefs under src/v3/](../v3/).
4. Use numbered specifications for human-readable behavior only. The v2 skill is the sole detailed reference for tool arguments, input schemas, and scene APIs.

Task briefs define subject matter, not HTML, CSS, controls, or shared runtime behavior.

## Generation work

Follow the v2 skill to prepare inputs, invoke the generator, validate its output, and run regression tests. Keep all input files and generated results outside the repository during agent work.

The repository is read-only during normal generation. A human may explicitly accept the result and place it under `src/v2/done/`.

## Scene responsibilities

The topic renderer owns only the visualization and local interactions. It must not replace the shared application shell, controls, subtitles, keyboard behavior, or playback runtime. Keep scene-specific DOM inside the supplied isolated root and render from the runtime-provided frame.

For the exact scene API and supported lifecycle, consult [app-generator/SKILL.md](app-generator/SKILL.md).

## Verification

Run the commands documented in the v2 skill. Review the generated result in a browser when available, including both layout modes, playback, settings focus behavior, keyboard interaction, and browser-console errors. Report only checks that were actually performed.

## Source of truth

1. `app-generator/config/app-spec.json` — machine-readable defaults loaded by the generator.
2. `app-generator/templates/` and `app-generator/scripts/` — shared implementation, generation, and validation.
3. `app-generator/SKILL.md` — generator arguments, topic schema, and scene API.
4. Numbered specifications — product behavior and acceptance requirements only.
5. Topic briefs — subject-matter input.
6. `examples/` and `done/` — non-normative reference material.
