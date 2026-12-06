# Slide Content and Synchronized Subtitle Window

## Canonical slide data

The input JSON is stored outside the repository and passed through `--config`. The title identifies the mini-app as a whole; the ordered `steps` array represents its slides.

Each slide must contain a unique non-empty `heading`, an `additional_text` string, and exactly one non-empty `subtitle`. The generator validates slide count, heading uniqueness, string types, and maximum subtitle length using `app-generator/config/app-spec.json`.

The `additional_text` field provides optional detail for the current slide. An empty string is valid and hides supplementary text.

## Subtitle writing

Every subtitle must express one complete thought, correspond to the current visualization state, and make sense without relying on the previous slide. Avoid repeating the overall title or including HTML markup and presentation instructions.

The generator's fixed output language is Russian.

## Component and placement

The generator renders one dedicated subtitle window. It is not part of the topic scene and must not be recreated by Canvas or DOM scene code.

In vertical mode, the subtitle window is centered as a foreground overlay above the visualization. The scene still owns the entire visual stage: render across the full `frame.width` and `frame.height`, including the area behind the subtitle. Do not leave an empty central band, reduce the Canvas, or move all animation below the subtitle to avoid overlap. The overlay may cover part of the scene; keep essential information legible through composition, not by shrinking the drawable area. In horizontal mode, the subtitle window is displayed in the side column next to the visualization. Supplementary `additional_text` is rendered in the same synchronized step state.

The subtitle uses a thin liquid-glass surface hugging the text lines. Use the shared component styles; do not create topic-specific subtitles or duplicate subtitle arrays.

## Transparency

The generator supplies a default glass opacity. A topic may set `subtitle_glass_opacity` in JSON input to override that default. The generator validates the value between zero and one and applies it to the inline glass surface. Blur is controlled by `subtitles.glass_blur_px`.

Do not modify generated HTML to adjust subtitle transparency. Change the topic input using the supported override or update the generator implementation, then regenerate.
