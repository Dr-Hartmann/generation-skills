# Application Format and Final Output

## Required output

Create one standalone HTML file through app-generator. Do not assemble the shared document manually.

The generator emits document metadata, framed layout, visual stage, grid background, subtitle window, control modal, styles, and playback runtime. The agent supplies topic JSON and a scene-renderer JavaScript file through explicit `--config`, `--scene`, and `--output` arguments.

Keep task inputs and generated outputs outside the repository.

## Metadata and self-containment

The generator emits exactly one UTF-8 charset, viewport, theme color, description, color scheme, title, and language declaration.

The application must open directly from a local HTML file. Do not require a local server, bundler, npm build, remote API, external stylesheet, external script, or runtime dependency. Do not load required local resources through fetch, XHR, or dynamic import.

## Slide data contract

The input JSON contains a title, optional description, optional theme, optional `subtitle_glass_opacity`, and ordered steps.

Every step contains:

- `heading` — unique, concise slide heading;
- `additional_text` — supplementary text string; use an empty string when unnecessary;
- `subtitle` — non-empty text synchronized with the slide.

Slide-count and subtitle-length limits are loaded from `app-generator/config/app-spec.json` and enforced by the generator; agents must not extract these values from Markdown or pass them as task parameters.

The optional `subtitle_glass_opacity` must be a number in the inclusive range 0–1. When omitted, the generator loads the default from `app-generator/config/app-spec.json` and applies it automatically.

## Scene contract

The scene is exposed through `window.AppScene` and may use Canvas, isolated DOM, or both. The runtime supplies the same frame contract to both paths.

The generator owns the outer document, frame, stage sizing, subtitle window, modal, playback, keyboard behavior, and resize observation. Scene-specific markup and styles must stay inside the supplied ShadowRoot.

## Delivery

Deliver the generated standalone HTML for human review. Do not hand-edit generated HTML after validation. Fix the source JSON, scene renderer, canonical template, or generator and regenerate instead.
